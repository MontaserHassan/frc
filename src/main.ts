/* eslint-disable prettier/prettier */
import { AddressInfo } from 'net';
import { NestFactory } from '@nestjs/core';
import * as dotenv from 'dotenv';
import * as session from 'express-session';
import * as passport from 'passport';
import { Logger, ValidationPipe } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
dotenv.config();

import AppModule from './app.module';
import Constants from './Core/Constant/constant.constant';
import LoggerMiddleware from './Core/logger/logger.middleware';
import RedisUtil from './Modules/Utils/redis.util';

const FIRST_RUNNING_TIME_KEY = 'app:first_running_time';
const LAST_UPDATE_TIME_KEY = 'app:last_update_time';



async function bootstrap() {
  // rawBody: payment webhooks verify signatures over the exact request bytes
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });

  // behind nginx: trust only loopback / private-network proxies so req.ip is the real client and X-Forwarded-For can't be spoofed
  app.set('trust proxy', 'loopback, uniquelocal');
  app.setGlobalPrefix(`${Constants.API}/${Constants.VERSION}`);
  app.useBodyParser('json', { limit: '20mb' });
  app.enableCors({ origin: '*', credentials: true });

  app.use(
    session({
      secret: 'linkedin-oidc-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: false, // set TRUE only if HTTPS
        maxAge: 10 * 60 * 1000, // 10 minutes (login only)
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  app.useGlobalPipes(
    new ValidationPipe({
      stopAtFirstError: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  if (Constants.PROD) app.use(new LoggerMiddleware().use);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [Constants.RABBITMQ_URL],
      queue: Constants.RABBITMQ_QUEUE,
      queueOptions: { durable: true },
    },
  });
  await app.startAllMicroservices();

  const documentConfig = new DocumentBuilder()
    .setTitle('FRC Web API')
    .setDescription('API documentation for FRC Web')
    .setVersion(Constants.VERSION)
    .build();
  const document = SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup('api-docs', app, document);

  const server = await app.listen(Constants.PORT);
  const address = server.address() as AddressInfo;

  const redisUtil = app.get(RedisUtil);
  const now = new Date().toLocaleString();
  let firstRunningTime = await redisUtil.getValue(FIRST_RUNNING_TIME_KEY);
  if (!firstRunningTime) {
    firstRunningTime = now;
    await redisUtil.setValue(FIRST_RUNNING_TIME_KEY, firstRunningTime);
  }
  const lastUpdateTime = (await redisUtil.getValue(LAST_UPDATE_TIME_KEY)) || now;
  await redisUtil.setValue(LAST_UPDATE_TIME_KEY, now);

  Logger.verbose(
    `
      -----------------------------------------------------------------------------------------------
      ███████╗██████╗  ██████╗    ██╗    ██╗███████╗██████╗
      ██╔════╝██╔══██╗██╔════╝    ██║    ██║██╔════╝██╔══██╗
      █████╗  ██████╔╝██║         ██║ █╗ ██║█████╗  ██████╔╝
      ██╔══╝  ██╔══██╗██║         ██║███╗██║██╔══╝  ██╔══██╗
      ██║     ██║  ██║╚██████╗    ╚███╔███╔╝███████╗██████╔╝
      ╚═╝     ╚═╝  ╚═╝ ╚═════╝     ╚══╝╚══╝ ╚══════╝╚═════╝
      -----------------------------------------------------------------------------------------------
    `,
    'FRC-WEB',
  );
  Logger.log(`🚀 🔑 Application Name is: ${Constants.APP_NAME}`, 'AppName');
  Logger.log(`🔧 Environment: ${Constants.PROD ? 'Production' : 'Development'}`, 'Environment');
  Logger.log(`⚙️ 🧩 Server is listening on port: ${address.port}`, 'Port');
  Logger.log(`🛠️ 🏷️  Application Version: ${Constants.VERSION}`, 'AppVersion');
  Logger.log(`🌐 Application is running on: ${Constants.SERVER_URL}`, 'Server');
  Logger.log(`⏱️ Start Time: ${now}`, 'StartTime');
  Logger.log(`📅 First Running App Time: ${firstRunningTime}`, 'FirstRunningTime');
  Logger.log(`🔄 Last Update App Time: ${lastUpdateTime}`, 'LastUpdateTime');
  Logger.log(`🗄️  Connected to database: ${Constants.DB_URI}`, 'Database');
  Logger.log(`🧠 🔴 Redis Connection: ${Constants.REDIS_URL}`, 'Redis');
  Logger.log(`🐰 RabbitMQ Connection: ${Constants.RABBITMQ_URL} | Queue: ${Constants.RABBITMQ_QUEUE}`, 'RabbitMQ');
  Logger.log(`📧 Mailer Service: ${Constants.SMTP_HOST}:${Constants.SMTP_PORT} | Sender: ${Constants.SMTP_USERNAME}`, 'Mailer');
  Logger.log(`💳 Stripe Secret Key: ${Constants.STRIPE_SECRET_KEY ? 'Available' : 'Not Available'}`, 'Stripe');
  Logger.log(`📚  Swagger documentation available at: ${Constants.DOMAIN}:${Constants.PORT}/api-docs`, 'Swagger');

};



bootstrap();