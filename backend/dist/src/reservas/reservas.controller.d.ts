import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { EstadoReserva } from '@prisma/client';
export declare class ReservasController {
    private readonly reservasService;
    constructor(reservasService: ReservasService);
    crear(dto: CreateReservaDto, req: any, idempotencyKey?: string): Promise<{
        tipo: string;
        data: {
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
            idempotencyKey: string | null;
            estado: import("@prisma/client").$Enums.EstadoReserva;
            creadoPor: string | null;
            ipOrigen: string | null;
        };
        mensaje: string;
    } | {
        tipo: string;
        data: {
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
        };
        mensaje: string;
    }>;
    confirmar(id: string, req: any): Promise<{
        data: {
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
            idempotencyKey: string | null;
            estado: import("@prisma/client").$Enums.EstadoReserva;
            creadoPor: string | null;
            ipOrigen: string | null;
        };
        mensaje: string;
    }>;
    verificarDisponibilidad(req: any, franjaId: string, numSillas: number): Promise<{
        disponible: boolean;
        sillasLibres: number;
    }>;
    listar(req: any, sucursalId?: string, estado?: EstadoReserva): Promise<({
        sucursal: {
            nombre: string;
        };
        franja: {
            horaInicio: string;
            horaFin: string;
            diaSemana: number;
        };
    } & {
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
        idempotencyKey: string | null;
        estado: import("@prisma/client").$Enums.EstadoReserva;
        creadoPor: string | null;
        ipOrigen: string | null;
    })[]>;
    obtenerUna(id: string, req: any): Promise<{
        sucursal: {
            nombre: string;
            politicaCobro: import("@prisma/client").$Enums.PoliticaCobro;
        };
        franja: {
            id: string;
            sucursalId: string;
            horaInicio: string;
            horaFin: string;
            diaSemana: number;
            capacidad: number;
        };
    } & {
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
        idempotencyKey: string | null;
        estado: import("@prisma/client").$Enums.EstadoReserva;
        creadoPor: string | null;
        ipOrigen: string | null;
    }>;
}
