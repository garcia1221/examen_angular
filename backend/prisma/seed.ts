// ============================================================
// Seed de la base de datos
// Crea los datos mínimos requeridos por el examen:
//   - 1 tenant
//   - 2 sucursales
//   - 3 franjas horarias por sucursal
//   - 1 usuario gerente
//   - 1 usuario host
// Ejecutar con: npx prisma db seed
// ============================================================

import { PrismaClient, RolUsuario, PoliticaCobro } from '@prisma/client';
import * as bcrypt from 'bcrypt';

// Instancia del cliente Prisma para el seed
const prisma = new PrismaClient();

async function main() {
  console.log(' Iniciando seed de la base de datos...');

  // -------------------------------------------------------
  // 1. Crear el Tenant principal
  // -------------------------------------------------------
  const tenant = await prisma.tenant.upsert({
    where: { nombre: 'Restaurante El Buen Sabor' },
    update: {},
    create: {
      nombre: 'Restaurante El Buen Sabor',
    },
  });
  console.log(` Tenant creado: ${tenant.nombre} (ID: ${tenant.id})`);

  // -------------------------------------------------------
  // 2. Crear las dos sucursales del tenant
  // -------------------------------------------------------
  const sucursalCentro = await prisma.sucursal.upsert({
    where: { id: 'sucursal-centro-seed-id' },
    update: {},
    create: {
      id: 'sucursal-centro-seed-id',
      tenantId: tenant.id,
      nombre: 'Sucursal Centro',
      direccion: 'Av. Principal 123, Centro',
      politicaCobro: PoliticaCobro.SIN_GARANTIA,
    },
  });

  const sucursalNorte = await prisma.sucursal.upsert({
    where: { id: 'sucursal-norte-seed-id' },
    update: {},
    create: {
      id: 'sucursal-norte-seed-id',
      tenantId: tenant.id,
      nombre: 'Sucursal Norte',
      direccion: 'Calle Norte 456, Zona Norte',
      politicaCobro: PoliticaCobro.GARANTIA_TARJETA,
    },
  });
  console.log(` Sucursal creada: ${sucursalCentro.nombre}`);
  console.log(` Sucursal creada: ${sucursalNorte.nombre}`);

  // -------------------------------------------------------
  // 3. Crear 3 franjas horarias para cada sucursal
  //    Capacidad: 18 sillas por franja (como el ejemplo del examen)
  //    Día: 1 = Lunes (para el seed, representa cualquier día)
  // -------------------------------------------------------
  const franjasData = [
    { horaInicio: '18:00', horaFin: '19:00', capacidad: 18 },
    { horaInicio: '19:00', horaFin: '20:00', capacidad: 18 },
    { horaInicio: '20:00', horaFin: '21:00', capacidad: 12 },
  ];

  // Franjas para Sucursal Centro
  for (let i = 0; i < franjasData.length; i++) {
    const franja = franjasData[i];
    await prisma.franjaHoraria.upsert({
      where: { id: `franja-centro-${i + 1}-seed` },
      update: {},
      create: {
        id: `franja-centro-${i + 1}-seed`,
        sucursalId: sucursalCentro.id,
        horaInicio: franja.horaInicio,
        horaFin: franja.horaFin,
        diaSemana: 1, // Lunes por defecto en el seed
        capacidad: franja.capacidad,
      },
    });
    console.log(
      ` Franja horaria creada: ${franja.horaInicio}-${franja.horaFin} (Centro)`,
    );
  }

  // Franjas para Sucursal Norte
  for (let i = 0; i < franjasData.length; i++) {
    const franja = franjasData[i];
    await prisma.franjaHoraria.upsert({
      where: { id: `franja-norte-${i + 1}-seed` },
      update: {},
      create: {
        id: `franja-norte-${i + 1}-seed`,
        sucursalId: sucursalNorte.id,
        horaInicio: franja.horaInicio,
        horaFin: franja.horaFin,
        diaSemana: 1,
        capacidad: franja.capacidad,
      },
    });
    console.log(
      ` Franja horaria creada: ${franja.horaInicio}-${franja.horaFin} (Norte)`,
    );
  }

  // -------------------------------------------------------
  // 4. Crear el usuario GERENTE
  //    Password por defecto: "gerente123" (cambiar en producción)
  // -------------------------------------------------------
  const hashGerente = await bcrypt.hash('gerente123', 10);
  const gerente = await prisma.usuario.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: 'gerente@buensabor.com',
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      sucursalId: sucursalCentro.id,
      nombre: 'Carlos Gerente',
      email: 'gerente@buensabor.com',
      passwordHash: hashGerente,
      rol: RolUsuario.GERENTE,
    },
  });
  console.log(` Usuario gerente creado: ${gerente.email}`);

  // -------------------------------------------------------
  // 5. Crear el usuario HOST
  //    Password por defecto: "host123" (cambiar en producción)
  // -------------------------------------------------------
  const hashHost = await bcrypt.hash('host123', 10);
  const host = await prisma.usuario.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: 'host@buensabor.com',
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      sucursalId: sucursalCentro.id,
      nombre: 'Ana Host',
      email: 'host@buensabor.com',
      passwordHash: hashHost,
      rol: RolUsuario.HOST,
    },
  });
  console.log(` Usuario host creado: ${host.email}`);

  // -------------------------------------------------------
  // Resumen final del seed
  // -------------------------------------------------------
  console.log('\n Seed completado exitosamente!');
  console.log('─────────────────────────────────────────');
  console.log(`Tenant ID  : ${tenant.id}`);
  console.log(`Sucursal 1 : ${sucursalCentro.id}`);
  console.log(`Sucursal 2 : ${sucursalNorte.id}`);
  console.log(`Gerente    : gerente@buensabor.com / gerente123`);
  console.log(`Host       : host@buensabor.com / host123`);
  console.log('─────────────────────────────────────────');
}

// Ejecutar el seed y cerrar la conexión al terminar
main()
  .catch((e) => {
    console.error(' Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
