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
var ListaEsperaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListaEsperaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../common/prisma/prisma.service");
let ListaEsperaService = ListaEsperaService_1 = class ListaEsperaService {
    prisma;
    logger = new common_1.Logger(ListaEsperaService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async obtenerLista(franjaId, tenantId, sucursalId) {
        const franja = await this.prisma.franjaHoraria.findFirst({
            where: {
                id: franjaId,
                sucursal: { tenantId },
                ...(sucursalId && { sucursalId }),
            },
            select: { id: true, horaInicio: true, horaFin: true, capacidad: true },
        });
        if (!franja) {
            throw new common_1.NotFoundException(`Franja ${franjaId} no encontrada para este tenant`);
        }
        const lista = await this.prisma.listaEspera.findMany({
            where: {
                franjaId,
                tenantId,
                estado: { in: [client_1.EstadoEspera.ESPERANDO, client_1.EstadoEspera.NOTIFICADO] },
            },
            orderBy: { posicion: 'asc' },
        });
        return {
            franja,
            totalEnEspera: lista.length,
            lista,
        };
    }
    async promoverPrimero(franjaId, tenantId) {
        const primero = await this.prisma.listaEspera.findFirst({
            where: {
                franjaId,
                tenantId,
                estado: client_1.EstadoEspera.ESPERANDO,
            },
            orderBy: { posicion: 'asc' },
        });
        if (!primero) {
            this.logger.log(`Lista de espera vacía para franja ${franjaId}`);
            return;
        }
        const ahora = new Date();
        const expiraAt = new Date(ahora.getTime() + 5 * 60 * 1000);
        await this.prisma.listaEspera.update({
            where: { id: primero.id },
            data: {
                estado: client_1.EstadoEspera.NOTIFICADO,
                notificadoAt: ahora,
                expiraAt,
            },
        });
        this.logger.log(`Cliente ${primero.clienteNombre} (posición ${primero.posicion}) notificado. ` +
            `Tiene hasta ${expiraAt.toISOString()} para confirmar.`);
    }
    async expirarNotificaciones() {
        const ahora = new Date();
        const resultado = await this.prisma.listaEspera.updateMany({
            where: {
                estado: client_1.EstadoEspera.NOTIFICADO,
                expiraAt: { lt: ahora },
            },
            data: { estado: client_1.EstadoEspera.EXPIRADO },
        });
        if (resultado.count > 0) {
            this.logger.warn(`${resultado.count} notificaciones de lista de espera expiraron`);
        }
        return resultado.count;
    }
};
exports.ListaEsperaService = ListaEsperaService;
exports.ListaEsperaService = ListaEsperaService = ListaEsperaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ListaEsperaService);
//# sourceMappingURL=lista-espera.service.js.map