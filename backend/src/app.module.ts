// ============================================================
// AppModule — Módulo raíz de la aplicación NestJS
// Integra todos los módulos del sistema:
//   - PrismaModule (global) → acceso a base de datos
//   - EventEmitterModule   → patrón Observer
//   - AuthModule           → JWT y autenticación
//   - ReservasModule       → lógica de reservas
//   - ListaEsperaModule    → lista de espera
// ============================================================

import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ReservasModule } from './reservas/reservas.module';
import { ListaEsperaModule } from './lista-espera/lista-espera.module';

@Module({
  imports: [
    // Módulo global de Prisma — disponible en toda la aplicación
    PrismaModule,

    // EventEmitter global para el patrón Observer
    // wildcard: true → permite escuchar eventos con comodines (ej: 'reserva.*')
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
    }),

    // Módulo de autenticación JWT
    AuthModule,

    // Módulo principal de reservas con lista de espera
    ReservasModule,

    // Módulo de consulta de lista de espera
    ListaEsperaModule,
  ],
})
export class AppModule {}
