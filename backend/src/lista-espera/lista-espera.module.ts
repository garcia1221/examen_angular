// ============================================================
// ListaEsperaModule — Módulo de lista de espera
// ============================================================

import { Module } from '@nestjs/common';
import { ListaEsperaController } from './lista-espera.controller';
import { ListaEsperaService } from './lista-espera.service';
import { TenantGuard } from '../common/guards/tenant.guard';

@Module({
  controllers: [ListaEsperaController],
  providers: [
    ListaEsperaService,
    TenantGuard, // Necesita PrismaService (disponible globalmente)
  ],
  exports: [ListaEsperaService],
})
export class ListaEsperaModule {}
