// ============================================================
// GarantiaTarjetaStrategy — Estrategia de cobro con tarjeta
// Simula una preautorización de tarjeta de crédito antes de
// confirmar la reserva. En producción, se integraría con un
// gateway de pagos real (Stripe, Conekta, MercadoPago, etc.).
// Esta implementación es un mock para el examen.
// ============================================================

import { Injectable, Logger, BadGatewayException } from '@nestjs/common';
import { CobroStrategy } from './cobro-strategy.interface';

@Injectable()
export class GarantiaTarjetaStrategy implements CobroStrategy {
  readonly nombre = 'GARANTIA_TARJETA';
  private readonly logger = new Logger(GarantiaTarjetaStrategy.name);

  async procesarCobro(reservaId: string, numSillas: number): Promise<boolean> {
    this.logger.log(
      `Reserva ${reservaId}: iniciando preautorización de tarjeta (${numSillas} sillas)...`,
    );

    // -------------------------------------------------------
    // MOCK del gateway de pagos
    // En producción, aquí se llamaría a la API del procesador:
    //   const resultado = await stripeClient.paymentIntents.create({...})
    // -------------------------------------------------------

    // Simular un tiempo de respuesta del gateway (100-300ms)
    await new Promise((resolve) =>
      setTimeout(resolve, Math.random() * 200 + 100),
    );

    // Simular un 5% de fallo del gateway para pruebas de robustez
    const gatewayFallo = Math.random() < 0.05;
    if (gatewayFallo) {
      this.logger.warn(`Reserva ${reservaId}: gateway de pagos no disponible (simulado)`);
      throw new BadGatewayException(
        'El procesador de pagos no está disponible en este momento. Intente nuevamente.',
      );
    }

    // Preautorización exitosa
    const autorizacionId = `AUTH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    this.logger.log(
      `Reserva ${reservaId}: preautorización aprobada. ID: ${autorizacionId}`,
    );

    return true;
  }
}
