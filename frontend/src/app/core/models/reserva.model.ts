// ============================================================
// reserva.model.ts — Interfaces del dominio de reservas
// Tipado estricto para comunicación con el backend.
// Se usan en el servicio, componentes y state management.
// ============================================================

/** Estados posibles de una reserva (espejo del enum del backend) */
export type EstadoReserva =
  | 'CREADA'
  | 'PENDIENTE_CONFIRMACION'
  | 'CONFIRMADA'
  | 'CANCELADA'
  | 'NO_SHOW'
  | 'COMPLETADA';

/** Estados posibles en la lista de espera */
export type EstadoEspera =
  | 'ESPERANDO'
  | 'NOTIFICADO'
  | 'CONFIRMADO'
  | 'EXPIRADO'
  | 'CANCELADO';

/** Política de cobro de la sucursal */
export type PoliticaCobro = 'SIN_GARANTIA' | 'GARANTIA_TARJETA';

/** Franja horaria de una sucursal */
export interface FranjaHoraria {
  id: string;
  sucursalId: string;
  horaInicio: string;
  horaFin: string;
  diaSemana: number;
  capacidad: number;
}

/** Sucursal del tenant */
export interface Sucursal {
  id: string;
  nombre: string;
  direccion: string;
  politicaCobro: PoliticaCobro;
}

/** Reserva completa retornada por el backend */
export interface Reserva {
  id: string;
  tenantId: string;
  sucursalId: string;
  franjaId: string;
  numSillas: number;
  estado: EstadoReserva;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
  franja?: Pick<FranjaHoraria, 'horaInicio' | 'horaFin' | 'diaSemana'>;
  sucursal?: Pick<Sucursal, 'nombre'>;
}

/** Entrada en la lista de espera */
export interface EntradaEspera {
  id: string;
  posicion: number;
  estado: EstadoEspera;
  numSillas: number;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  notificadoAt?: string;
  expiraAt?: string;
  createdAt: string;
}

/** Respuesta del endpoint GET /lista-espera */
export interface ListaEsperaResponse {
  franja: FranjaHoraria;
  totalEnEspera: number;
  lista: EntradaEspera[];
}

/** DTO para crear una reserva */
export interface CreateReservaPayload {
  franjaId: string;
  numSillas: number;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
}

/** Respuesta genérica del endpoint POST /reservas */
export interface CrearReservaResponse {
  tipo: 'RESERVA' | 'LISTA_ESPERA' | 'EXISTENTE';
  data: Reserva | EntradaEspera;
  mensaje: string;
}

/** Datos del usuario autenticado (guardados en el servicio de auth) */
export interface UsuarioAutenticado {
  id: string;
  nombre: string;
  email: string;
  rol: 'ADMIN' | 'GERENTE' | 'HOST';
  tenantId: string;
  sucursalId: string | null;
  tenant: { id: string; nombre: string };
  sucursal: { id: string; nombre: string } | null;
}

/** Respuesta del endpoint POST /auth/login */
export interface LoginResponse {
  accessToken: string;
  usuario: UsuarioAutenticado;
}
