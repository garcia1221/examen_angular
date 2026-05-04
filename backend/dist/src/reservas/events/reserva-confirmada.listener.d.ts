import { ReservaConfirmadaEvent } from './reserva-confirmada.event';
import { PrismaService } from '../../common/prisma/prisma.service';
export declare class ReservaConfirmadaListener {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    manejarReservaConfirmada(evento: ReservaConfirmadaEvent): Promise<void>;
}
