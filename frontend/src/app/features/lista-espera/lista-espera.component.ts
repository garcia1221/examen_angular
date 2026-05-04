// ============================================================
// lista-espera.component.ts — Vista de lista de espera en vivo
// Características:
//   - Polling cada 10 segundos con interval() + switchMap
//   - Cancelación correcta al destruir el componente (takeUntilDestroyed)
//   - Estado con Signals: cargando, error, datos — sin Subjects
//   - Accesibilidad: aria-live para actualizaciones en tiempo real
// ============================================================

import {
  Component,
  signal,
  inject,
  OnInit,
  DestroyRef,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { interval, switchMap, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReservaService } from '../../core/services/reserva.service';
import { ListaEsperaResponse, EntradaEspera } from '../../core/models/reserva.model';

// Intervalo de polling en milisegundos (10 segundos)
const INTERVALO_POLLING_MS = 10_000;

@Component({
  selector: 'app-lista-espera',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="card" aria-labelledby="titulo-lista-espera">

      <!-- Encabezado con indicador de actualización en vivo -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1.5rem">
        <div>
          <h1 id="titulo-lista-espera" class="text-accent" style="margin-bottom:0.25rem">
            Lista de Espera
          </h1>
          <p class="text-muted" style="font-size:0.85rem">
            Actualización automática cada 10 segundos
          </p>
        </div>
        <!-- Indicador visual de polling activo -->
        <div style="display:flex; align-items:center; gap:0.5rem; font-size:0.8rem; color:var(--color-success)">
          <span style="width:8px;height:8px;background:var(--color-success);border-radius:50%;
                       animation:pulse 2s ease-in-out infinite" aria-hidden="true"></span>
          EN VIVO
        </div>
      </div>

      <!-- Selector de franja -->
      <div class="form-group">
        <label class="form-label" for="select-franja">Franja Horaria</label>
        <select id="select-franja" class="form-control"
          [(ngModel)]="franjaSeleccionada" (change)="cambiarFranja()">
          <option value="">— Seleccionar franja —</option>
          <option value="franja-centro-1-seed">18:00–19:00 (Sucursal Centro)</option>
          <option value="franja-centro-2-seed">19:00–20:00 (Sucursal Centro)</option>
          <option value="franja-centro-3-seed">20:00–21:00 (Sucursal Centro)</option>
          <option value="franja-norte-1-seed">18:00–19:00 (Sucursal Norte)</option>
          <option value="franja-norte-2-seed">19:00–20:00 (Sucursal Norte)</option>
        </select>
      </div>

      <!-- Estado de carga -->
      @if (cargando() && !datos()) {
        <div style="text-align:center; padding:2rem; color:var(--color-text-muted)">
          <span class="spinner" aria-label="Cargando lista de espera"></span>
          <p style="margin-top:0.75rem">Cargando lista de espera...</p>
        </div>
      }

      <!-- Error -->
      @if (error()) {
        <div class="alert alert-error" role="alert">
          ❌ {{ error() }}
        </div>
      }

      <!-- Sin franja seleccionada -->
      @if (!franjaSeleccionada && !cargando()) {
        <div style="text-align:center; padding:3rem; color:var(--color-text-dim)">
          <p style="font-size:2rem; margin-bottom:0.5rem">⏳</p>
          <p>Selecciona una franja horaria para ver la lista de espera</p>
        </div>
      }

      <!-- Datos de la lista de espera -->
      <!-- aria-live="polite" para que lectores de pantalla anuncien actualizaciones -->
      @if (datos()) {
        <div aria-live="polite" aria-atomic="false" id="zona-lista">

          <!-- Resumen de la franja -->
          <div style="display:flex; gap:1rem; margin-bottom:1.5rem; flex-wrap:wrap">
            <div style="background:var(--color-surface-2); border-radius:var(--radius-md);
                        padding:0.75rem 1.25rem; border:1px solid var(--color-border)">
              <div class="text-muted" style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em">
                En espera
              </div>
              <div style="font-size:1.75rem; font-weight:700; color:var(--color-warning)">
                {{ datos()!.totalEnEspera }}
              </div>
            </div>
            <div style="background:var(--color-surface-2); border-radius:var(--radius-md);
                        padding:0.75rem 1.25rem; border:1px solid var(--color-border)">
              <div class="text-muted" style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em">
                Capacidad franja
              </div>
              <div style="font-size:1.75rem; font-weight:700">
                {{ datos()!.franja.capacidad }} sillas
              </div>
            </div>
            <div style="background:var(--color-surface-2); border-radius:var(--radius-md);
                        padding:0.75rem 1.25rem; border:1px solid var(--color-border)">
              <div class="text-muted" style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em">
                Horario
              </div>
              <div style="font-size:1.1rem; font-weight:600; margin-top:0.25rem">
                {{ datos()!.franja.horaInicio }} – {{ datos()!.franja.horaFin }}
              </div>
            </div>
          </div>

          <!-- Lista de clientes en espera -->
          @if (datos()!.lista.length === 0) {
            <div style="text-align:center; padding:2rem; color:var(--color-text-dim)">
              <p style="font-size:1.5rem">✅</p>
              <p>No hay clientes en lista de espera para esta franja</p>
            </div>
          } @else {
            <ul style="list-style:none; display:flex; flex-direction:column; gap:0.75rem"
                aria-label="Lista de clientes en espera">
              @for (entrada of datos()!.lista; track entrada.id) {
                <li style="display:flex; align-items:center; gap:1rem;
                           background:var(--color-surface-2); border-radius:var(--radius-md);
                           padding:1rem 1.25rem; border:1px solid var(--color-border)">

                  <!-- Número de posición -->
                  <div style="width:36px; height:36px; border-radius:50%;
                              background:var(--color-accent); color:#0f1117;
                              display:flex; align-items:center; justify-content:center;
                              font-weight:700; font-size:0.9rem; flex-shrink:0">
                    {{ entrada.posicion }}
                  </div>

                  <!-- Datos del cliente -->
                  <div style="flex:1; min-width:0">
                    <div style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">
                      {{ entrada.clienteNombre }}
                    </div>
                    <div class="text-muted" style="font-size:0.8rem">
                      {{ entrada.clienteEmail }}
                      @if (entrada.clienteTelefono) {
                        · {{ entrada.clienteTelefono }}
                      }
                    </div>
                  </div>

                  <!-- Sillas y estado -->
                  <div style="display:flex; align-items:center; gap:0.75rem; flex-shrink:0">
                    <span style="font-size:0.85rem; color:var(--color-text-muted)">
                      🪑 {{ entrada.numSillas }}
                    </span>
                    <span class="badge" [class]="badgeClase(entrada.estado)">
                      {{ entrada.estado }}
                    </span>
                  </div>

                </li>
              }
            </ul>
          }

          <!-- Indicador de última actualización -->
          <p style="margin-top:1rem; font-size:0.75rem; color:var(--color-text-dim); text-align:right">
            Última actualización: {{ ultimaActualizacion() | date:'HH:mm:ss' }}
          </p>

        </div>
      }

    </section>

    <!-- Animación del indicador en vivo -->
    <style>
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0.3; }
      }
    </style>
  `,
})
export class ListaEsperaComponent implements OnInit {
  private readonly reservaService = inject(ReservaService);
  private readonly destroyRef = inject(DestroyRef);

  // Estado reactivo con Signals — sin Subjects ni any
  readonly cargando = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly datos = signal<ListaEsperaResponse | null>(null);
  readonly ultimaActualizacion = signal<Date>(new Date());

  // Franja seleccionada por el usuario en el selector
  franjaSeleccionada = '';

  ngOnInit(): void {
    // El polling se inicia cuando el usuario selecciona una franja
    // Ver método cambiarFranja()
  }

  // -------------------------------------------------------
  // cambiarFranja — Reinicia el polling con la nueva franja
  // Cancela el observable anterior y crea uno nuevo.
  // interval(10000) + startWith(0) → primera carga inmediata
  // switchMap cancela la petición anterior si llega una nueva
  // takeUntilDestroyed cancela todo al destruir el componente
  // -------------------------------------------------------
  cambiarFranja(): void {
    if (!this.franjaSeleccionada) {
      this.datos.set(null);
      return;
    }

    this.cargando.set(true);
    this.error.set(null);

    // Polling cada 10 segundos — cancelación automática al destruir
    interval(INTERVALO_POLLING_MS)
      .pipe(
        startWith(0),    // Ejecutar inmediatamente la primera vez
        // switchMap cancela la petición anterior si llega un nuevo tick
        switchMap(() =>
          this.reservaService.obtenerListaEspera(this.franjaSeleccionada),
        ),
        takeUntilDestroyed(this.destroyRef), // Cancelar al destruir el componente
      )
      .subscribe({
        next: (respuesta) => {
          this.cargando.set(false);
          this.datos.set(respuesta);
          this.ultimaActualizacion.set(new Date());
          this.error.set(null);
        },
        error: (err) => {
          this.cargando.set(false);
          this.error.set(
            err?.error?.message ?? 'Error al cargar la lista de espera',
          );
        },
      });
  }

  // -------------------------------------------------------
  // badgeClase — Retorna la clase CSS según el estado
  // -------------------------------------------------------
  badgeClase(estado: string): string {
    const mapa: Record<string, string> = {
      ESPERANDO: 'badge badge-espera',
      NOTIFICADO: 'badge badge-creada',
      CONFIRMADO: 'badge badge-confirmada',
      EXPIRADO: 'badge badge-cancelada',
      CANCELADO: 'badge badge-cancelada',
    };
    return mapa[estado] ?? 'badge';
  }
}
