import { EventEmitter2 } from '@nestjs/event-emitter';
import { EstadoReserva } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { SinGarantiaStrategy } from './strategies/sin-garantia.strategy';
import { GarantiaTarjetaStrategy } from './strategies/garantia-tarjeta.strategy';
export declare class ReservasService {
    private readonly prisma;
    private readonly eventEmitter;
    private readonly sinGarantia;
    private readonly garantiaTarjeta;
    private readonly logger;
    constructor(prisma: PrismaService, eventEmitter: EventEmitter2, sinGarantia: SinGarantiaStrategy, garantiaTarjeta: GarantiaTarjetaStrategy);
    private obtenerEstrategiaCobro;
    private calcularSillasOcupadas;
    crear(dto: CreateReservaDto, tenantId: string, sucursalId: string, usuarioId: string, ip: string, idempotencyKey?: string): Promise<{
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
    confirmar(reservaId: string, tenantId: string, usuarioId: string, ip: string): Promise<{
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
    listar(tenantId: string, sucursalId?: string, estado?: EstadoReserva): Promise<({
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
    obtenerUna(reservaId: string, tenantId: string): Promise<{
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
    verificarDisponibilidad(franjaId: string, numSillas: number, tenantId: string): Promise<{
        disponible: boolean;
        sillasLibres: number;
    }>;
}
