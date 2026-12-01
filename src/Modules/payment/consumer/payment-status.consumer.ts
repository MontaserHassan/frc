/* eslint-disable prettier/prettier */
import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

import { PAYMENT_STATUS_CHANGED_EVENT } from '../payment.service';
import { PaymentStatus } from '../enums/payment.enum';
import { PaymentWebhookEvent } from '../interfaces/payment-gateway.interface';



@Controller()
export default class PaymentStatusConsumer {

    private readonly logger = new Logger(PaymentStatusConsumer.name);

    /**
     * Single place where a confirmed payment status reaches the business logic.
     * Keep it idempotent (e.g. only move an order forward: pending -> paid -> refunded).
     */
    @EventPattern(PAYMENT_STATUS_CHANGED_EVENT)
    async handlePaymentStatusChanged(@Payload() event: PaymentWebhookEvent) {
        try {
            switch (event.status) {
                case PaymentStatus.PAID:
                    // TODO: mark order `event.orderId` as paid, send receipt email, etc.
                    break;
                case PaymentStatus.FAILED:
                    // TODO: mark order as failed / release reserved stock
                    break;
                case PaymentStatus.REFUNDED:
                case PaymentStatus.PARTIALLY_REFUNDED:
                    // TODO: mark order as refunded
                    break;
                default:
                    break;
            };
            this.logger.log(`[${event.gateway}] order ${event.orderId} (${event.reference}) -> ${event.status}`);
        } catch (error) {
            this.logger.error(`failed to apply payment event ${event?.eventId}`, error?.stack);
        };
    };

};
