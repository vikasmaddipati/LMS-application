import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const isProduction = process.env.NODE_ENV === 'production';
    const rawMessage =
      exception instanceof HttpException
        ? exception.getResponse()
        : (exception as any)?.message ||
          'An unexpected error occurred on the server.';

    this.logger.error(
      `[${request.method}] ${request.url} - Status: ${status} - Error: ${
        typeof rawMessage === 'object' ? JSON.stringify(rawMessage) : rawMessage
      }`,
      (exception as any)?.stack,
    );

    let clientMessage: any;
    if (exception instanceof HttpException) {
      clientMessage =
        typeof rawMessage === 'object' && (rawMessage as any)?.message
          ? (rawMessage as any).message
          : rawMessage;
    } else if (isProduction) {
      clientMessage = 'An unexpected internal error occurred. Please contact support.';
    } else {
      clientMessage = (exception as any)?.message || 'An unexpected error occurred.';
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: clientMessage,
    });
  }
}
