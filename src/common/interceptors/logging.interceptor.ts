import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FastifyRequest, FastifyReply } from 'fastify';
import { CustomLoggerService } from 'src/shared/logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    @Inject(CustomLoggerService) private readonly logger: CustomLoggerService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const response = context.switchToHttp().getResponse<FastifyReply>();
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || '';
    // Log da requisição
    this.logger.log(
      `Incoming Request: ${method} ${url} - IP: ${ip} - User-Agent: ${userAgent}`,
      'HTTP',
    );

    // Log do body da requisição (apenas para POST, PUT, PATCH)
    if (['POST', 'PUT', 'PATCH'].includes(method) && request.body) {
      this.logger.log(`Request Body: ${JSON.stringify(request.body)}`, 'HTTP');
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          this.logger.log(
            `Outgoing Response: ${method} ${url} - Status: ${response.statusCode} - Duration: ${duration}ms`,
            'HTTP',
          );
          // Log do response body (opcional - cuidado com dados sensíveis)
          if (data && typeof data === 'object') {
            this.logger.log(`Response Body: ${JSON.stringify(data)}`, 'HTTP');
          }
        },
        error: (error) => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          this.logger.error(
            `Error Response: ${method} ${url} - Duration: ${duration}ms - Error: ${error.message}`,
            error.stack,
            'HTTP',
          );
        },
      }),
    );
  }
}
