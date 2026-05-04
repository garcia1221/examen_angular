import { ListaEsperaService } from './lista-espera.service';
export declare class ListaEsperaController {
    private readonly listaEsperaService;
    constructor(listaEsperaService: ListaEsperaService);
    obtenerLista(req: any, franjaId: string, sucursalId?: string): Promise<{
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
}
