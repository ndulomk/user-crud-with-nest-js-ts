import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { CustomLoggerService } from './shared/logger.service';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: false,
    }),
  );

  const logger = app.get(CustomLoggerService);
  app.useLogger(logger);

  app.enableCors();

  logger.log('Starting NestJS application...', 'Bootstrap');

  await app.listen(3000, '0.0.0.0');
  logger.log('Application is running on: http://localhost:3000', 'Bootstrap');
}

bootstrap().catch((error) => {
  console.error('Error starting application:', error);
});
