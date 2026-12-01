/* eslint-disable prettier/prettier */
/** payment routes — BASE is the controller prefix: /{API}/{API_VERSION}/payment{ROUTE} */
const PaymentRoutes = {
    BASE: 'payment',
    GATEWAYS: '/gateways',
    CHECKOUT: '/checkout',
    VERIFY: '/:gateway/verify/:reference',
    REFUND: '/refund',
    WEBHOOK: '/webhook/:gateway',
} as const;



export default PaymentRoutes;
