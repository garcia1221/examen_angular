// ============================================================
// app.config.ts — Configuración global de la aplicación Angular
// Standalone (sin NgModule). Registra:
//   - Router con rutas de la aplicación
//   - HttpClient con el interceptor de autenticación
// ============================================================

import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Optimización de detección de cambios con Zone.js
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Router con las rutas definidas
    provideRouter(routes),

    // HttpClient con el interceptor funcional de autenticación
    // El interceptor agrega JWT y X-Tenant-Id a todas las peticiones
    provideHttpClient(
      withInterceptors([authInterceptor]),
    ),
  ],
};
