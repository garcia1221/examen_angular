// ============================================================
// ReservaConfirmadaListener — Observer del evento ReservaConfirmada
// Escucha el evento emitido por ReservasService cuando una reserva
// pasa al estado CONFIRMADA y escribe el registro en la auditoría.
// Patrón: Observer/EventEmitter de @nestjs/event-emitter
// ============================================================

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ReservaConfirmadaEvent } from './reserva-confirmada.event';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ReservaConfirmadaListener {
  private readonly logger = new Logger(ReservaConfirmadaListener.name);

  constructor(private readonly prisma: PrismaService) {}

  // -------------------------------------------------------
  // @OnEvent escucha el evento 'reserva.confirmada'
  // Se ejecuta de forma asíncrona DESPUÉS de que la transacción
  // principal ya fue confirmada en la base de datos.
  // El listener es independiente: si falla, NO revierte la reserva.
  // -------------------------------------------------------
  @OnEvent('reserva.confirmada')
  async manejarReservaConfirmada(evento: ReservaConfirmadaEvent): Promise<void> {
    this.logger.log(
      `Evento recibido: reserva.confirmada — Reserva ID: ${evento.reservaId}`,
    );

    try {
      // Escribir el registro de auditoría con el diff del cambio de estado
      await this.prisma.auditoria.create({
        data: {
          tenantId: evento.tenantId,
          entidad: 'reservas',
          entidadId: evento.reservaId,
          accion: 'CONFIRMAR',
          usuario: evento.confirmadoPor,
          ip: evento.ipOrigen,
          // Diff: muestra el cambio de estado antes → después
          diff: {
            antes: { estado: evento.estadoAnterior },
            despues: { estado: 'CONFIRMADA' },
            timestamp: evento.timestamp.toISOString(),
          },
        },
      });

      this.logger.log(
        `Auditoría registrada para reserva ${evento.reservaId} (CONFIRMADA)`,
      );
    } catch (error) {
      // Si falla la auditoría, solo se registra el error — NO se revierte la reserva
      this.logger.error(
        `Error al registrar auditoría para reserva ${evento.reservaId}:`,
        error,
      );
    }
  }
}
