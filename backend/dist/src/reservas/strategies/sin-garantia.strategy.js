"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SinGarantiaStrategy_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SinGarantiaStrategy = void 0;
const common_1 = require("@nestjs/common");
let SinGarantiaStrategy = SinGarantiaStrategy_1 = class SinGarantiaStrategy {
    nombre = 'SIN_GARANTIA';
    logger = new common_1.Logger(SinGarantiaStrategy_1.name);
    async procesarCobro(reservaId, numSillas) {
        this.logger.log(`Reserva ${reservaId}: política SIN_GARANTIA aplicada (${numSillas} sillas). Sin cobro requerido.`);
        return true;
    }
};
exports.SinGarantiaStrategy = SinGarantiaStrategy;
exports.SinGarantiaStrategy = SinGarantiaStrategy = SinGarantiaStrategy_1 = __decorate([
    (0, common_1.Injectable)()
], SinGarantiaStrategy);
//# sourceMappingURL=sin-garantia.strategy.js.map