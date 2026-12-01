/* eslint-disable prettier/prettier */
import { IsString, IsEmail, IsNotEmpty, IsOptional, IsIn, } from 'class-validator';
import { Transform } from 'class-transformer';



export default class SocialUserDto {

    @IsString({ message: 'Provider Id must be a string' })
    @IsOptional({})
    providerId?: string;

    @IsIn(['form', 'google', 'facebook', 'linkedin'])
    @IsOptional({})
    provider?: 'form' | 'google' | 'facebook' | 'linkedin';

    @IsEmail({}, { message: 'Invalid email address' })
    @IsOptional({ message: 'Email is required' })
    @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
    email?: string;

    @IsString({ message: 'First name must be a string' })
    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    firstName?: string;

    @IsString({ message: 'Last name must be a string' })
    @IsOptional()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    lastName?: string;

    @IsString({ message: 'Avatar must be a string' })
    @IsOptional()
    avatar?: string;

};