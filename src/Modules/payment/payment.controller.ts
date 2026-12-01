/* eslint-disable prettier/prettier */
import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseEnumPipe, Post, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import SkipSanitize from 'src/Core/Security/skip-sanitize.decorator';

import PaymentService from './payment.service';
import AdminGuard from 'src/Guards/admin/admin.guard';
import CreatePaymentDto from './dto/create-payment.dto';
import RefundPaymentDto from './dto/refund-payment.dto';
import { PaymentGatewayType } from './enums/payment.enum';
import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import { ErrorPaymentMessage, SuccessPaymentMessage } from './Messages/index.message';
import { PaymentRoutes } from 'src/Core/Routes/index.route';



@Controller(PaymentRoutes.BASE)
export default class PaymentController {

    constructor(private readonly paymentService: PaymentService) { };

    @Get(PaymentRoutes.GATEWAYS)
    getGateways() {
        return {
            responseCode: HttpStatus.OK,
            responseMessage: SuccessPaymentMessage.GET_GATEWAYS,
            data: { gateways: this.paymentService.availableGateways() },
        };
    };

    @Post(PaymentRoutes.CHECKOUT)
    @Throttle({ default: { limit: 10, ttl: 60_000 } })
    async checkout(@Body() createPaymentDto: CreatePaymentDto) {
        const { gateway, ...params } = createPaymentDto;
        const session = await this.paymentService.createPayment(gateway, params);
        return {
            responseCode: HttpStatus.CREATED,
            responseMessage: SuccessPaymentMessage.CREATED,
            data: { payment: session },
        };
    };

    @Get(PaymentRoutes.VERIFY)
    async verify(@Param('gateway', new ParseEnumPipe(PaymentGatewayType)) gateway: PaymentGatewayType, @Param('reference') reference: string) {
        const verification = await this.paymentService.verifyPayment(gateway, reference);
        return {
            responseCode: HttpStatus.OK,
            responseMessage: SuccessPaymentMessage.VERIFIED,
            data: { payment: verification },
        };
    };

    @Post(PaymentRoutes.REFUND)
    @UseGuards(AdminGuard)
    async refund(@Body() refundPaymentDto: RefundPaymentDto) {
        const refund = await this.paymentService.refund(refundPaymentDto.gateway, refundPaymentDto.reference, refundPaymentDto.amount);
        return {
            responseCode: HttpStatus.OK,
            responseMessage: SuccessPaymentMessage.REFUNDED,
            data: { refund },
        };
    };

    /** public: called by Stripe / PayTabs / Paymob — authenticity is proven by the gateway's signature, not by a guard */
    @Post(PaymentRoutes.WEBHOOK)
    @SkipThrottle() // gateways retry in bursts from shared IPs; requests are authenticated by signature
    @SkipSanitize() // body must stay identical to what was signed
    @HttpCode(HttpStatus.OK)
    async webhook(@Param('gateway', new ParseEnumPipe(PaymentGatewayType)) gateway: PaymentGatewayType, @Req() request: RawBodyRequest<Request>) {
        if (!request.rawBody) throw new CustomExceptionFilter(ErrorPaymentMessage.MISSING_RAW_BODY, HttpStatus.BAD_REQUEST, [gateway]);
        const result = await this.paymentService.handleWebhook(gateway, {
            rawBody: request.rawBody,
            headers: request.headers,
            query: request.query,
            body: request.body,
        });
        return {
            responseCode: HttpStatus.OK,
            responseMessage: SuccessPaymentMessage.WEBHOOK_RECEIVED,
            data: { received: true, ...result },
        };
    };

};
