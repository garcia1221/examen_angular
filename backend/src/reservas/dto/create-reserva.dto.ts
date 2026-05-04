// ============================================================
// CreateReservaDto — DTO para crear una reserva
// Valida todos los campos requeridos con class-validator.
// El tenantId y sucursalId se inyectan desde el JWT,
// no se aceptan desde el body para evitar ataques de escalada.
// ============================================================

import {
  IsString,
  IsEmail,
  IsInt,
  Min,
  Max,
  IsOptional,
  MinLength,
  MaxLength,
  IsPhoneNumber,
} from 'class-validator';

export class CreateReservaDto {
  // ID de la franja horaria en la que se quiere reservar
  @IsString({ message: 'El ID de la franja es requerido' })
  franjaId: string;

  // Número de sillas que necesita el cliente
  @IsInt({ message: 'El número de sillas debe ser un entero' })
  @Min(1, { message: 'Se requiere al menos 1 silla' })
  @Max(50, { message: 'No se pueden reservar más de 50 sillas a la vez' })
  numSillas: number;

  // Datos del cliente — requeridos para identificación y contacto
  @IsString({ message: 'El nombre del cliente es requerido' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  clienteNombre: string;

  @IsEmail({}, { message: 'El email del cliente no tiene formato válido' })
  clienteEmail: string;

  // Teléfono opcional — útil para notificaciones por SMS/WhatsApp
  @IsOptional()
  @IsString()
  clienteTelefono?: string;
}
