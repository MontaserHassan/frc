/* eslint-disable prettier/prettier */
import { HttpStatus, Injectable } from '@nestjs/common';
import Stripe from 'stripe';

import { stripe } from 'src/Config/stripe.config';
import Constants from 'src/Core/Constant/constant.constant';
import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import { PaymentGatewayType, PaymentStatus } from '../enums/payment.enum';
import { CreatePaymentParams, IPaymentGateway, PaymentSession, PaymentVerification, PaymentWebhookEvent, RefundResult, WebhookRequest } from '../interfaces/payment-gateway.interface';
import { fromMinorUnits, headerValue, invalidSignature, toMinorUnits } from '../helpers/payment.helper';
import { ErrorPaymentMessage } from '../Messages/index.message';



@Injectable()
export default class StripeGateway implements IPaymentGateway {

    readonly type = PaymentGatewayType.STRIPE;

    private ensureConfigured() {
        if (!Constants.STRIPE_SECRET_KEY) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_NOT_CONFIGURED, HttpStatus.SERVICE_UNAVAILABLE, [this.type]);
    };

    async createPayment(params: CreatePaymentParams): Promise<PaymentSession> {
        this.ensureConfigured();
        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            payment_method_types: ['card'],
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: params.currency.toLowerCase(),
                        unit_amount: toMinorUnits(params.amount, params.currency),
                        product_data: { name: params.description },
                    },
                },
            ],
            customer_email: params.customer?.email,
            client_reference_id: params.orderId,
            success_url: `${params.successUrl}${params.successUrl.includes('?') ? '&' : '?'}session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${params.cancelUrl}${params.cancelUrl.includes('?') ? '&' : '?'}session_id={CHECKOUT_SESSION_ID}`,
            metadata: { ...params.metadata, orderId: params.orderId },
        });
        return { gateway: this.type, reference: session.id, redirectUrl: session.url };
    };

    async verifyPayment(reference: string): Promise<PaymentVerification> {
        this.ensureConfigured();
        const session = await stripe.checkout.sessions.retrieve(reference);
        let status = PaymentStatus.PENDING;
        if (session.payment_status === 'paid') status = PaymentStatus.PAID;
        else if (session.status === 'expired') status = PaymentStatus.FAILED;
        return this.mapSession(session, status);
    };

    private mapSession(session: Stripe.Checkout.Session, status: PaymentStatus): PaymentVerification {
        return {
            gateway: this.type,
            reference: session.id,
            status,
            amount: session.amount_total != null ? fromMinorUnits(session.amount_total, session.currency) : undefined,
            currency: session.currency?.toUpperCase(),
            orderId: session.client_reference_id || session.metadata?.orderId,
        };
    };

    async refund(reference: string, amount?: number): Promise<RefundResult> {
        this.ensureConfigured();
        const session = await stripe.checkout.sessions.retrieve(reference);
        const paymentIntent = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
        if (session.payment_status !== 'paid' || !paymentIntent) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_REFUNDABLE, HttpStatus.BAD_REQUEST, [reference]);
        const refund = await stripe.refunds.create({
            payment_intent: paymentIntent,
            amount: amount != null ? toMinorUnits(amount, session.currency) : undefined,
        });
        return {
            gateway: this.type,
            reference,
            refundId: refund.id,
            status: refund.status === 'failed' || refund.status === 'canceled' ? PaymentStatus.FAILED : PaymentStatus.REFUNDED,
        };
    };


    // ----------------------------- webhook -----------------------------
    // Dashboard -> Developers -> Webhooks -> endpoint {PAYMENT_WEBHOOK_BASE_URL}/payment/webhook/stripe
    // events: checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, checkout.session.expired, charge.refunded

    async handleWebhook(request: WebhookRequest): Promise<PaymentWebhookEvent | null> {
        if (!Constants.STRIPE_WEBHOOK_SECRET) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_NOT_CONFIGURED, HttpStatus.SERVICE_UNAVAILABLE, [this.type]);
        let event: Stripe.Event;
        try {
            event = stripe.webhooks.constructEvent(request.rawBody, headerValue(request.headers['stripe-signature']), Constants.STRIPE_WEBHOOK_SECRET);
        } catch {
            throw invalidSignature(this.type);
        };

        const meta = { eventId: event.id, eventType: event.type };
        switch (event.type) {
            case 'checkout.session.completed': {
                // card payments are 'paid' here; delayed methods stay 'unpaid' until async_payment_succeeded
                const session = event.data.object;
                return { ...this.mapSession(session, session.payment_status === 'unpaid' ? PaymentStatus.PENDING : PaymentStatus.PAID), ...meta };
            };
            case 'checkout.session.async_payment_succeeded':
                return { ...this.mapSession(event.data.object, PaymentStatus.PAID), ...meta };
            case 'checkout.session.async_payment_failed':
            case 'checkout.session.expired':
                return { ...this.mapSession(event.data.object, PaymentStatus.FAILED), ...meta };
            case 'charge.refunded': {
                const charge = event.data.object;
                const paymentIntent = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
                if (!paymentIntent) return null;
                const sessions = await stripe.checkout.sessions.list({ payment_intent: paymentIntent, limit: 1 });
                if (!sessions.data.length) return null;
                return { ...this.mapSession(sessions.data[0], charge.refunded ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED), ...meta };
            };
            default:
                return null;
        };
    };

};
