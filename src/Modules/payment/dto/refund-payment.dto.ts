/* eslint-disable prettier/prettier */
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

import { PaymentGatewayType } from '../enums/payment.enum';



export default class RefundPaymentDto {
    @IsEnum(PaymentGatewayType, { message: `Gateway must be one of: ${Object.values(PaymentGatewayType).join(', ')}` })
    gateway: PaymentGatewayType;

    @IsString({ message: 'Reference must be a string' })
    @IsNotEmpty({ message: 'Reference is required' })
    reference: string;

    /** omit for a full refund */
    @IsNumber({ maxDecimalPlaces: 3 }, { message: 'Amount must be a number' })
    @IsPositive({ message: 'Amount must be greater than zero' })
    @IsOptional()
    amount?: number;
};
