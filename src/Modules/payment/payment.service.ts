/* eslint-disable prettier/prettier */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

import redisClient from 'src/Config/redis.config';
import { RABBIT_MQ_SERVICE } from 'src/Core/Constant/rabbit-mq.constant';
import PaymentGatewayFactory from './payment-gateway.factory';
import { PaymentGatewayType } from './enums/payment.enum';
import { CreatePaymentParams, PaymentSession, PaymentVerification, RefundResult, WebhookRequest } from './interfaces/payment-gateway.interface';

export const PAYMENT_STATUS_CHANGED_EVENT = 'payment_status_changed';
const WEBHOOK_DEDUP_TTL_SECONDS = 7 * 24 * 60 * 60;



@Injectable()
export default class PaymentService {

    private readonly logger = new Logger(PaymentService.name);

    constructor(
        private readonly gatewayFactory: PaymentGatewayFactory,
        @Inject(RABBIT_MQ_SERVICE) private readonly rabbitMqClient: ClientProxy,
    ) { };

    createPayment(gateway: PaymentGatewayType, params: CreatePaymentParams): Promise<PaymentSession> {
        return this.gatewayFactory.create(gateway).createPayment(params);
    };

    verifyPayment(gateway: PaymentGatewayType, reference: string): Promise<PaymentVerification> {
        return this.gatewayFactory.create(gateway).verifyPayment(reference);
    };

    refund(gateway: PaymentGatewayType, reference: string, amount?: number): Promise<RefundResult> {
        return this.gatewayFactory.create(gateway).refund(reference, amount);
    };

    availableGateways(): PaymentGatewayType[] {
        return this.gatewayFactory.availableGateways();
    };

    /**
     * Verifies + normalises the webhook, drops duplicate deliveries, then publishes `payment_status_changed` to RabbitMQ.
     * If publishing fails the error bubbles up -> non 2xx -> the gateway retries later, so no event is lost.
     */
    async handleWebhook(gateway: PaymentGatewayType, request: WebhookRequest): Promise<{ processed: boolean; duplicate?: boolean }> {
        const event = await this.gatewayFactory.create(gateway).handleWebhook(request);
        if (!event) return { processed: false };

        const dedupKey = `payment:webhook:${gateway}:${event.eventId}`;
        if (await redisClient.exists(dedupKey)) return { processed: false, duplicate: true };

        await lastValueFrom(this.rabbitMqClient.emit(PAYMENT_STATUS_CHANGED_EVENT, event), { defaultValue: undefined });
        await redisClient.set(dedupKey, '1', 'EX', WEBHOOK_DEDUP_TTL_SECONDS);
        this.logger.log(`${gateway} ${event.eventType} -> order ${event.orderId} is ${event.status}`);
        return { processed: true };
    };

};
