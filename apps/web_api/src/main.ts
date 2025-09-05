import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import {
  getStringEnv,
  getNumberEnv,
  RABBITMQ_BASE_PROPS,
} from 'share/constants/config';
import cookieParser from 'cookie-parser';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { getPublicDir } from '@web_api/common/helpers/others';
import { NestExpressApplication } from '@nestjs/platform-express';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DATA_PROCESSING_RABBITMQ_RESULT_QUEUE } from '@web_api/common/constants/keys';
export const setupSwagger = (app: INestApplication) => {
  const config = new DocumentBuilder()
    .setTitle('API')
    .setDescription('API description')
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, documentFactory);
};

const setupValidationPipe = (app: INestApplication) => {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
};

const setupGlobalPrefix = (app: INestApplication) => {
  app.setGlobalPrefix(getStringEnv('API_PREFIX'));
};

const setupCookieParser = (app: INestApplication) => {
  app.use(cookieParser());
};

const setupShutdownHooks = (app: INestApplication) => {
  app.enableShutdownHooks();
};

const setupStaticAssets = (app: NestExpressApplication) => {
  app.useStaticAssets(getPublicDir(), {
    prefix: getStringEnv('PUBLIC_DIR_PREFIX'),
  });
};

const setupCors = (app: INestApplication) => {
  const whitelist = getStringEnv('CORS_WHITELIST').split(',');
  if (!whitelist.length) {
    return;
  }
  app.enableCors({
    origin: whitelist,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
};

const setupMicroservices = (app: INestApplication) => {
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      ...RABBITMQ_BASE_PROPS,
      queue: DATA_PROCESSING_RABBITMQ_RESULT_QUEUE,
    },
  });
};
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  setupValidationPipe(app);
  setupGlobalPrefix(app);
  setupCookieParser(app);
  setupShutdownHooks(app);
  setupSwagger(app);
  setupStaticAssets(app);
  setupCors(app);
  setupMicroservices(app);
  await app.startAllMicroservices();
  await app.listen(getNumberEnv('WEB_API_PORT'));
  const url = await app.getUrl();
  console.log(`Server is running on ${url}`);
}

bootstrap();
