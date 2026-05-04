// ============================================================
// ReservaConfirmadaEvent — Evento emitido al confirmar una reserva
// El módulo de EventEmitter lo dispara cuando una reserva pasa
// al estado CONFIRMADA. Los listeners lo escuchan para:
//   - Escribir en la tabla de auditoría
//   - (Extensible) Notificar al sistema de caja, inventario, cliente
// ============================================================

export class ReservaConfirmadaEvent {
  constructor(
    // ID único de la reserva confirmada
    public readonly reservaId: string,

    // Tenant al que pertenece (para el filtro multitenant en auditoría)
    public readonly tenantId: string,

    // ID del usuario que realizó la confirmación
    public readonly confirmadoPor: string,

    // IP de origen de la solicitud de confirmación
    public readonly ipOrigen: string,

    // Datos completos de la reserva antes del cambio (para el diff)
    public readonly estadoAnterior: string,

    // Timestamp del evento para trazabilidad
    public readonly timestamp: Date = new Date(),
  ) {}
}
