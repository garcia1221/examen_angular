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
var ReservaConfirmadaListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservaConfirmadaListener = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const reserva_confirmada_event_1 = require("./reserva-confirmada.event");
const prisma_service_1 = require("../../common/prisma/prisma.service");
let ReservaConfirmadaListener = ReservaConfirmadaListener_1 = class ReservaConfirmadaListener {
    prisma;
    logger = new common_1.Logger(ReservaConfirmadaListener_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async manejarReservaConfirmada(evento) {
        this.logger.log(`Evento recibido: reserva.confirmada — Reserva ID: ${evento.reservaId}`);
        try {
            await this.prisma.auditoria.create({
                data: {
                    tenantId: evento.tenantId,
                    entidad: 'reservas',
                    entidadId: evento.reservaId,
                    accion: 'CONFIRMAR',
                    usuario: evento.confirmadoPor,
                    ip: evento.ipOrigen,
                    diff: {
                        antes: { estado: evento.estadoAnterior },
                        despues: { estado: 'CONFIRMADA' },
                        timestamp: evento.timestamp.toISOString(),
                    },
                },
            });
            this.logger.log(`Auditoría registrada para reserva ${evento.reservaId} (CONFIRMADA)`);
        }
        catch (error) {
            this.logger.error(`Error al registrar auditoría para reserva ${evento.reservaId}:`, error);
        }
    }
};
exports.ReservaConfirmadaListener = ReservaConfirmadaListener;
__decorate([
    (0, event_emitter_1.OnEvent)('reserva.confirmada'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reserva_confirmada_event_1.ReservaConfirmadaEvent]),
    __metadata("design:returntype", Promise)
], ReservaConfirmadaListener.prototype, "manejarReservaConfirmada", null);
exports.ReservaConfirmadaListener = ReservaConfirmadaListener = ReservaConfirmadaListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReservaConfirmadaListener);
//# sourceMappingURL=reserva-confirmada.listener.js.map