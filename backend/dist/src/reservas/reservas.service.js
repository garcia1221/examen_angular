"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ReservasService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservasService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../common/prisma/prisma.service");
const reserva_confirmada_event_1 = require("./events/reserva-confirmada.event");
const sin_garantia_strategy_1 = require("./strategies/sin-garantia.strategy");
const garantia_tarjeta_strategy_1 = require("./strategies/garantia-tarjeta.strategy");
let ReservasService = ReservasService_1 = class ReservasService {
    prisma;
    eventEmitter;
    sinGarantia;
    garantiaTarjeta;
    logger = new common_1.Logger(ReservasService_1.name);
    constructor(prisma, eventEmitter, sinGarantia, garantiaTarjeta) {
        this.prisma = prisma;
        this.eventEmitter = eventEmitter;
        this.sinGarantia = sinGarantia;
        this.garantiaTarjeta = garantiaTarjeta;
    }
    obtenerEstrategiaCobro(politica) {
        const estrategias = {
            [client_1.PoliticaCobro.SIN_GARANTIA]: this.sinGarantia,
            [client_1.PoliticaCobro.GARANTIA_TARJETA]: this.garantiaTarjeta,
        };
        return estrategias[politica];
    }
    async calcularSillasOcupadas(franjaId, tenantId) {
        const resultado = await this.prisma.reserva.aggregate({
            where: {
                franjaId,
                tenantId,
                estado: {
                    in: [client_1.EstadoReserva.CONFIRMADA, client_1.EstadoReserva.PENDIENTE_CONFIRMACION, client_1.EstadoReserva.CREADA],
                },
            },
            _sum: { numSillas: true },
        });
        return resultado._sum.numSillas ?? 0;
    }
    async crear(dto, tenantId, sucursalId, usuarioId, ip, idempotencyKey) {
        if (idempotencyKey) {
            const reservaExistente = await this.prisma.reserva.findUnique({
                where: { idempotencyKey },
            });
            if (reservaExistente) {
                this.logger.log(`Idempotencia: reserva ${reservaExistente.id} ya existe para key ${idempotencyKey}`);
                return {
                    tipo: 'EXISTENTE',
                    data: reservaExistente,
                    mensaje: 'Reserva ya existe (idempotencia)',
                };
            }
        }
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
            throw new common_1.NotFoundException(`Franja horaria ${dto.franjaId} no encontrada en esta sucursal`);
        }
        const sillasOcupadas = await this.calcularSillasOcupadas(dto.franjaId, tenantId);
        const sillasDisponibles = franja.capacidad - sillasOcupadas;
        this.logger.log(`Franja ${dto.franjaId}: capacidad=${franja.capacidad}, ocupadas=${sillasOcupadas}, disponibles=${sillasDisponibles}, solicitadas=${dto.numSillas}`);
        if (sillasDisponibles >= dto.numSillas) {
            const reserva = await this.prisma.reserva.create({
                data: {
                    tenantId,
                    sucursalId,
                    franjaId: dto.franjaId,
                    idempotencyKey: idempotencyKey ?? null,
                    numSillas: dto.numSillas,
                    estado: client_1.EstadoReserva.CREADA,
                    clienteNombre: dto.clienteNombre,
                    clienteEmail: dto.clienteEmail,
                    clienteTelefono: dto.clienteTelefono,
                    creadoPor: usuarioId,
                    ipOrigen: ip,
                },
            });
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
        this.logger.log(`Sin capacidad: cliente agregado a lista de espera. Posición: ${nuevaPosicion}`);
        return {
            tipo: 'LISTA_ESPERA',
            data: entrada,
            mensaje: `La franja está llena. Agregado a lista de espera en posición ${nuevaPosicion}`,
        };
    }
    async confirmar(reservaId, tenantId, usuarioId, ip) {
        return this.prisma.$transaction(async (tx) => {
            const reservas = await tx.$queryRaw(client_1.Prisma.sql `
          SELECT * FROM reservas
          WHERE id = ${reservaId} AND "tenantId" = ${tenantId}
          FOR UPDATE
        `);
            if (!reservas.length) {
                throw new common_1.NotFoundException(`Reserva ${reservaId} no encontrada en este tenant`);
            }
            const reserva = reservas[0];
            const estadosConfirmables = [
                client_1.EstadoReserva.CREADA,
                client_1.EstadoReserva.PENDIENTE_CONFIRMACION,
            ];
            if (!estadosConfirmables.includes(reserva.estado)) {
                throw new common_1.BadRequestException(`La reserva en estado "${reserva.estado}" no puede ser confirmada`);
            }
            const sucursal = await tx.sucursal.findUnique({
                where: { id: reserva.sucursalId },
                select: { politicaCobro: true },
            });
            const estrategia = this.obtenerEstrategiaCobro(sucursal.politicaCobro);
            this.logger.log(`Aplicando estrategia de cobro: ${estrategia.nombre} para reserva ${reservaId}`);
            await estrategia.procesarCobro(reservaId, reserva.numSillas);
            const estadoAnterior = reserva.estado;
            const reservaActualizada = await tx.reserva.update({
                where: { id: reservaId },
                data: { estado: client_1.EstadoReserva.CONFIRMADA },
            });
            this.logger.log(`Reserva ${reservaId} confirmada exitosamente`);
            setImmediate(() => {
                this.eventEmitter.emit('reserva.confirmada', new reserva_confirmada_event_1.ReservaConfirmadaEvent(reservaId, tenantId, usuarioId, ip, estadoAnterior));
            });
            return {
                data: reservaActualizada,
                mensaje: 'Reserva confirmada exitosamente',
            };
        });
    }
    async listar(tenantId, sucursalId, estado) {
        return this.prisma.reserva.findMany({
            where: {
                tenantId,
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
    async obtenerUna(reservaId, tenantId) {
        const reserva = await this.prisma.reserva.findFirst({
            where: { id: reservaId, tenantId },
            include: {
                franja: true,
                sucursal: { select: { nombre: true, politicaCobro: true } },
            },
        });
        if (!reserva) {
            throw new common_1.NotFoundException(`Reserva ${reservaId} no encontrada`);
        }
        return reserva;
    }
    async verificarDisponibilidad(franjaId, numSillas, tenantId) {
        const franja = await this.prisma.franjaHoraria.findFirst({
            where: {
                id: franjaId,
                sucursal: { tenantId },
            },
        });
        if (!franja) {
            throw new common_1.NotFoundException(`Franja ${franjaId} no encontrada`);
        }
        const sillasOcupadas = await this.calcularSillasOcupadas(franjaId, tenantId);
        const sillasLibres = franja.capacidad - sillasOcupadas;
        return {
            disponible: sillasLibres >= numSillas,
            sillasLibres,
        };
    }
};
exports.ReservasService = ReservasService;
exports.ReservasService = ReservasService = ReservasService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2,
        sin_garantia_strategy_1.SinGarantiaStrategy,
        garantia_tarjeta_strategy_1.GarantiaTarjetaStrategy])
], ReservasService);
//# sourceMappingURL=reservas.service.js.map