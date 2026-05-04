// ============================================================
// LoginDto — DTO para el endpoint POST /auth/login
// Valida que el cuerpo de la petición tenga email y password
// con los decoradores de class-validator.
// ============================================================

import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'El email no tiene un formato válido' })
  email: string;

  @IsString({ message: 'La contraseña es requerida' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;
}
