import { PrismaService } from '../common/prisma/prisma.service';
export declare class ListaEsperaService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    obtenerLista(franjaId: string, tenantId: string, sucursalId?: string): Promise<{
        franja: {
            id: string;
            horaInicio: string;
            horaFin: string;
            capacidad: number;
        };
        totalEnEspera: number;
        lista: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            sucursalId: string;
            franjaId: string;
            numSillas: number;
            clienteNombre: string;
            clienteEmail: string;
            clienteTelefono: string | null;
            estado: import("@prisma/client").$Enums.EstadoEspera;
            posicion: number;
            notificadoAt: Date | null;
            expiraAt: Date | null;
        }[];
    }>;
    promoverPrimero(franjaId: string, tenantId: string): Promise<void>;
    expirarNotificaciones(): Promise<number>;
}
