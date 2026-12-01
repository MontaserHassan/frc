/* eslint-disable prettier/prettier */
import { HttpStatus, Injectable } from '@nestjs/common';

import Constants from 'src/Core/Constant/constant.constant';
import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import { PaymentGatewayType, PaymentStatus } from '../enums/payment.enum';
import { CreatePaymentParams, IPaymentGateway, PaymentSession, PaymentVerification, PaymentWebhookEvent, RefundResult, WebhookRequest } from '../interfaces/payment-gateway.interface';
import { fromMinorUnits, hmacHex, invalidSignature, requestJson, safeCompare, toMinorUnits, webhookUrl } from '../helpers/payment.helper';



// order defined by Paymob for the transaction-processed callback HMAC
const HMAC_FIELDS = [
    'amount_cents', 'created_at', 'currency', 'error_occured', 'has_parent_transaction', 'id', 'integration_id', 'is_3d_secure',
    'is_auth', 'is_capture', 'is_refunded', 'is_standalone_payment', 'is_voided', 'order.id', 'owner', 'pending',
    'source_data.pan', 'source_data.sub_type', 'source_data.type', 'success',
];
import { ErrorPaymentMessage } from '../Messages/index.message';



/**
 * Paymob Intention API + Unified Checkout.
 * Reference = our orderId (sent as special_reference / merchant_order_id), so it can be verified later without storing Paymob ids.
 */
@Injectable()
export default class PaymobGateway implements IPaymentGateway {

    readonly type = PaymentGatewayType.PAYMOB;

