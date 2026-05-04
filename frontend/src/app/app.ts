// ============================================================
// app.ts — Componente raíz de la aplicación
// Standalone. Proporciona el shell principal con:
//   - Header con navegación entre pestañas
//   - RouterOutlet para las vistas hijas
// ============================================================

import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-layout">

      <!-- ================================================
           Header principal con logo y navegación
           ================================================ -->
      <header class="app-header">
        <div class="app-logo">
          🍽️ <span>Sistema de Reservas</span>
        </div>

        <!-- Navegación por pestañas entre las dos vistas -->
        <nav class="nav-tabs" aria-label="Navegación principal">
          <a
            routerLink="/crear-reserva"
            routerLinkActive="active"
            class="nav-tab"
            id="tab-crear-reserva"
            aria-label="Ir al formulario de nueva reserva"
          >
            ➕ Nueva Reserva
          </a>
          <a
            routerLink="/lista-espera"
            routerLinkActive="active"
            class="nav-tab"
            id="tab-lista-espera"
            aria-label="Ver lista de espera en tiempo real"
          >
            ⏳ Lista de Espera
          </a>
        </nav>
      </header>

      <!-- Vista activa cargada por el router -->
      <main class="main-content" id="main-content" role="main">
        <router-outlet />
      </main>

    </div>
  `,
})
export class App {
  // El componente raíz solo provee el shell — la lógica está en los hijos
}
