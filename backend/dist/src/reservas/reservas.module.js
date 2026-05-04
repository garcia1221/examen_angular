"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservasModule = void 0;
const common_1 = require("@nestjs/common");
const reservas_controller_1 = require("./reservas.controller");
const reservas_service_1 = require("./reservas.service");
const sin_garantia_strategy_1 = require("./strategies/sin-garantia.strategy");
const garantia_tarjeta_strategy_1 = require("./strategies/garantia-tarjeta.strategy");
const reserva_confirmada_listener_1 = require("./events/reserva-confirmada.listener");
const tenant_guard_1 = require("../common/guards/tenant.guard");
let ReservasModule = class ReservasModule {
};
exports.ReservasModule = ReservasModule;
exports.ReservasModule = ReservasModule = __decorate([
    (0, common_1.Module)({
        controllers: [reservas_controller_1.ReservasController],
        providers: [
            reservas_service_1.ReservasService,
            sin_garantia_strategy_1.SinGarantiaStrategy,
            garantia_tarjeta_strategy_1.GarantiaTarjetaStrategy,
            reserva_confirmada_listener_1.ReservaConfirmadaListener,
            tenant_guard_1.TenantGuard,
        ],
        exports: [reservas_service_1.ReservasService],
    })
], ReservasModule);
//# sourceMappingURL=reservas.module.js.map