/* eslint-disable prettier/prettier */
import { HttpStatus, Injectable } from '@nestjs/common';

import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import StripeGateway from './gateways/stripe.gateway';
import PayTabsGateway from './gateways/paytabs.gateway';
import PaymobGateway from './gateways/paymob.gateway';
import { PaymentGatewayType } from './enums/payment.enum';
import { IPaymentGateway } from './interfaces/payment-gateway.interface';
import { ErrorPaymentMessage } from './Messages/index.message';



/**
 * Factory: callers ask for a gateway by type and only ever see IPaymentGateway.
 * To add a new gateway: implement IPaymentGateway, add it to the enum, inject it here and register it in the module.
 */
@Injectable()
export default class PaymentGatewayFactory {

    private readonly gateways: Map<PaymentGatewayType, IPaymentGateway>;

    constructor(stripeGateway: StripeGateway, payTabsGateway: PayTabsGateway, paymobGateway: PaymobGateway) {
        this.gateways = new Map<PaymentGatewayType, IPaymentGateway>(
            [stripeGateway, payTabsGateway, paymobGateway].map((gateway) => [gateway.type, gateway]),
        );
    };

    create(type: PaymentGatewayType): IPaymentGateway {
        const gateway = this.gateways.get(type);
        if (!gateway) throw new CustomExceptionFilter(ErrorPaymentMessage.UNSUPPORTED_GATEWAY, HttpStatus.BAD_REQUEST, ['gateway']);
        return gateway;
    };

    availableGateways(): PaymentGatewayType[] {
        return [...this.gateways.keys()];
    };

};
