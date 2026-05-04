// ============================================================
// app.routes.ts — Rutas de la aplicación Angular
// Usa lazy loading para cargar componentes solo cuando se necesitan
// ============================================================

import { Routes } from '@angular/router';

export const routes: Routes = [
  // Ruta por defecto → crear reserva
  {
    path: '',
    redirectTo: 'crear-reserva',
    pathMatch: 'full',
  },
  // Vista principal: formulario de creación de reserva
  {
    path: 'crear-reserva',
    loadComponent: () =>
      import('./features/crear-reserva/crear-reserva.component').then(
        (m) => m.CrearReservaComponent,
      ),
    title: 'Nueva Reserva — Sistema de Reservas',
  },
  // Vista de lista de espera en tiempo real
  {
    path: 'lista-espera',
    loadComponent: () =>
      import('./features/lista-espera/lista-espera.component').then(
        (m) => m.ListaEsperaComponent,
      ),
    title: 'Lista de Espera — Sistema de Reservas',
  },
  // Ruta comodín: redirige a la página principal
  { path: '**', redirectTo: 'crear-reserva' },
];
