// ============================================================
// ListaEsperaController — Endpoints de la lista de espera
// GET /lista-espera?franjaId=xxx → Lista de espera de una franja
// Requiere JWT válido (JwtAuthGuard) y TenantGuard
// ============================================================

import {
  Controller,
  Get,
  Query,
  Request,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ListaEsperaService } from './lista-espera.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';

@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('lista-espera')
export class ListaEsperaController {
  constructor(private readonly listaEsperaService: ListaEsperaService) {}

  // -------------------------------------------------------
  // GET /lista-espera?franjaId=xxx&sucursalId=yyy
  // Retorna la lista de espera activa de una franja horaria.
  // El parámetro franjaId es obligatorio.
  // Este endpoint es el que el frontend consulta cada 10 segundos
  // (polling) para actualización en vivo.
  // -------------------------------------------------------
  @Get()
  async obtenerLista(
    @Request() req: any,
    @Query('franjaId') franjaId: string,
    @Query('sucursalId') sucursalId?: string,
  ) {
    // Validar que se provee el franjaId
    if (!franjaId) {
      throw new BadRequestException('El parámetro franjaId es requerido');
    }

    // El tenantId viene del JWT a través del TenantGuard
    return this.listaEsperaService.obtenerLista(
      franjaId,
      req.tenantId,
      sucursalId,
    );
  }
}
