# Backend — Sistema de Reservas Multitenant

Este directorio contiene la API del backend construida con NestJS y Prisma para manejar reservas, lista de espera y multitenancy.

## Puesta en marcha

```bash
cd backend
npm install
npm run start:dev
```

La API queda disponible en:

```text
http://localhost:3000/api
```

## Configuración

Copia el archivo de ejemplo de variables de entorno:

```bash
cd backend
cp ../.env.example .env
```

Asegúrate de configurar `DATABASE_URL` con el usuario y contraseña correctos de tu PostgreSQL.

## Prisma

- `schema.prisma`: modelo de datos del sistema.
- `prisma.config.ts`: configuración de Prisma 7 para la conexión.
- `prisma/seed.ts`: script de seed para cargar tenant, sucursales, usuarios y franjas.

### Comandos útiles

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

## Características principales

- Autenticación JWT con `tenantId` y `role`.
- Multitenancy con columna discriminadora `tenantId`.
- Gestión de reservas y lista de espera.
- Confirmación de reserva con transacción y bloqueo pesimista.
- Auditoría de acciones importantes.

## Pruebas

```bash
npm run test
npm run lint
```
