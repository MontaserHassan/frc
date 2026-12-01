/* eslint-disable prettier/prettier */
enum ErrorPaymentMessage {
    UNSUPPORTED_GATEWAY = 'payment.UNSUPPORTED_GATEWAY',
    GATEWAY_NOT_CONFIGURED = 'payment.GATEWAY_NOT_CONFIGURED',
    GATEWAY_ERROR = 'payment.GATEWAY_ERROR',
    NOT_CREATED = 'payment.NOT_CREATED',
    NOT_FOUND = 'payment.NOT_FOUND',
    NOT_REFUNDABLE = 'payment.NOT_REFUNDABLE',
    INVALID_SIGNATURE = 'payment.INVALID_SIGNATURE',
    MISSING_RAW_BODY = 'payment.MISSING_RAW_BODY',
};



export default ErrorPaymentMessage;
