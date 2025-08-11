// src/app.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { UserModule } from './users/user.module';
import { CustomLoggerService } from './shared/logger.service';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

@Module({
  imports: [UserModule],
  providers: [
    CustomLoggerService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
