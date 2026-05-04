// ============================================================
// auth.service.ts — Servicio de autenticación Angular
// Gestiona el estado de sesión del usuario:
//   - Login contra el backend NestJS
//   - Almacenamiento del JWT en localStorage
//   - Señales reactivas para el estado de autenticación
// ============================================================

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { LoginResponse, UsuarioAutenticado } from '../models/reserva.model';
import { environment } from '../../../environments/environment';

// Clave usada en localStorage para persistir la sesión
const TOKEN_KEY = 'auth_token';
const USUARIO_KEY = 'auth_usuario';

@Injectable({
  providedIn: 'root', // Singleton a nivel de aplicación
})
export class AuthService {
  // -------------------------------------------------------
  // Estado reactivo con Signals (Angular 17+)
  // Nada de Subjects expuestos como any — solo signals tipados
  // -------------------------------------------------------

  /** Token JWT actual (null si no hay sesión) */
  private readonly _token = signal<string | null>(
    localStorage.getItem(TOKEN_KEY),
  );

  /** Usuario autenticado actual */
  private readonly _usuario = signal<UsuarioAutenticado | null>(
    this.cargarUsuarioGuardado(),
  );

  /** Computed: indica si hay una sesión activa */
  readonly estaAutenticado = computed(() => !!this._token());

  /** Computed: usuario actual (readonly para componentes) */
  readonly usuarioActual = computed(() => this._usuario());

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  // -------------------------------------------------------
  // login — Autentica al usuario contra el backend
  // Guarda el token y datos del usuario en localStorage
  // -------------------------------------------------------
  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((respuesta) => {
          // Guardar en localStorage para persistir entre recargas
          localStorage.setItem(TOKEN_KEY, respuesta.accessToken);
          localStorage.setItem(USUARIO_KEY, JSON.stringify(respuesta.usuario));

          // Actualizar las signals de estado
          this._token.set(respuesta.accessToken);
          this._usuario.set(respuesta.usuario);
        }),
      );
  }

  // -------------------------------------------------------
  // logout — Limpia la sesión y redirige al login
  // -------------------------------------------------------
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    this._token.set(null);
    this._usuario.set(null);
    this.router.navigate(['/login']);
  }

  /** Retorna el token actual para el interceptor */
  obtenerToken(): string | null {
    return this._token();
  }

  /** Retorna el tenantId del usuario autenticado */
  obtenerTenantId(): string | null {
    return this._usuario()?.tenantId ?? null;
  }

  /** Retorna el sucursalId del usuario autenticado */
  obtenerSucursalId(): string | null {
    return this._usuario()?.sucursalId ?? null;
  }

  // -------------------------------------------------------
  // Carga el usuario guardado en localStorage al iniciar
  // -------------------------------------------------------
  private cargarUsuarioGuardado(): UsuarioAutenticado | null {
    try {
      const guardado = localStorage.getItem(USUARIO_KEY);
      return guardado ? JSON.parse(guardado) : null;
    } catch {
      return null;
    }
  }
}
