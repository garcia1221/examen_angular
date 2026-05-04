// ============================================================
// AuthModule — Módulo de autenticación
// Configura JwtModule con el secreto y expiración del .env
// Registra JwtStrategy como provider para que Passport lo use
// ============================================================

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';

const jwtExpiresIn = process.env.JWT_EXPIRES_IN ?? '8h';

@Module({
  imports: [
    // PassportModule con la estrategia por defecto 'jwt'
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // JwtModule configurado con variables de entorno
    // El secreto NUNCA debe estar hardcodeado en el código
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'fallback_secret',
      signOptions: {
        expiresIn: jwtExpiresIn as any,
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy, // Registrar la estrategia JWT para que Passport la encuentre
  ],
  exports: [
    JwtModule,       // Exportar para usar JwtService en otros módulos
    PassportModule,  // Exportar para usar guards en otros módulos
  ],
})
export class AuthModule {}
