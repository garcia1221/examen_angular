"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservaConfirmadaEvent = void 0;
class ReservaConfirmadaEvent {
    reservaId;
    tenantId;
    confirmadoPor;
    ipOrigen;
    estadoAnterior;
    timestamp;
    constructor(reservaId, tenantId, confirmadoPor, ipOrigen, estadoAnterior, timestamp = new Date()) {
        this.reservaId = reservaId;
        this.tenantId = tenantId;
        this.confirmadoPor = confirmadoPor;
        this.ipOrigen = ipOrigen;
        this.estadoAnterior = estadoAnterior;
        this.timestamp = timestamp;
    }
}
exports.ReservaConfirmadaEvent = ReservaConfirmadaEvent;
//# sourceMappingURL=reserva-confirmada.event.js.map