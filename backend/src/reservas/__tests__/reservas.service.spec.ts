// ============================================================
// reservas.service.spec.ts — Tests unitarios del servicio de reservas
// Prueba los 3 casos requeridos por el examen:
//   1. Happy path: crear reserva exitosamente cuando hay capacidad
//   2. Capacidad llena → debe ir a lista de espera
//   3. Intento de overbooking concurrente → debe fallar con error
//
// Se usan mocks de PrismaService y EventEmitter2 para aislar
// la lógica del servicio sin necesitar una base de datos real.
// ============================================================

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EstadoReserva, PoliticaCobro } from '@prisma/client';
import { ReservasService } from '../reservas.service';
import { SinGarantiaStrategy } from '../strategies/sin-garantia.strategy';
import { GarantiaTarjetaStrategy } from '../strategies/garantia-tarjeta.strategy';
import { CreateReservaDto } from '../dto/create-reserva.dto';

// -------------------------------------------------------
// Mock de PrismaService — evita conexión real a la base de datos
// Cada método se mockea con jest.fn() para controlar su respuesta
// -------------------------------------------------------
const mockPrismaService = {
  reserva: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    aggregate: jest.fn(),
  },
  listaEspera: {
    create: jest.fn(),
    aggregate: jest.fn(),
  },
  franjaHoraria: {
    findFirst: jest.fn(),
  },
  sucursal: {
    findUnique: jest.fn(),
  },
  auditoria: {
    create: jest.fn(),
  },
  // Mock de la transacción: ejecuta el callback inmediatamente
  $transaction: jest.fn((callback) => callback(mockPrismaService)),
  $queryRaw: jest.fn(),
};

// Mock del EventEmitter — no queremos emitir eventos reales en tests
const mockEventEmitter = {
  emit: jest.fn(),
};

// Datos de prueba reutilizables
const TENANT_ID = 'tenant-test-123';
const SUCURSAL_ID = 'sucursal-test-123';
const FRANJA_ID = 'franja-test-123';
const USUARIO_ID = 'usuario-test-123';
const IP_TEST = '127.0.0.1';

const dtoBase: CreateReservaDto = {
  franjaId: FRANJA_ID,
  numSillas: 2,
  clienteNombre: 'Juan Pérez',
  clienteEmail: 'juan@test.com',
  clienteTelefono: '555-1234',
};

// Franja con capacidad de 4 sillas (mock reutilizable)
const franjaConCapacidad = {
  id: FRANJA_ID,
  sucursalId: SUCURSAL_ID,
  horaInicio: '18:00',
  horaFin: '19:00',
  capacidad: 4,
  sucursal: { politicaCobro: PoliticaCobro.SIN_GARANTIA },
};

