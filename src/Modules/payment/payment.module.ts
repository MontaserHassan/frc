/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';

import PaymentController from './payment.controller';
import PaymentService from './payment.service';
import PaymentGatewayFactory from './payment-gateway.factory';
import StripeGateway from './gateways/stripe.gateway';
import PayTabsGateway from './gateways/paytabs.gateway';
import PaymobGateway from './gateways/paymob.gateway';
import PaymentStatusConsumer from './consumer/payment-status.consumer';



@Module({
    controllers: [PaymentController, PaymentStatusConsumer],
    providers: [StripeGateway, PayTabsGateway, PaymobGateway, PaymentGatewayFactory, PaymentService],
    exports: [PaymentService, PaymentGatewayFactory],
})
export default class PaymentModule { };
