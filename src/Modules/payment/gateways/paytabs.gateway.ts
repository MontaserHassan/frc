/* eslint-disable prettier/prettier */
import { HttpStatus, Injectable } from '@nestjs/common';

import Constants from 'src/Core/Constant/constant.constant';
import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import { PaymentGatewayType, PaymentStatus } from '../enums/payment.enum';
import { CreatePaymentParams, IPaymentGateway, PaymentSession, PaymentVerification, PaymentWebhookEvent, RefundResult, WebhookRequest } from '../interfaces/payment-gateway.interface';
import { headerValue, hmacHex, invalidSignature, requestJson, safeCompare, webhookUrl } from '../helpers/payment.helper';
import { ErrorPaymentMessage } from '../Messages/index.message';



/**
 * PayTabs Hosted Payment Page (PT2 API).
 * Base url is region specific: KSA https://secure.paytabs.sa, Egypt https://secure-egypt.paytabs.com, UAE https://secure.paytabs.com
 */
@Injectable()
export default class PayTabsGateway implements IPaymentGateway {

    readonly type = PaymentGatewayType.PAYTABS;

    private get headers() {
        if (!Constants.PAYTABS_SERVER_KEY || !Constants.PAYTABS_PROFILE_ID) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_NOT_CONFIGURED, HttpStatus.SERVICE_UNAVAILABLE, [this.type]);
        return { authorization: Constants.PAYTABS_SERVER_KEY };
    };

    private post<T = any>(path: string, body: Record<string, unknown>) {
        return requestJson<T>(`${Constants.PAYTABS_BASE_URL}${path}`, this.headers, { profile_id: Number(Constants.PAYTABS_PROFILE_ID), ...body }, this.type);
    };

    // A = authorised, H = hold, P = pending, V = voided, E = error, D = declined
    private mapStatus(responseStatus: string, tranType?: string): PaymentStatus {
        if (responseStatus === 'A') return tranType?.toLowerCase() === 'refund' ? PaymentStatus.REFUNDED : PaymentStatus.PAID;
        if (responseStatus === 'H' || responseStatus === 'P') return PaymentStatus.PENDING;
        return PaymentStatus.FAILED;
    };

    async createPayment(params: CreatePaymentParams): Promise<PaymentSession> {
        const data = await this.post('/payment/request', {
            tran_type: 'sale',
            tran_class: 'ecom',
            cart_id: params.orderId,
            cart_currency: params.currency.toUpperCase(),
            cart_amount: params.amount,
            cart_description: params.description,
            return: params.successUrl,
            callback: params.callbackUrl || webhookUrl(this.type),
            customer_details: params.customer ? { name: params.customer.name, email: params.customer.email, phone: params.customer.phone } : undefined,
            hide_shipping: true,
            user_defined: params.metadata,
        });
        if (!data?.redirect_url) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_CREATED, HttpStatus.BAD_GATEWAY, [this.type, data?.message]);
        return { gateway: this.type, reference: data.tran_ref, redirectUrl: data.redirect_url };
    };

    async verifyPayment(reference: string): Promise<PaymentVerification> {
        const data = await this.post('/payment/query', { tran_ref: reference });
        if (!data?.tran_ref) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_FOUND, HttpStatus.NOT_FOUND, [this.type, reference]);
        return {
            gateway: this.type,
            reference: data.tran_ref,
            status: this.mapStatus(data.payment_result?.response_status, data.tran_type),
            amount: Number(data.cart_amount),
            currency: data.cart_currency,
            orderId: data.cart_id,
        };
    };

    async refund(reference: string, amount?: number): Promise<RefundResult> {
        const original = await this.verifyPayment(reference);
        if (original.status !== PaymentStatus.PAID) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_REFUNDABLE, HttpStatus.BAD_REQUEST, [reference]);
        const data = await this.post('/payment/request', {
            tran_type: 'refund',
            tran_class: 'ecom',
            tran_ref: reference,
            cart_id: original.orderId,
            cart_currency: original.currency,
            cart_amount: amount ?? original.amount,
            cart_description: `Refund for order ${original.orderId}`,
        });
        return {
            gateway: this.type,
            reference,
            refundId: data?.tran_ref,
            status: data?.payment_result?.response_status === 'A' ? PaymentStatus.REFUNDED : PaymentStatus.FAILED,
        };
    };


    // ----------------------------- webhook -----------------------------
    // PayTabs POSTs the transaction JSON to the `callback` url sent with each payment request (defaults to {PAYMENT_WEBHOOK_BASE_URL}/payment/webhook/paytabs).
    // Header `signature` = HMAC-SHA256(raw body, server key).

    async handleWebhook(request: WebhookRequest): Promise<PaymentWebhookEvent | null> {
        if (!Constants.PAYTABS_SERVER_KEY) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_NOT_CONFIGURED, HttpStatus.SERVICE_UNAVAILABLE, [this.type]);
        const expected = hmacHex('sha256', Constants.PAYTABS_SERVER_KEY, request.rawBody);
        if (!safeCompare(expected, headerValue(request.headers['signature']))) throw invalidSignature(this.type);

        const body = request.body;
        if (!body?.tran_ref) return null;
        const responseStatus: string = body.payment_result?.response_status;
        const isRefund = String(body.tran_type).toLowerCase() === 'refund';
        if (isRefund && responseStatus !== 'A') return null; // a declined refund leaves the original payment unchanged
        return {
            gateway: this.type,
            // refunds carry their own tran_ref; the payment we track is the original sale
            reference: isRefund ? body.previous_tran_ref || body.tran_ref : body.tran_ref,
            status: this.mapStatus(responseStatus, body.tran_type),
            amount: Number(body.cart_amount),
            currency: body.cart_currency,
            orderId: body.cart_id,
            eventId: `${body.tran_ref}:${responseStatus}`,
            eventType: `${String(body.tran_type).toLowerCase()}.${responseStatus}`,
        };
    };

};
