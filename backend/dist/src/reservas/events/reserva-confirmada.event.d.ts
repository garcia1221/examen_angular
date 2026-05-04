export declare class ReservaConfirmadaEvent {
    readonly reservaId: string;
    readonly tenantId: string;
    readonly confirmadoPor: string;
    readonly ipOrigen: string;
    readonly estadoAnterior: string;
    readonly timestamp: Date;
    constructor(reservaId: string, tenantId: string, confirmadoPor: string, ipOrigen: string, estadoAnterior: string, timestamp?: Date);
}
