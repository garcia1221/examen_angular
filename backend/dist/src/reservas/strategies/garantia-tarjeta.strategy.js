"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GarantiaTarjetaStrategy_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GarantiaTarjetaStrategy = void 0;
const common_1 = require("@nestjs/common");
let GarantiaTarjetaStrategy = GarantiaTarjetaStrategy_1 = class GarantiaTarjetaStrategy {
    nombre = 'GARANTIA_TARJETA';
    logger = new common_1.Logger(GarantiaTarjetaStrategy_1.name);
    async procesarCobro(reservaId, numSillas) {
        this.logger.log(`Reserva ${reservaId}: iniciando preautorización de tarjeta (${numSillas} sillas)...`);
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 200 + 100));
        const gatewayFallo = Math.random() < 0.05;
        if (gatewayFallo) {
            this.logger.warn(`Reserva ${reservaId}: gateway de pagos no disponible (simulado)`);
            throw new common_1.BadGatewayException('El procesador de pagos no está disponible en este momento. Intente nuevamente.');
        }
        const autorizacionId = `AUTH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        this.logger.log(`Reserva ${reservaId}: preautorización aprobada. ID: ${autorizacionId}`);
        return true;
    }
};
exports.GarantiaTarjetaStrategy = GarantiaTarjetaStrategy;
exports.GarantiaTarjetaStrategy = GarantiaTarjetaStrategy = GarantiaTarjetaStrategy_1 = __decorate([
    (0, common_1.Injectable)()
], GarantiaTarjetaStrategy);
//# sourceMappingURL=garantia-tarjeta.strategy.js.map