    private ensureConfigured() {
        if (!Constants.PAYMOB_SECRET_KEY || !Constants.PAYMOB_PUBLIC_KEY || !Constants.PAYMOB_API_KEY || !Constants.PAYMOB_INTEGRATION_ID) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_NOT_CONFIGURED, HttpStatus.SERVICE_UNAVAILABLE, [this.type]);
    };

    private get secretHeaders() {
        return { Authorization: `Token ${Constants.PAYMOB_SECRET_KEY}` };
    };

    private async getAuthToken(): Promise<string> {
        const data = await requestJson<{ token: string }>(`${Constants.PAYMOB_BASE_URL}/api/auth/tokens`, {}, { api_key: Constants.PAYMOB_API_KEY }, this.type);
        return data.token;
    };

    private async findTransaction(merchantOrderId: string) {
        const token = await this.getAuthToken();
        const transaction = await requestJson(`${Constants.PAYMOB_BASE_URL}/api/ecommerce/orders/transaction_inquiry`, { Authorization: `Bearer ${token}` }, { auth_token: token, merchant_order_id: merchantOrderId }, this.type);
        if (!transaction?.id) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_FOUND, HttpStatus.NOT_FOUND, [this.type, merchantOrderId]);
        return transaction;
    };

    async createPayment(params: CreatePaymentParams): Promise<PaymentSession> {
        this.ensureConfigured();
        const amountCents = toMinorUnits(params.amount, params.currency);
        const [firstName, ...rest] = (params.customer?.name || 'NA').split(' ');
        const data = await requestJson(`${Constants.PAYMOB_BASE_URL}/v1/intention/`, this.secretHeaders, {
            amount: amountCents,
            currency: params.currency.toUpperCase(),
            payment_methods: [Number(Constants.PAYMOB_INTEGRATION_ID)],
            items: [{ name: params.description.slice(0, 50), amount: amountCents, description: params.description, quantity: 1 }],
            billing_data: {
                first_name: firstName,
                last_name: rest.join(' ') || 'NA',
                email: params.customer?.email || 'NA',
                phone_number: params.customer?.phone || 'NA',
            },
            special_reference: params.orderId,
            notification_url: params.callbackUrl || webhookUrl(this.type),
            redirection_url: params.successUrl,
            extras: params.metadata,
        }, this.type);
        if (!data?.client_secret) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_CREATED, HttpStatus.BAD_GATEWAY, [this.type]);
        return {
            gateway: this.type,
            reference: params.orderId,
            redirectUrl: `${Constants.PAYMOB_BASE_URL}/unifiedcheckout/?publicKey=${Constants.PAYMOB_PUBLIC_KEY}&clientSecret=${data.client_secret}`,
        };
    };

    async verifyPayment(reference: string): Promise<PaymentVerification> {
        this.ensureConfigured();
        const transaction = await this.findTransaction(reference);
        let status = PaymentStatus.FAILED;
        if (transaction.is_refunded) status = PaymentStatus.REFUNDED;
        else if (transaction.success) status = PaymentStatus.PAID;
        else if (transaction.pending) status = PaymentStatus.PENDING;
        return {
            gateway: this.type,
            reference,
            status,
            amount: fromMinorUnits(transaction.amount_cents, transaction.currency),
            currency: transaction.currency,
            orderId: transaction.order?.merchant_order_id || reference,
        };
    };

    async refund(reference: string, amount?: number): Promise<RefundResult> {
        this.ensureConfigured();
        const transaction = await this.findTransaction(reference);
        if (!transaction.success || transaction.is_refunded) throw new CustomExceptionFilter(ErrorPaymentMessage.NOT_REFUNDABLE, HttpStatus.BAD_REQUEST, [reference]);
        const data = await requestJson(`${Constants.PAYMOB_BASE_URL}/api/acceptance/void_refund/refund`, this.secretHeaders, {
            transaction_id: transaction.id,
            amount_cents: amount != null ? toMinorUnits(amount, transaction.currency) : transaction.amount_cents,
        }, this.type);
        return {
            gateway: this.type,
            reference,
            refundId: data?.id ? String(data.id) : undefined,
            status: data?.success ? PaymentStatus.REFUNDED : PaymentStatus.FAILED,
        };
    };


    // ----------------------------- webhook -----------------------------
    // Transaction processed callback: POST {type: 'TRANSACTION', obj: {...}} with ?hmac=... in the query string.
    // Sent to notification_url (defaults to {PAYMENT_WEBHOOK_BASE_URL}/payment/webhook/paymob). HMAC secret: Dashboard -> Settings -> Account Info.

    async handleWebhook(request: WebhookRequest): Promise<PaymentWebhookEvent | null> {
        if (!Constants.PAYMOB_HMAC_SECRET) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_NOT_CONFIGURED, HttpStatus.SERVICE_UNAVAILABLE, [this.type]);
        const transaction = request.body?.obj;
        if (!transaction) throw invalidSignature(this.type);
        const concatenated = HMAC_FIELDS.map((path) => {
            const value = path.split('.').reduce((acc, key) => acc?.[key], transaction);
            return value === null || value === undefined ? '' : String(value);
        }).join('');
        const expected = hmacHex('sha512', Constants.PAYMOB_HMAC_SECRET, concatenated);
        if (!safeCompare(expected, request.query?.hmac)) throw invalidSignature(this.type);

        if (request.body.type !== 'TRANSACTION') return null; // e.g. TOKEN (saved card) callbacks
        const isRefund = Boolean(transaction.is_refund || transaction.is_refunded);
        if (isRefund && !transaction.success) return null;
        let status = PaymentStatus.FAILED;
        if (isRefund) status = PaymentStatus.REFUNDED;
        else if (transaction.success) status = PaymentStatus.PAID;
        else if (transaction.pending) status = PaymentStatus.PENDING;
        const orderId = transaction.order?.merchant_order_id ? String(transaction.order.merchant_order_id) : undefined;
        if (!orderId) return null; // not created through this integration
        return {
            gateway: this.type,
            reference: orderId,
            status,
            amount: fromMinorUnits(transaction.amount_cents, transaction.currency),
            currency: transaction.currency,
            orderId,
            eventId: `${transaction.id}:${status}`,
            eventType: `transaction.${status}`,
        };
    };

};
