// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { ValidationPipe } from '@nestjs/common'; // ← import this
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Serve the /uploads folder as static files at /uploads/filename
  app.useStaticAssets(join(__dirname, '..', 'uploads'), { prefix: '/uploads' });

  // Apply validation to ALL incoming request bodies automatically
  // whitelist: true → strips properties not defined in the DTO
  // forbidNonWhitelisted: true → throws error if unknown fields are sent
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  // Apply response formatting interceptor globally
  app.useGlobalInterceptors(new ResponseInterceptor());

  await app.listen(4000);
  console.log('App running on http://localhost:4000');
}
bootstrap();
