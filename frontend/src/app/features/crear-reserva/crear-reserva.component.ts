// ============================================================
// crear-reserva.component.ts — Vista de creación de reserva
// - Standalone component (sin NgModule)
// - Reactive Forms con validador asíncrono (debounce 500ms)
// - Estado con Signals: cargando, error, datos — sin Subjects
// - Accesibilidad: labels, aria-describedby, aria-live, focus
// ============================================================

import {
  Component,
  signal,
  inject,
  OnInit,
  DestroyRef,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ReservaService } from '../../core/services/reserva.service';
import { CrearReservaResponse } from '../../core/models/reserva.model';

@Component({
  selector: 'app-crear-reserva',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
    <section class="card" aria-labelledby="titulo-formulario">
      <h1 id="titulo-formulario" class="text-accent" style="margin-bottom:0.25rem">
        Nueva Reserva
      </h1>
      <p class="text-muted" style="margin-bottom:1.75rem;font-size:0.9rem">
        Si la franja está llena, lo agregaremos a la lista de espera automáticamente.
      </p>

      <!-- Mensajes de estado accesibles -->
      <div aria-live="polite" aria-atomic="true" id="zona-mensajes">
        @if (exito()) {
          <div class="alert alert-success" role="status" id="msg-exito">
            ✅ {{ mensajeExito() }}
          </div>
        }
        @if (errorGlobal()) {
          <div class="alert alert-error" role="alert" id="msg-error">
            ❌ {{ errorGlobal() }}
          </div>
        }
        @if (enListaEspera()) {
          <div class="alert alert-warning" role="status" id="msg-espera">
            ⏳ {{ mensajeExito() }}
          </div>
        }
      </div>

      <!-- Formulario reactivo -->
      <form [formGroup]="formulario" (ngSubmit)="enviar()" novalidate id="form-reserva">

        <!-- Franja horaria -->
        <div class="form-group">
          <label class="form-label" for="franjaId">
            Franja Horaria <span aria-hidden="true" style="color:var(--color-danger)">*</span>
          </label>
          <select id="franjaId" formControlName="franjaId" class="form-control"
            aria-required="true"
            [attr.aria-describedby]="mostrarError('franjaId') ? 'error-franjaId' : null">
            <option value="">— Seleccionar franja —</option>
            <option value="franja-centro-1-seed">18:00–19:00 (Sucursal Centro)</option>
            <option value="franja-centro-2-seed">19:00–20:00 (Sucursal Centro)</option>
            <option value="franja-centro-3-seed">20:00–21:00 (Sucursal Centro)</option>
            <option value="franja-norte-1-seed">18:00–19:00 (Sucursal Norte)</option>
            <option value="franja-norte-2-seed">19:00–20:00 (Sucursal Norte)</option>
          </select>
          @if (mostrarError('franjaId')) {
            <span class="field-error" id="error-franjaId" role="alert">
              Selecciona una franja horaria
            </span>
          }
        </div>

        <!-- Número de sillas -->
        <div class="form-group">
          <label class="form-label" for="numSillas">
            Número de Sillas <span aria-hidden="true" style="color:var(--color-danger)">*</span>
          </label>
          <input type="number" id="numSillas" formControlName="numSillas"
            class="form-control" min="1" max="20" placeholder="Ej: 2"
            aria-required="true"
            [attr.aria-describedby]="mostrarError('numSillas') ? 'error-numSillas' : null"/>
          @if (verificandoDisponibilidad()) {
            <span class="text-muted" style="font-size:0.8rem">🔍 Verificando disponibilidad...</span>
          }
          @if (mostrarError('numSillas')) {
            <span class="field-error" id="error-numSillas" role="alert">Ingresa entre 1 y 20 sillas</span>
          }
          @if (errorDisponibilidad()) {
            <span class="field-error" role="alert">⚠️ {{ errorDisponibilidad() }}</span>
          }
        </div>

        <!-- Nombre del cliente -->
        <div class="form-group">
          <label class="form-label" for="clienteNombre">
            Nombre del Cliente <span aria-hidden="true" style="color:var(--color-danger)">*</span>
          </label>
          <input type="text" id="clienteNombre" formControlName="clienteNombre"
            class="form-control" placeholder="Ej: María García" autocomplete="name"
            aria-required="true"
            [attr.aria-describedby]="mostrarError('clienteNombre') ? 'error-clienteNombre' : null"/>
          @if (mostrarError('clienteNombre')) {
            <span class="field-error" id="error-clienteNombre" role="alert">
              El nombre debe tener al menos 2 caracteres
            </span>
          }
        </div>

        <!-- Email del cliente -->
        <div class="form-group">
          <label class="form-label" for="clienteEmail">
            Email <span aria-hidden="true" style="color:var(--color-danger)">*</span>
          </label>
          <input type="email" id="clienteEmail" formControlName="clienteEmail"
            class="form-control" placeholder="Ej: maria@ejemplo.com" autocomplete="email"
            aria-required="true"
            [attr.aria-describedby]="mostrarError('clienteEmail') ? 'error-clienteEmail' : null"/>
          @if (mostrarError('clienteEmail')) {
            <span class="field-error" id="error-clienteEmail" role="alert">Ingresa un email válido</span>
          }
        </div>

        <!-- Teléfono (opcional) -->
        <div class="form-group">
          <label class="form-label" for="clienteTelefono">
            Teléfono <span class="text-muted" style="font-size:0.8rem">(opcional)</span>
          </label>
          <input type="tel" id="clienteTelefono" formControlName="clienteTelefono"
            class="form-control" placeholder="Ej: 555-1234" autocomplete="tel"/>
        </div>

        <!-- Botón de envío -->
        <button type="submit" class="btn-primary" id="btn-crear-reserva"
          [disabled]="cargando() || formulario.invalid" [attr.aria-busy]="cargando()">
          @if (cargando()) {
            <span class="spinner" aria-hidden="true"></span> Procesando...
          } @else {
            Crear Reserva
          }
        </button>

      </form>
    </section>
  `,
})
export class CrearReservaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reservaService = inject(ReservaService);
  private readonly destroyRef = inject(DestroyRef);

  // Estado reactivo con Signals — sin Subjects expuestos como any
  readonly cargando = signal<boolean>(false);
  readonly errorGlobal = signal<string | null>(null);
  readonly mensajeExito = signal<string | null>(null);
  readonly exito = signal<boolean>(false);
  readonly enListaEspera = signal<boolean>(false);
  readonly verificandoDisponibilidad = signal<boolean>(false);
  readonly errorDisponibilidad = signal<string | null>(null);

  formulario!: FormGroup;

  ngOnInit(): void {
    this.formulario = this.fb.group({
      franjaId: ['', [Validators.required]],
      numSillas: [2, [Validators.required, Validators.min(1), Validators.max(20)]],
      clienteNombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      clienteEmail: ['', [Validators.required, Validators.email]],
      clienteTelefono: [''],
    });

    // Validador asíncrono de disponibilidad con debounce de 500ms
    // takeUntilDestroyed cancela la suscripción al destruir el componente
    const verificar = () => {
      const franjaId = this.formulario.get('franjaId')?.value;
      const numSillas = this.formulario.get('numSillas')?.value;
      if (!franjaId || !numSillas || numSillas < 1) {
        this.errorDisponibilidad.set(null);
        return;
      }
      this.verificandoDisponibilidad.set(true);
      this.reservaService.verificarDisponibilidad(franjaId, numSillas)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (r) => {
            this.verificandoDisponibilidad.set(false);
            if (!r.disponible) {
              this.errorDisponibilidad.set(
                `Sin capacidad para ${numSillas} sillas. Quedan ${r.sillasLibres}. Se agregará a lista de espera.`
              );
            } else {
              this.errorDisponibilidad.set(null);
            }
          },
          error: () => this.verificandoDisponibilidad.set(false),
        });
    };

    this.formulario.get('franjaId')!.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(verificar);

    this.formulario.get('numSillas')!.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(verificar);
  }

  mostrarError(campo: string): boolean {
    const c = this.formulario.get(campo);
    return !!(c?.invalid && c?.touched);
  }

  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      // Accesibilidad: foco al primer campo con error al fallar la validación
      const primerError = document.querySelector('.ng-invalid') as HTMLElement;
      primerError?.focus();
      return;
    }

    this.cargando.set(true);
    this.errorGlobal.set(null);
    this.exito.set(false);
    this.enListaEspera.set(false);

    // Clave de idempotencia única por envío del formulario
    const idempotencyKey = `reserva-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    this.reservaService.crearReserva(this.formulario.value, idempotencyKey)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (r: CrearReservaResponse) => {
          this.cargando.set(false);
          this.mensajeExito.set(r.mensaje);
          if (r.tipo === 'LISTA_ESPERA') {
            this.enListaEspera.set(true);
          } else {
            this.exito.set(true);
            this.formulario.reset({ numSillas: 2 });
          }
        },
        error: (err) => {
          this.cargando.set(false);
          this.errorGlobal.set(
            err?.error?.message ?? 'Error al procesar la reserva. Intente nuevamente.',
          );
        },
      });
  }
}
