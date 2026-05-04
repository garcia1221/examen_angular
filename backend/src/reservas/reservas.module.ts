// ============================================================
// ReservasModule — Módulo principal de reservas
// Registra el servicio, controlador, strategies de cobro
// y el listener del patrón Observer.
// ============================================================

import { Module } from '@nestjs/common';
import { ReservasController } from './reservas.controller';
import { ReservasService } from './reservas.service';
import { SinGarantiaStrategy } from './strategies/sin-garantia.strategy';
import { GarantiaTarjetaStrategy } from './strategies/garantia-tarjeta.strategy';
import { ReservaConfirmadaListener } from './events/reserva-confirmada.listener';
import { TenantGuard } from '../common/guards/tenant.guard';

@Module({
  controllers: [ReservasController],
  providers: [
    ReservasService,

    // Estrategias del patrón Strategy para políticas de cobro
    SinGarantiaStrategy,
    GarantiaTarjetaStrategy,

    // Listener Observer del evento ReservaConfirmada
    ReservaConfirmadaListener,

    // TenantGuard necesita PrismaService (disponible globalmente via PrismaModule)
    TenantGuard,
  ],
  exports: [ReservasService],
})
export class ReservasModule {}
