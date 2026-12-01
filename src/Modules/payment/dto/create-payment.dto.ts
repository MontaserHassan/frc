/* eslint-disable prettier/prettier */
import { Type } from 'class-transformer';
import { IsEmail, IsEnum, IsNotEmpty, IsNumber, IsObject, IsOptional, IsPositive, IsString, IsUrl, Length, ValidateNested } from 'class-validator';

import { PaymentGatewayType } from '../enums/payment.enum';



class PaymentCustomerDto {
    @IsString({ message: 'Customer name must be a string' })
    @IsOptional()
    name?: string;

    @IsEmail({}, { message: 'Customer email must be a valid email' })
    @IsOptional()
    email?: string;

    @IsString({ message: 'Customer phone must be a string' })
    @IsOptional()
    phone?: string;
};

export default class CreatePaymentDto {
    @IsEnum(PaymentGatewayType, { message: `Gateway must be one of: ${Object.values(PaymentGatewayType).join(', ')}` })
    gateway: PaymentGatewayType;

    @IsString({ message: 'Order Id must be a string' })
    @IsNotEmpty({ message: 'Order Id is required' })
    orderId: string;

    @IsNumber({ maxDecimalPlaces: 3 }, { message: 'Amount must be a number' })
    @IsPositive({ message: 'Amount must be greater than zero' })
    amount: number;

    @IsString({ message: 'Currency must be a string' })
    @Length(3, 3, { message: 'Currency must be a 3 letter ISO code' })
    currency: string;

    @IsString({ message: 'Description must be a string' })
    @IsNotEmpty({ message: 'Description is required' })
    description: string;

    @ValidateNested()
    @Type(() => PaymentCustomerDto)
    @IsOptional()
    customer?: PaymentCustomerDto;

    @IsUrl({ require_tld: false }, { message: 'Success url must be a valid url' })
    successUrl: string;

    @IsUrl({ require_tld: false }, { message: 'Cancel url must be a valid url' })
    cancelUrl: string;

    @IsUrl({ require_tld: false }, { message: 'Callback url must be a valid url' })
    @IsOptional()
    callbackUrl?: string;

    @IsObject({ message: 'Metadata must be an object' })
    @IsOptional()
    metadata?: Record<string, string>;
};
