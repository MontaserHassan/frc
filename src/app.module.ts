/* eslint-disable prettier/prettier */
import './Config/mongoose.config'; // must run before any schema/model is created
import { join } from 'path';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { I18nModule, I18nJsonLoader, QueryResolver, AcceptLanguageResolver } from 'nestjs-i18n';

// Modules
import UserModule from './Modules/user/user.module';
import UtilModule from './Modules/Utils/util.module';
import NewsModule from './Modules/news/news.module';
import ContactUsModule from './Modules/contact-us/contact-us.module';
import MockDataModule from './Modules/mock-data/mock-data.module';
import PaymentModule from './Modules/payment/payment.module';

import AppController from './app.controller';
import Constants from './Core/Constant/constant.constant';
import ValidationExceptionFilter from './Core/Exceptions/error.exception';
import ResponseInterceptor from './Core/Interceptors/response.interceptor';
import SanitizeInputInterceptor from './Core/Security/sanitize-input.interceptor';
import AppThrottlerGuard from './Core/Security/throttler.guard';
import redisClient from './Config/redis.config';



@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, }),
    MongooseModule.forRoot(Constants.DB_URI),
    ScheduleModule.forRoot(),
    // counters live in Redis so the limit is shared by every app instance
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: Constants.RATE_LIMIT_TTL_SECONDS * 1000, limit: Constants.RATE_LIMIT_MAX }],
      storage: new ThrottlerStorageRedisService(redisClient),
    }),
    JwtModule.register({ secret: Constants.JWT_SECRET }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loader: I18nJsonLoader,
      loaderOptions: {
        path: join(__dirname, '/i18n/'),
        watch: !Constants.PROD,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
      ],
    }),
    UtilModule,
    UserModule,
    NewsModule,
    ContactUsModule,
    MockDataModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_FILTER, useClass: ValidationExceptionFilter },
    { provide: APP_GUARD, useClass: AppThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: SanitizeInputInterceptor },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
  ],
})
export default class AppModule { };