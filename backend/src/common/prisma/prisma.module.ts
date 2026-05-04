// ============================================================
// PrismaModule — Módulo global de base de datos
// Al marcarlo como @Global(), el PrismaService está disponible
// en toda la aplicación sin necesidad de importarlo en cada módulo.
// ============================================================

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Disponible en toda la aplicación automáticamente
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // Exportado para que otros módulos lo inyecten
})
export class PrismaModule {}
