// ============================================================
// GlobalExceptionFilter — Filtro global de excepciones
// Captura todos los errores no manejados y los formatea
// en la estructura estándar definida en el examen:
// { statusCode, message, error, timestamp, path }
// ============================================================

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch() // Sin argumentos = captura TODAS las excepciones
export class GlobalExceptionFilter implements ExceptionFilter {
  // Logger con el nombre de la clase para identificar el origen
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Determinar el código de estado HTTP
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Error interno del servidor';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      // Es una excepción HTTP de NestJS (ej: BadRequestException, UnauthorizedException)
      statusCode = exception.getStatus();
      const responseBody = exception.getResponse();

      if (typeof responseBody === 'string') {
        message = responseBody;
      } else if (typeof responseBody === 'object' && responseBody !== null) {
        // class-validator retorna un objeto con { message: string[], error: string }
        const body = responseBody as Record<string, unknown>;
        message = (body.message as string | string[]) ?? message;
        error = (body.error as string) ?? exception.name;
      }
    } else if (exception instanceof Error) {
      // Error genérico de JavaScript/Node
      message = exception.message;
      error = exception.name;
    }

    // Registrar el error en el log (sin exponer stack en producción)
    this.logger.error(
      `[${request.method}] ${request.url} → ${statusCode}: ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    // Enviar la respuesta con el formato estándar del examen
    response.status(statusCode).json({
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
