/* eslint-disable prettier/prettier */
import { createHmac, timingSafeEqual } from 'crypto';
import { HttpStatus } from '@nestjs/common';

import Constants from 'src/Core/Constant/constant.constant';
import { PaymentRoutes } from 'src/Core/Routes/index.route';
import CustomExceptionFilter from 'src/Core/Error/error-exception.error';
import { ErrorPaymentMessage } from '../Messages/index.message';



const ZERO_DECIMAL_CURRENCIES = ['JPY', 'KRW', 'VND', 'CLP', 'XOF', 'XAF', 'UGX', 'RWF'];
const THREE_DECIMAL_CURRENCIES = ['KWD', 'BHD', 'OMR', 'JOD', 'TND'];

/** 150.75 SAR -> 15075, 1.5 KWD -> 1500, 100 JPY -> 100 */
export const toMinorUnits = (amount: number, currency: string): number => {
    const code = currency.toUpperCase();
    if (ZERO_DECIMAL_CURRENCIES.includes(code)) return Math.round(amount);
    if (THREE_DECIMAL_CURRENCIES.includes(code)) return Math.round(amount * 1000);
    return Math.round(amount * 100);
};

export const fromMinorUnits = (amount: number, currency: string): number => {
    const code = currency.toUpperCase();
    if (ZERO_DECIMAL_CURRENCIES.includes(code)) return amount;
    if (THREE_DECIMAL_CURRENCIES.includes(code)) return amount / 1000;
    return amount / 100;
};

/** small fetch wrapper for the REST based gateways (PayTabs, Paymob) */
export const requestJson = async <T = any>(url: string, headers: Record<string, string>, body: unknown, gateway: string): Promise<T> => {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new CustomExceptionFilter(ErrorPaymentMessage.GATEWAY_ERROR, HttpStatus.BAD_GATEWAY, [gateway, data?.message || data?.detail || `HTTP ${response.status}`]);
    return data as T;
};

/** default server-to-server callback url for a gateway, e.g. https://api.frc.eg/api/v1/payment/webhook/paytabs */
export const webhookUrl = (gateway: string): string => `${Constants.PAYMENT_WEBHOOK_BASE_URL}/${PaymentRoutes.BASE}${PaymentRoutes.WEBHOOK.replace(':gateway', gateway)}`;

export const hmacHex = (algorithm: 'sha256' | 'sha512', secret: string, data: string | Buffer): string => createHmac(algorithm, secret).update(data).digest('hex');

/** constant-time comparison of two hex signatures */
export const safeCompare = (expected: string, received: string | undefined): boolean => {
    if (!received) return false;
    const a = Buffer.from(expected.toLowerCase());
    const b = Buffer.from(received.toLowerCase());
    return a.length === b.length && timingSafeEqual(a, b);
};

export const invalidSignature = (gateway: string) => new CustomExceptionFilter(ErrorPaymentMessage.INVALID_SIGNATURE, HttpStatus.UNAUTHORIZED, [gateway]);

export const headerValue = (value: string | string[] | undefined): string | undefined => Array.isArray(value) ? value[0] : value;
