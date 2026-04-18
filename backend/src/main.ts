import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Simple request logger
  app.use((req, res, next) => {
    const { method, url, headers } = req;
    res.on('finish', () => {
      const { statusCode } = res;
      console.log(`[Request] ${method} ${url} - ${statusCode}`);
      if (statusCode === 401) {
        console.log('  Auth Header:', headers.authorization);
      }
    });
    next();
  });
  
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT || 4000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
