// ============================================================
// SinGarantiaStrategy — Estrategia de cobro sin garantía
// No requiere pago ni depósito previo para confirmar la reserva.
// Es la política más permisiva y es el valor por defecto.
// ============================================================

import { Injectable, Logger } from '@nestjs/common';
import { CobroStrategy } from './cobro-strategy.interface';

@Injectable()
export class SinGarantiaStrategy implements CobroStrategy {
  readonly nombre = 'SIN_GARANTIA';
  private readonly logger = new Logger(SinGarantiaStrategy.name);

  async procesarCobro(reservaId: string, numSillas: number): Promise<boolean> {
    // Sin garantía: no hay acción de cobro, se aprueba automáticamente
    this.logger.log(
      `Reserva ${reservaId}: política SIN_GARANTIA aplicada (${numSillas} sillas). Sin cobro requerido.`,
    );
    return true;
  }
}
