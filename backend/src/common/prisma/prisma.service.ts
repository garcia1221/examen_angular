// ============================================================
// PrismaService — Wrapper del cliente Prisma para NestJS
// Se registra como módulo global para evitar importarlo
// en cada módulo que necesite acceso a la base de datos.
// ============================================================

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL no está configurado. Crea un archivo .env o exporta la variable.');
    }

    super({
      adapter: new PrismaPg({ connectionString: databaseUrl }),
    });
  }

  // Conectar al iniciar el módulo
  async onModuleInit() {
    await this.$connect();
  }

  // Desconectar al destruir el módulo (evita conexiones huérfanas)
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
