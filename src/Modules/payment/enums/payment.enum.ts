/* eslint-disable prettier/prettier */
export enum PaymentGatewayType {
    STRIPE = 'stripe',
    PAYTABS = 'paytabs',
    PAYMOB = 'paymob',
};

export enum PaymentStatus {
    PENDING = 'pending',
    PAID = 'paid',
    FAILED = 'failed',
    REFUNDED = 'refunded',
    PARTIALLY_REFUNDED = 'partially_refunded',
};
