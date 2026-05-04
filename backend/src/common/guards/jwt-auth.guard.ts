// ============================================================
// JwtAuthGuard — Guard de autenticación JWT
// Protege rutas verificando que el token JWT sea válido.
// Extiende el guard de passport para integración automática
// con la JwtStrategy definida en el módulo de auth.
// ============================================================

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Hereda toda la lógica de validación de passport-jwt.
  // Si el token es inválido o está ausente, lanza UnauthorizedException.
}
