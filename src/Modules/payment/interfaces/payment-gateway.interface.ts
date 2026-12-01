/* eslint-disable prettier/prettier */
import { PaymentGatewayType, PaymentStatus } from '../enums/payment.enum';



export interface PaymentCustomer {
    name?: string;
    email?: string;
    phone?: string;
};

export interface CreatePaymentParams {
    orderId: string;
    /** amount in major units (e.g. 150.75 SAR) — each gateway converts as it needs */
    amount: number;
    currency: string;
    description: string;
    customer?: PaymentCustomer;
    successUrl: string;
    cancelUrl: string;
    /** server-to-server webhook url (PayTabs / Paymob) */
    callbackUrl?: string;
    metadata?: Record<string, string>;
};

export interface PaymentSession {
    gateway: PaymentGatewayType;
    /** id used later to verify / refund (Stripe session id, PayTabs tran_ref, Paymob merchant order id) */
    reference: string;
    redirectUrl: string;
};

export interface PaymentVerification {
    gateway: PaymentGatewayType;
    reference: string;
    status: PaymentStatus;
    amount?: number;
    currency?: string;
    orderId?: string;
};

export interface RefundResult {
    gateway: PaymentGatewayType;
    reference: string;
    refundId?: string;
    status: PaymentStatus;
};

/** raw incoming webhook — rawBody is needed because signatures are computed over the exact bytes sent */
export interface WebhookRequest {
    rawBody: Buffer;
    headers: Record<string, string | string[] | undefined>;
    query: Record<string, any>;
    body: any;
};

export interface PaymentWebhookEvent extends PaymentVerification {
    /** unique per provider event — used to drop duplicate deliveries */
    eventId: string;
    eventType: string;
};

/** contract every gateway must implement — the factory only ever hands out this type */
export interface IPaymentGateway {
    readonly type: PaymentGatewayType;
    createPayment(params: CreatePaymentParams): Promise<PaymentSession>;
    verifyPayment(reference: string): Promise<PaymentVerification>;
    /** amount in major units; omit for a full refund */
    refund(reference: string, amount?: number): Promise<RefundResult>;
    /** verifies the signature (throws 401 if invalid) and normalises the event; null = valid but not relevant */
    handleWebhook(request: WebhookRequest): Promise<PaymentWebhookEvent | null>;
};
