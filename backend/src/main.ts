// ============================================================
// main.ts — Punto de entrada de la aplicación NestJS
// Configura:
//   - ValidationPipe global con class-validator y class-transformer
//   - GlobalExceptionFilter para formato de error estándar
//   - CORS para el frontend Angular
//   - Puerto desde variable de entorno
// ============================================================

import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // -------------------------------------------------------
  // CORS — Permite peticiones desde el frontend Angular
  // En producción, limitar el origin al dominio real
  // -------------------------------------------------------
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:4200',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Tenant-Id',
      'X-Idempotency-Key', // Header requerido para idempotencia
    ],
  });

  // -------------------------------------------------------
  // ValidationPipe global — Activa class-validator en todos los DTOs
  // whitelist: true       → elimina propiedades no declaradas en el DTO
  // forbidNonWhitelisted  → lanza error si llegan propiedades extra
  // transform: true       → convierte tipos automáticamente (ej: string → number)
  // -------------------------------------------------------
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Filtro global de excepciones con el formato de error estándar del examen
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Prefijo global de la API (todas las rutas empiezan con /api)
  app.setGlobalPrefix('api');

  const puerto = process.env.PORT ?? 3000;
  await app.listen(puerto);

  console.log(`🚀 Servidor corriendo en: http://localhost:${puerto}/api`);
}

bootstrap();
