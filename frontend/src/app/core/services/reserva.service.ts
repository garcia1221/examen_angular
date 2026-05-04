// ============================================================
// reserva.service.ts — Servicio HTTP para el módulo de reservas
// Características:
//   - Retry exponencial en errores 5xx (máximo 3 intentos)
//   - Estado reactivo con Signals (loading, error, data)
//   - Sin Subjects expuestos como any
// ============================================================

import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MonoTypeOperatorFunction, Observable, retry, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateReservaPayload,
  CrearReservaResponse,
  Reserva,
  ListaEsperaResponse,
} from '../models/reserva.model';

@Injectable({
  providedIn: 'root',
})
export class ReservaService {
  // -------------------------------------------------------
  // Estado reactivo con Signals — sin Subjects expuestos
  // Cada signal es privado; los componentes usan computed()
  // -------------------------------------------------------

  /** Indica si hay una petición en curso */
  readonly cargando = signal<boolean>(false);

  /** Mensaje de error actual (null si no hay error) */
  readonly error = signal<string | null>(null);

  /** Lista de reservas obtenida del backend */
  readonly reservas = signal<Reserva[]>([]);

  constructor(private readonly http: HttpClient) {}

  // -------------------------------------------------------
  // operadorRetryExponencial — Retry con backoff exponencial
  // Solo reintenta en errores de servidor (5xx), NO en errores
  // de cliente (4xx) porque esos indican un problema del request.
  // Intentos: 1s → 2s → 4s (2^n segundos)
  // -------------------------------------------------------
  private retryExponencial<T>(): MonoTypeOperatorFunction<T> {
    return retry<T>({
      count: 3, // Máximo 3 reintentos
      delay: (error, intento) => {
        // Solo reintentar en errores de servidor (5xx)
        if (error.status >= 500) {
          const espera = Math.pow(2, intento) * 1000; // 2s, 4s, 8s
          console.warn(
            `Error ${error.status} — reintentando en ${espera / 1000}s (intento ${intento}/3)`,
          );
          return timer(espera);
        }
        // Para errores 4xx, propagar inmediatamente sin reintentar
        throw error;
      },
    });
  }

  // -------------------------------------------------------
  // crearReserva — POST /api/reservas
  // Acepta un idempotencyKey opcional para evitar duplicados
  // -------------------------------------------------------
  crearReserva(
    payload: CreateReservaPayload,
    idempotencyKey?: string,
  ): Observable<CrearReservaResponse> {
    const headers: Record<string, string> = {};
    if (idempotencyKey) {
      headers['X-Idempotency-Key'] = idempotencyKey;
    }

    return this.http
      .post<CrearReservaResponse>(`${environment.apiUrl}/reservas`, payload, { headers })
      .pipe(this.retryExponencial<CrearReservaResponse>());
  }

  // -------------------------------------------------------
  // listarReservas — GET /api/reservas
  // Carga la lista de reservas y actualiza el signal
  // -------------------------------------------------------
  listarReservas(sucursalId?: string, estado?: string): Observable<Reserva[]> {
    this.cargando.set(true);
    this.error.set(null);

    let params = '';
    if (sucursalId) params += `?sucursalId=${sucursalId}`;
    if (estado) params += `${params ? '&' : '?'}estado=${estado}`;

    return this.http
      .get<Reserva[]>(`${environment.apiUrl}/reservas${params}`)
      .pipe(this.retryExponencial<Reserva[]>());
  }

  // -------------------------------------------------------
  // obtenerListaEspera — GET /api/lista-espera?franjaId=xxx
  // Usado por el componente de lista de espera con polling
  // -------------------------------------------------------
  obtenerListaEspera(franjaId: string): Observable<ListaEsperaResponse> {
    return this.http
      .get<ListaEsperaResponse>(
        `${environment.apiUrl}/lista-espera?franjaId=${franjaId}`,
      )
      .pipe(this.retryExponencial<ListaEsperaResponse>());
  }

  // -------------------------------------------------------
  // confirmarReserva — PATCH /api/reservas/:id/confirmar
  // -------------------------------------------------------
  confirmarReserva(reservaId: string): Observable<{ data: Reserva; mensaje: string }> {
    return this.http
      .patch<{ data: Reserva; mensaje: string }>(
        `${environment.apiUrl}/reservas/${reservaId}/confirmar`,
        {},
      )
      .pipe(this.retryExponencial<{ data: Reserva; mensaje: string }>());
  }

  // -------------------------------------------------------
  // verificarDisponibilidad — Consulta si una franja tiene sillas
  // Usado por el validador asíncrono del formulario reactivo
  // -------------------------------------------------------
  verificarDisponibilidad(
    franjaId: string,
    numSillas: number,
  ): Observable<{ disponible: boolean; sillasLibres: number }> {
    return this.http.get<{ disponible: boolean; sillasLibres: number }>(
      `${environment.apiUrl}/reservas/disponibilidad?franjaId=${franjaId}&numSillas=${numSillas}`,
    );
  }
}
