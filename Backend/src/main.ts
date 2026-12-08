import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

if (existsSync('.env')) {
  loadEnvFile('.env');
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.setGlobalPrefix('api/v1');

  const frontendUrls = (
    process.env.FRONTEND_URLS ?? 'http://localhost:3000,http://localhost:5173'
  )
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);

  app.enableCors({ origin: frontendUrls, credentials: true });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Final Year Project API')
    .setDescription('Backend API documentation')
    .setVersion('1.0')
    .addCookieAuth('access_token')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, swaggerDocument);

  const port = process.env.PORT ?? 8000;
  await app.listen(port);

  console.log(`Backend running on: http://localhost:${port}/api/v1`);
  console.log(`Swagger docs:     http://localhost:${port}/api-docs`);
}

void bootstrap();
