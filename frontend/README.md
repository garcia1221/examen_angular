# Frontend — Sistema de Reservas Multitenant

Esta carpeta contiene la aplicación Angular que consume el backend de reservas. La aplicación usa componentes standalone y señales (Signals) para el manejo de estado.

## Puesta en marcha

```bash
cd frontend
npm install
npm run start
```

Abre el navegador en:

```text
http://localhost:4200/
```

## Estructura principal

- `src/app/app.ts`: componente raíz de la aplicación.
- `src/app/app.config.ts`: configuración de rutas e interceptores.
- `src/app/app.routes.ts`: definición de rutas.
- `src/app/core/services/reserva.service.ts`: lógica de consumo del API.
- `src/app/core/interceptors/auth.interceptor.ts`: agrega JWT y `X-Tenant-Id`.
- `src/app/features/crear-reserva/crear-reserva.component.ts`: pantalla de creación de reservas.
- `src/app/features/lista-espera/lista-espera.component.ts`: vista de lista de espera.

## Comandos

- `npm run start`: iniciar la aplicación en modo desarrollo.
- `npm run build`: compilar para producción.
- `npm run test`: ejecutar pruebas.

## Notas importantes

- El frontend consume `http://localhost:3000/api`.
- El proyecto usa `takeUntilDestroyed()` para cancelar peticiones HTTP al destruir componentes.
- La app tiene navegación entre `/crear-reserva` y `/lista-espera`.
- Si el puerto `4200` está en uso, Angular CLI puede solicitar otro puerto.

## Dependencias clave

- `@angular/core`
- `@angular/router`
- `@angular/common`
- `rxjs`

---

## Consideraciones de integración

- El interceptor `auth.interceptor.ts` agrega automáticamente el JWT y `X-Tenant-Id`.
- El servicio `reserva.service.ts` implementa retry exponencial para errores 5xx.
- Los formularios están basados en Reactive Forms y validan con `Validators`.
