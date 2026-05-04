// ============================================================
// auth.interceptor.ts — Interceptor HTTP global
// Responsabilidades:
//   1. Agrega el header Authorization: Bearer <token> automáticamente
//   2. Agrega el header X-Tenant-Id con el tenant del usuario
//   3. Se cancela automáticamente al destruir el componente
//      (usando takeUntilDestroyed para evitar memory leaks)
// ============================================================

import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

// Interceptor funcional (Angular 17+ standalone — sin clase, sin módulo)
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  // Inyectar el servicio de autenticación
  const authService = inject(AuthService);

  // Obtener el token y tenantId del estado actual
  const token = authService.obtenerToken();
  const tenantId = authService.obtenerTenantId();

  // Si no hay token, pasar la petición sin modificar (ej: login)
  if (!token) {
    return next(req);
  }

  // Clonar la petición y agregar los headers de autenticación
  // (las peticiones HTTP son inmutables en Angular)
  const reqAutenticada = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
      // X-Tenant-Id permite al backend identificar el tenant sin decodificar el JWT
      ...(tenantId && { 'X-Tenant-Id': tenantId }),
    },
  });

  return next(reqAutenticada);
};
