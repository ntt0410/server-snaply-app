import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, BadRequestException } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors) => {
        const messages = errors.map(
          (error) => error.constraints ? Object.values(error.constraints)[0] : 'Dữ liệu không hợp lệ'
        );
        return new BadRequestException({
          valid: false,
          message: messages.join(', '),
        });
      },
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
