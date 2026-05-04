// ============================================================
// ReservasController — Endpoints del módulo de reservas
// Todos los endpoints requieren JWT válido (JwtAuthGuard)
// y el TenantGuard extrae el tenantId automáticamente del token.
//
// POST  /reservas          → Crear reserva o entrar a lista de espera
// PATCH /reservas/:id/confirmar → Confirmar reserva (con lock pesimista)
// GET   /reservas          → Listar reservas del tenant
// GET   /reservas/:id      → Obtener una reserva por ID
// ============================================================

import {
  Controller,
  Post,
  Patch,
  Get,
  Body,
  Param,
  Request,
  UseGuards,
  Headers,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { EstadoReserva } from '@prisma/client';

// Aplicar ambos guards a todos los endpoints del controlador
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  // -------------------------------------------------------
  // POST /reservas
  // Crea una nueva reserva si hay capacidad, o agrega al cliente
  // a la lista de espera si la franja está llena.
  // El header X-Idempotency-Key garantiza que peticiones duplicadas
  // no creen registros duplicados.
  // -------------------------------------------------------
  @Post()
  async crear(
    @Body() dto: CreateReservaDto,
    @Request() req: any,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    return this.reservasService.crear(
      dto,
      req.tenantId,        // Inyectado por TenantGuard desde el JWT
      req.sucursalId,      // Sucursal del usuario autenticado
      req.user.id,         // ID del usuario que crea la reserva
      req.ip,              // IP de origen para auditoría
      idempotencyKey,      // Clave de idempotencia del header HTTP
    );
  }

  // -------------------------------------------------------
  // PATCH /reservas/:id/confirmar
  // Confirma una reserva en estado CREADA o PENDIENTE_CONFIRMACION.
  // Internamente usa bloqueo pesimista (FOR UPDATE) dentro de
  // una transacción para evitar overbooking concurrente.
  // Devuelve 401/403 si el tenant no coincide.
  // -------------------------------------------------------
  @Patch(':id/confirmar')
  async confirmar(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    return this.reservasService.confirmar(
      id,
      req.tenantId,
      req.user.id,
      req.ip,
    );
  }

  // -------------------------------------------------------
  // GET /reservas/disponibilidad
  // Verifica la disponibilidad de sillas en una franja horaria.
  // Usado por el validador asíncrono del frontend.
  // -------------------------------------------------------
  @Get('disponibilidad')
  async verificarDisponibilidad(
    @Request() req: any,
    @Query('franjaId') franjaId: string,
    @Query('numSillas', ParseIntPipe) numSillas: number,
  ) {
    return this.reservasService.verificarDisponibilidad(
      franjaId,
      numSillas,
      req.tenantId,
    );
  }

  // -------------------------------------------------------
  // GET /reservas
  // Lista todas las reservas del tenant autenticado.
  // Acepta filtros opcionales: ?sucursalId=xxx&estado=CONFIRMADA
  // Un ADMIN ve todas las sucursales; un HOST solo ve la suya.
  // -------------------------------------------------------
  @Get()
  async listar(
    @Request() req: any,
    @Query('sucursalId') sucursalId?: string,
    @Query('estado') estado?: EstadoReserva,
  ) {
    // Los HOST solo ven su sucursal; ADMIN/GERENTE pueden filtrar
    const filtroSucursal =
      req.rol === 'HOST' ? req.sucursalId : sucursalId;

    return this.reservasService.listar(req.tenantId, filtroSucursal, estado);
  }

  // -------------------------------------------------------
  // GET /reservas/:id
  // Obtiene el detalle de una reserva.
  // Verifica que pertenece al tenant del usuario autenticado.
  // -------------------------------------------------------
  @Get(':id')
  async obtenerUna(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    return this.reservasService.obtenerUna(id, req.tenantId);
  }
}
