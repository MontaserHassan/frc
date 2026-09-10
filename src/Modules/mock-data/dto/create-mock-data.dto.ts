/* eslint-disable prettier/prettier */
import { IsDateString, IsNotEmpty, IsOptional, IsString } from "class-validator";



export default class CreateMockDataDto {

    @IsString({ message: 'Event must be a string' })
    @IsNotEmpty({ message: 'Event is required' })
    event: string;

    @IsString({ message: 'Request Id must be a string' })
    @IsOptional({})
    requestId?: string;

    @IsString({ message: 'Kind must be a string' })
    @IsOptional({})
    kind?: string;

    @IsString({ message: 'Status must be a string' })
    @IsOptional({})
    status?: string;

    @IsString({ message: 'Shipment Id must be a string' })
    @IsOptional({})
    shipmentId?: string;

    @IsString({ message: 'Error Message must be a string' })
    @IsOptional({})
    errorMessage?: string;

    @IsDateString({}, { message: 'Delivered At must be a valid date string' })
    @IsOptional({})
    deliveredAt?: string;
};
