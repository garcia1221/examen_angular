// ============================================================
// ListaEsperaService — Lógica de negocio de la lista de espera
// Responsabilidades:
//   - Consultar la lista de espera de una franja
//   - Promover al primero en espera cuando se libera capacidad
//   - Manejar el timeout de 5 minutos para confirmar
// ============================================================

import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { EstadoEspera } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ListaEsperaService {
  private readonly logger = new Logger(ListaEsperaService.name);

  constructor(private readonly prisma: PrismaService) {}

  // -------------------------------------------------------
  // obtenerLista — Retorna la lista de espera de una franja
  // Filtra por tenantId (seguridad multitenant) y ordena
  // por posición ascendente para mostrar quién va primero.
  // -------------------------------------------------------
  async obtenerLista(
    franjaId: string,
    tenantId: string,
    sucursalId?: string,
  ) {
    // Verificar que la franja pertenece al tenant
    const franja = await this.prisma.franjaHoraria.findFirst({
      where: {
        id: franjaId,
        sucursal: { tenantId },
        // Si se provee sucursalId, verificar que también coincide
        ...(sucursalId && { sucursalId }),
      },
      select: { id: true, horaInicio: true, horaFin: true, capacidad: true },
    });

    if (!franja) {
      throw new NotFoundException(
        `Franja ${franjaId} no encontrada para este tenant`,
      );
    }

    // Obtener la lista de espera activa (solo los que están ESPERANDO o NOTIFICADO)
    const lista = await this.prisma.listaEspera.findMany({
      where: {
        franjaId,
        tenantId,
        estado: { in: [EstadoEspera.ESPERANDO, EstadoEspera.NOTIFICADO] },
      },
      orderBy: { posicion: 'asc' }, // El primero de la lista es el índice más bajo
    });

    return {
      franja,
      totalEnEspera: lista.length,
      lista,
    };
  }

  // -------------------------------------------------------
  // promoverPrimero — Mueve al primer cliente en espera
  // al estado NOTIFICADO y le da 5 minutos para confirmar.
  // Se llama cuando se cancela o libera una reserva confirmada.
  // -------------------------------------------------------
  async promoverPrimero(
    franjaId: string,
    tenantId: string,
  ): Promise<void> {
    // Obtener el primero en espera para esta franja
    const primero = await this.prisma.listaEspera.findFirst({
      where: {
        franjaId,
        tenantId,
        estado: EstadoEspera.ESPERANDO,
      },
      orderBy: { posicion: 'asc' },
    });

    if (!primero) {
      this.logger.log(`Lista de espera vacía para franja ${franjaId}`);
      return;
    }

    // Calcular el tiempo de expiración: 5 minutos desde ahora
    const ahora = new Date();
    const expiraAt = new Date(ahora.getTime() + 5 * 60 * 1000);

    // Actualizar el estado a NOTIFICADO con la ventana de confirmación
    await this.prisma.listaEspera.update({
      where: { id: primero.id },
      data: {
        estado: EstadoEspera.NOTIFICADO,
        notificadoAt: ahora,
        expiraAt,
      },
    });

    this.logger.log(
      `Cliente ${primero.clienteNombre} (posición ${primero.posicion}) notificado. ` +
      `Tiene hasta ${expiraAt.toISOString()} para confirmar.`,
    );

    // TODO: En producción, aquí se enviaría un email/SMS/WhatsApp al cliente
  }

  // -------------------------------------------------------
  // expirarNotificaciones — Revisa las notificaciones vencidas
  // Se puede llamar periódicamente (cron job) para limpiar
  // las entradas que no confirmaron en el tiempo límite.
  // -------------------------------------------------------
  async expirarNotificaciones(): Promise<number> {
    const ahora = new Date();

    // Marcar como EXPIRADO todas las notificaciones vencidas
    const resultado = await this.prisma.listaEspera.updateMany({
      where: {
        estado: EstadoEspera.NOTIFICADO,
        expiraAt: { lt: ahora }, // expiró antes de ahora
      },
      data: { estado: EstadoEspera.EXPIRADO },
    });

    if (resultado.count > 0) {
      this.logger.warn(
        `${resultado.count} notificaciones de lista de espera expiraron`,
      );
    }

    return resultado.count;
  }
}
