// ============================================================
// JwtStrategy — Estrategia Passport para validación de JWT
// Extrae el token del header Authorization: Bearer <token>
// y valida su firma usando JWT_SECRET del entorno.
// El payload resultante se adjunta a request.user.
// ============================================================

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // Extraer el token del header Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Rechazar tokens expirados automáticamente
      ignoreExpiration: false,
      // Secret para verificar la firma del token
      secretOrKey: process.env.JWT_SECRET ?? 'fallback_secret',
    });
  }

  // Este método se llama automáticamente si el token es válido.
  // El valor retornado se asigna a request.user en cada request.
  async validate(payload: JwtPayload) {
    // Verificar que el payload tiene los campos mínimos necesarios
    if (!payload.sub || !payload.tenantId) {
      throw new UnauthorizedException('Token inválido: faltan campos requeridos');
    }

    // Retornar el usuario resumido que se adjuntará al request
    return {
      id: payload.sub,
      email: payload.email,
      tenantId: payload.tenantId,
      sucursalId: payload.sucursalId,
      rol: payload.rol,
    };
  }
}
