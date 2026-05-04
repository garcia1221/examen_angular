// ============================================================
// ReservasService — Lógica de negocio del módulo de reservas
// Implementa:
//   - Creación con anti-overbooking y lista de espera
//   - Idempotencia por X-Idempotency-Key
//   - Confirmación con bloqueo pesimista (FOR UPDATE)
//   - Strategy Pattern para políticas de cobro
//   - Emisión de eventos Observer al confirmar
//   - Auditoría de todos los cambios de estado
// ============================================================

import {
  Injectable,
  Logger,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EstadoReserva, PoliticaCobro, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { ReservaConfirmadaEvent } from './events/reserva-confirmada.event';
import { SinGarantiaStrategy } from './strategies/sin-garantia.strategy';
import { GarantiaTarjetaStrategy } from './strategies/garantia-tarjeta.strategy';
import { CobroStrategy } from './strategies/cobro-strategy.interface';

@Injectable()
export class ReservasService {
  private readonly logger = new Logger(ReservasService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly sinGarantia: SinGarantiaStrategy,
    private readonly garantiaTarjeta: GarantiaTarjetaStrategy,
  ) {}

  // -------------------------------------------------------
  // obtenerEstrategiaCobro — Selecciona la strategy según la
  // política configurada en la sucursal (patrón Strategy)
  // -------------------------------------------------------
  private obtenerEstrategiaCobro(politica: PoliticaCobro): CobroStrategy {
    const estrategias: Record<PoliticaCobro, CobroStrategy> = {
      [PoliticaCobro.SIN_GARANTIA]: this.sinGarantia,
      [PoliticaCobro.GARANTIA_TARJETA]: this.garantiaTarjeta,
    };
    return estrategias[politica];
  }

  // -------------------------------------------------------
  // calcularSillasOcupadas — Suma las sillas de reservas
  // CONFIRMADAS y PENDIENTE_CONFIRMACION en una franja.
  // Se usa para verificar si hay capacidad disponible.
  // -------------------------------------------------------
  private async calcularSillasOcupadas(
    franjaId: string,
    tenantId: string,
  ): Promise<number> {
    const resultado = await this.prisma.reserva.aggregate({
      where: {
        franjaId,
        tenantId,
        // Solo cuentan las reservas activas (no canceladas ni no-show)
        estado: {
          in: [EstadoReserva.CONFIRMADA, EstadoReserva.PENDIENTE_CONFIRMACION, EstadoReserva.CREADA],
        },
      },
      _sum: { numSillas: true },
    });
    return resultado._sum.numSillas ?? 0;
  }

  // -------------------------------------------------------
  // crear — Crea una reserva o la agrega a la lista de espera
  // Flujo:
  //   1. Verificar idempotencia (X-Idempotency-Key)
  //   2. Obtener franja y capacidad
  //   3. Calcular sillas ocupadas
  //   4. Si hay capacidad → crear reserva en estado CREADA
  //   5. Si no hay capacidad → agregar a lista de espera
  // -------------------------------------------------------
  async crear(
    dto: CreateReservaDto,
    tenantId: string,
    sucursalId: string,
    usuarioId: string,
    ip: string,
    idempotencyKey?: string,
  ) {
    // PASO 1: Verificar idempotencia
    // Si ya existe una reserva con esta clave, retornar la existente
    if (idempotencyKey) {
      const reservaExistente = await this.prisma.reserva.findUnique({
        where: { idempotencyKey },
      });
      if (reservaExistente) {
        this.logger.log(
          `Idempotencia: reserva ${reservaExistente.id} ya existe para key ${idempotencyKey}`,
        );
        return {
          tipo: 'EXISTENTE',
          data: reservaExistente,
          mensaje: 'Reserva ya existe (idempotencia)',
        };
      }
    }

    // PASO 2: Verificar que la franja existe y pertenece a la sucursal del tenant
    const franja = await this.prisma.franjaHoraria.findFirst({
      where: {
        id: dto.franjaId,
        sucursalId,
        sucursal: { tenantId },
      },
      include: {
        sucursal: { select: { politicaCobro: true } },
      },
    });

    if (!franja) {
      throw new NotFoundException(
        `Franja horaria ${dto.franjaId} no encontrada en esta sucursal`,
      );
    }

    // PASO 3: Calcular sillas ocupadas actualmente en la franja
    const sillasOcupadas = await this.calcularSillasOcupadas(dto.franjaId, tenantId);
    const sillasDisponibles = franja.capacidad - sillasOcupadas;

    this.logger.log(
      `Franja ${dto.franjaId}: capacidad=${franja.capacidad}, ocupadas=${sillasOcupadas}, disponibles=${sillasDisponibles}, solicitadas=${dto.numSillas}`,
    );

    // PASO 4: Si hay capacidad suficiente → crear la reserva
    if (sillasDisponibles >= dto.numSillas) {
      const reserva = await this.prisma.reserva.create({
        data: {
          tenantId,
          sucursalId,
          franjaId: dto.franjaId,
          idempotencyKey: idempotencyKey ?? null,
          numSillas: dto.numSillas,
          estado: EstadoReserva.CREADA,
          clienteNombre: dto.clienteNombre,
          clienteEmail: dto.clienteEmail,
          clienteTelefono: dto.clienteTelefono,
          creadoPor: usuarioId,
          ipOrigen: ip,
        },
      });

      // Registrar en auditoría la creación de la reserva
      await this.prisma.auditoria.create({
        data: {
          tenantId,
          entidad: 'reservas',
          entidadId: reserva.id,
          accion: 'CREAR',
          usuario: usuarioId,
          ip,
          diff: { despues: { estado: 'CREADA', numSillas: dto.numSillas } },
        },
      });

      this.logger.log(`Reserva creada: ${reserva.id}`);
      return {
        tipo: 'RESERVA',
        data: reserva,
        mensaje: 'Reserva creada exitosamente',
      };
    }

    // PASO 5: Franja llena → agregar a lista de espera
    // Obtener la posición siguiente en la lista para esta franja
    const ultimaPosicion = await this.prisma.listaEspera.aggregate({
      where: { franjaId: dto.franjaId, tenantId },
      _max: { posicion: true },
    });
    const nuevaPosicion = (ultimaPosicion._max.posicion ?? 0) + 1;

    const entrada = await this.prisma.listaEspera.create({
      data: {
        tenantId,
        sucursalId,
        franjaId: dto.franjaId,
        posicion: nuevaPosicion,
        numSillas: dto.numSillas,
        clienteNombre: dto.clienteNombre,
        clienteEmail: dto.clienteEmail,
        clienteTelefono: dto.clienteTelefono,
      },
    });

    this.logger.log(
      `Sin capacidad: cliente agregado a lista de espera. Posición: ${nuevaPosicion}`,
    );

    return {
      tipo: 'LISTA_ESPERA',
      data: entrada,
      mensaje: `La franja está llena. Agregado a lista de espera en posición ${nuevaPosicion}`,
    };
  }

  // -------------------------------------------------------
  // confirmar — Mueve una reserva al estado CONFIRMADA
  // Usa bloqueo pesimista (SELECT FOR UPDATE) para evitar
  // condiciones de carrera en escenarios de alta concurrencia.
  // Justificación del bloqueo pesimista: garantiza consistencia
  // fuerte sin riesgo de race conditions. El optimista requeriría
  // reintentos manuales y lógica más compleja.
  // -------------------------------------------------------
  async confirmar(
    reservaId: string,
    tenantId: string,
    usuarioId: string,
    ip: string,
  ) {
    // Ejecutar dentro de una transacción Prisma para atomicidad
    return this.prisma.$transaction(async (tx) => {
      // Bloqueo pesimista: adquiere lock a nivel de fila en PostgreSQL
      // Previene que dos confirmaciones concurrentes confirmen la misma reserva
      const reservas = await tx.$queryRaw<any[]>(
        Prisma.sql`
          SELECT * FROM reservas
          WHERE id = ${reservaId} AND "tenantId" = ${tenantId}
          FOR UPDATE
        `,
      );

      if (!reservas.length) {
        throw new NotFoundException(
          `Reserva ${reservaId} no encontrada en este tenant`,
        );
      }

      const reserva = reservas[0];

      // Validar que la reserva esté en un estado que permita confirmación
      const estadosConfirmables = [
        EstadoReserva.CREADA,
        EstadoReserva.PENDIENTE_CONFIRMACION,
      ];
      if (!estadosConfirmables.includes(reserva.estado)) {
        throw new BadRequestException(
          `La reserva en estado "${reserva.estado}" no puede ser confirmada`,
        );
      }

      // Obtener la sucursal para conocer la política de cobro
      const sucursal = await tx.sucursal.findUnique({
        where: { id: reserva.sucursalId },
        select: { politicaCobro: true },
      });

      // Aplicar la estrategia de cobro correspondiente a la sucursal
      const estrategia = this.obtenerEstrategiaCobro(sucursal!.politicaCobro);
      this.logger.log(
        `Aplicando estrategia de cobro: ${estrategia.nombre} para reserva ${reservaId}`,
      );
      await estrategia.procesarCobro(reservaId, reserva.numSillas);

      // Actualizar el estado de la reserva a CONFIRMADA
      const estadoAnterior = reserva.estado;
      const reservaActualizada = await tx.reserva.update({
        where: { id: reservaId },
        data: { estado: EstadoReserva.CONFIRMADA },
      });

      this.logger.log(`Reserva ${reservaId} confirmada exitosamente`);

      // Emitir evento Observer FUERA de la transacción (la transacción ya cerró)
      // El listener de auditoría lo captura de forma asíncrona
      setImmediate(() => {
        this.eventEmitter.emit(
          'reserva.confirmada',
          new ReservaConfirmadaEvent(
            reservaId,
            tenantId,
            usuarioId,
            ip,
            estadoAnterior,
          ),
        );
      });

      return {
        data: reservaActualizada,
        mensaje: 'Reserva confirmada exitosamente',
      };
    });
  }

  // -------------------------------------------------------
  // listar — Obtiene todas las reservas del tenant
  // El filtrado por tenantId garantiza aislamiento multitenant.
  // Opcionalmente filtra por sucursal o estado.
  // -------------------------------------------------------
  async listar(
    tenantId: string,
    sucursalId?: string,
    estado?: EstadoReserva,
  ) {
    return this.prisma.reserva.findMany({
      where: {
        tenantId,
        // Solo filtra por sucursal si se provee (ADMIN ve todas)
        ...(sucursalId && { sucursalId }),
        ...(estado && { estado }),
      },
      include: {
        franja: {
          select: { horaInicio: true, horaFin: true, diaSemana: true },
        },
        sucursal: { select: { nombre: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // -------------------------------------------------------
  // obtenerUna — Obtiene una reserva por ID
  // Verifica que pertenece al tenant (seguridad multitenant)
  // -------------------------------------------------------
  async obtenerUna(reservaId: string, tenantId: string) {
    const reserva = await this.prisma.reserva.findFirst({
      where: { id: reservaId, tenantId },
      include: {
        franja: true,
        sucursal: { select: { nombre: true, politicaCobro: true } },
      },
    });

    if (!reserva) {
      throw new NotFoundException(`Reserva ${reservaId} no encontrada`);
    }

    return reserva;
  }

  // -------------------------------------------------------
  // verificarDisponibilidad — Consulta si hay sillas libres
  // Usado por el frontend para validación asíncrona en el form
  // -------------------------------------------------------
  async verificarDisponibilidad(
    franjaId: string,
    numSillas: number,
    tenantId: string,
  ) {
    const franja = await this.prisma.franjaHoraria.findFirst({
      where: {
        id: franjaId,
        sucursal: { tenantId },
      },
    });

    if (!franja) {
      throw new NotFoundException(`Franja ${franjaId} no encontrada`);
    }

    const sillasOcupadas = await this.calcularSillasOcupadas(franjaId, tenantId);
    const sillasLibres = franja.capacidad - sillasOcupadas;

    return {
      disponible: sillasLibres >= numSillas,
      sillasLibres,
    };
  }
}
