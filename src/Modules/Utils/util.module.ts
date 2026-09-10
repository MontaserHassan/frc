/* eslint-disable prettier/prettier */
import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';

import UserModule from 'src/Modules/user/user.module';
import Util from './util.util';
import TokenUtil from './token.util';
import RedisUtil from './redis.util';
import CryptoUtil from './crypto.util';
import MailUtil from './mail.util';
import PaymentUtil from './payment.util';
import Constants from 'src/Core/Constant/constant.constant';
import { RABBIT_MQ_SERVICE } from 'src/Core/Constant/rabbit-mq.constant';



@Global()
@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, }),
        JwtModule.register({ secret: process.env.JWT_SECRET }),
        UserModule,
        ClientsModule.register([
            {
                name: RABBIT_MQ_SERVICE,
                transport: Transport.RMQ,
                options: {
                    urls: [Constants.RABBITMQ_URL],
                    queue: Constants.RABBITMQ_QUEUE,
                    queueOptions: { durable: true },
                },
            },
        ]),
    ],
    providers: [Util, TokenUtil, RedisUtil, CryptoUtil, MailUtil, PaymentUtil,],
    exports: [Util, TokenUtil, RedisUtil, CryptoUtil, MailUtil, PaymentUtil, ClientsModule,],
})
export default class UtilModule { };