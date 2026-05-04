export interface CobroStrategy {
    readonly nombre: string;
    procesarCobro(reservaId: string, numSillas: number): Promise<boolean>;
}
