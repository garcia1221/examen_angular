import { CobroStrategy } from './cobro-strategy.interface';
export declare class SinGarantiaStrategy implements CobroStrategy {
    readonly nombre = "SIN_GARANTIA";
    private readonly logger;
    procesarCobro(reservaId: string, numSillas: number): Promise<boolean>;
}
