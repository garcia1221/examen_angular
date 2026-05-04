import { CobroStrategy } from './cobro-strategy.interface';
export declare class GarantiaTarjetaStrategy implements CobroStrategy {
    readonly nombre = "GARANTIA_TARJETA";
    private readonly logger;
    procesarCobro(reservaId: string, numSillas: number): Promise<boolean>;
}
