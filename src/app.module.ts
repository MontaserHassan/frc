/* eslint-disable prettier/prettier */
import { join } from 'path';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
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



@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, }),
    MongooseModule.forRoot(Constants.DB_URI),
    ScheduleModule.forRoot(),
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
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
  ],
})
export default class AppModule { };