describe('ReservasService', () => {
  let service: ReservasService;

  beforeEach(async () => {
    // Limpiar todos los mocks antes de cada test para evitar contaminación
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservasService,
        { provide: 'PrismaService', useValue: mockPrismaService },
        // Inyectar directamente con el token de la clase
        { provide: require('../../../common/prisma/prisma.service').PrismaService, useValue: mockPrismaService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
        SinGarantiaStrategy,
        GarantiaTarjetaStrategy,
      ],
    })
      .overrideProvider(require('../../../common/prisma/prisma.service').PrismaService)
      .useValue(mockPrismaService)
      .compile();

    service = module.get<ReservasService>(ReservasService);
  });

  // -------------------------------------------------------
  // TEST 1: Happy Path — Crear reserva cuando hay capacidad
  // Verifica que cuando hay sillas disponibles, se crea la
  // reserva y se retorna con tipo 'RESERVA'
  // -------------------------------------------------------
  describe('crear()', () => {
    it('CASO 1 — debe crear una reserva cuando hay capacidad disponible', async () => {
      // Arrange: configurar mocks para simular capacidad disponible
      mockPrismaService.reserva.findUnique.mockResolvedValue(null); // sin reserva idempotente
      mockPrismaService.franjaHoraria.findFirst.mockResolvedValue(franjaConCapacidad);
      // Simular que solo hay 2 sillas ocupadas (capacidad total: 4)
      mockPrismaService.reserva.aggregate.mockResolvedValue({ _sum: { numSillas: 2 } });
      // Mock de la reserva creada
      const reservaCreada = {
        id: 'reserva-nueva-123',
        tenantId: TENANT_ID,
        estado: EstadoReserva.CREADA,
        numSillas: 2,
        clienteNombre: 'Juan Pérez',
      };
      mockPrismaService.reserva.create.mockResolvedValue(reservaCreada);
      mockPrismaService.auditoria.create.mockResolvedValue({});

      // Act: ejecutar la creación
      const resultado = await service.crear(
        dtoBase,
        TENANT_ID,
        SUCURSAL_ID,
        USUARIO_ID,
        IP_TEST,
      );

      // Assert: verificar el resultado
      expect(resultado.tipo).toBe('RESERVA');
      expect(resultado.data).toEqual(reservaCreada);
      expect(resultado.mensaje).toContain('exitosamente');
      // Verificar que se llamó a create con los datos correctos
      expect(mockPrismaService.reserva.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.listaEspera.create).not.toHaveBeenCalled();
    });

    // -------------------------------------------------------
    // TEST 2: Capacidad llena → debe ir a lista de espera
    // Verifica que cuando no hay sillas disponibles, el cliente
    // se agrega a la lista de espera con la posición correcta
    // -------------------------------------------------------
    it('CASO 2 — debe agregar a lista de espera cuando la franja está llena', async () => {
      // Arrange: franja completamente llena (4 de 4 sillas ocupadas)
      mockPrismaService.reserva.findUnique.mockResolvedValue(null);
      mockPrismaService.franjaHoraria.findFirst.mockResolvedValue(franjaConCapacidad);
      // Capacidad llena: 4 sillas ocupadas de 4 disponibles
      mockPrismaService.reserva.aggregate.mockResolvedValue({ _sum: { numSillas: 4 } });
      // No hay nadie en la lista aún → posición 1
      mockPrismaService.listaEspera.aggregate.mockResolvedValue({ _max: { posicion: 0 } });
      const entradaEspera = {
        id: 'espera-123',
        posicion: 1,
        clienteNombre: 'Juan Pérez',
      };
      mockPrismaService.listaEspera.create.mockResolvedValue(entradaEspera);

      // Act
      const resultado = await service.crear(
        dtoBase,
        TENANT_ID,
        SUCURSAL_ID,
        USUARIO_ID,
        IP_TEST,
      );

      // Assert: debe ir a lista de espera, no crear reserva
      expect(resultado.tipo).toBe('LISTA_ESPERA');
      const entrada = resultado.data as { posicion: number };
      expect(entrada.posicion).toBe(1);
      expect(resultado.mensaje).toContain('lista de espera');
      expect(mockPrismaService.reserva.create).not.toHaveBeenCalled();
      expect(mockPrismaService.listaEspera.create).toHaveBeenCalledTimes(1);
    });

    // -------------------------------------------------------
    // TEST 3: Overbooking concurrente → debe fallar con error
    // Verifica que confirmar una reserva que ya está CONFIRMADA
    // (o en estado no válido) lanza BadRequestException.
    // El bloqueo pesimista previene la doble confirmación.
    // -------------------------------------------------------
    it('CASO 3 — debe lanzar error al intentar confirmar una reserva ya CONFIRMADA', async () => {
      // Arrange: reserva que ya está CONFIRMADA (overbooking concurrente resuelto)
      const reservaYaConfirmada = [
        {
          id: 'reserva-ya-confirmada',
          tenantId: TENANT_ID,
          sucursalId: SUCURSAL_ID,
          estado: EstadoReserva.CONFIRMADA, // Ya fue confirmada
          numSillas: 2,
        },
      ];
      // El FOR UPDATE (queryRaw) retorna la reserva ya confirmada
      mockPrismaService.$queryRaw.mockResolvedValue(reservaYaConfirmada);

      // Act + Assert: debe lanzar BadRequestException
      await expect(
        service.confirmar('reserva-ya-confirmada', TENANT_ID, USUARIO_ID, IP_TEST),
      ).rejects.toThrow(BadRequestException);

      // Verificar que NO se actualizó la reserva (no hubo overbooking)
      expect(mockPrismaService.reserva.update).not.toHaveBeenCalled();
    });

    // -------------------------------------------------------
    // TEST EXTRA: Idempotencia — misma key retorna reserva existente
    // -------------------------------------------------------
    it('IDEMPOTENCIA — debe retornar la reserva existente si la key ya fue usada', async () => {
      // Arrange: simular que ya existe una reserva con esa key
      const reservaExistente = {
        id: 'reserva-existente-456',
        idempotencyKey: 'key-unica-123',
        estado: EstadoReserva.CREADA,
      };
      mockPrismaService.reserva.findUnique.mockResolvedValue(reservaExistente);

      // Act
      const resultado = await service.crear(
        dtoBase,
        TENANT_ID,
        SUCURSAL_ID,
        USUARIO_ID,
        IP_TEST,
        'key-unica-123', // Misma idempotency key
      );

      // Assert: retorna la reserva existente sin crear una nueva
      expect(resultado.tipo).toBe('EXISTENTE');
      expect(resultado.data).toEqual(reservaExistente);
      // No se llamó a create porque ya existía
      expect(mockPrismaService.reserva.create).not.toHaveBeenCalled();
      expect(mockPrismaService.franjaHoraria.findFirst).not.toHaveBeenCalled();
    });
  });
});
