// ============================================================
// AuthController — Endpoints de autenticación
// POST /auth/login  → Retorna JWT
// GET  /auth/perfil → Retorna datos del usuario autenticado
// ============================================================

import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // -------------------------------------------------------
  // POST /auth/login
  // Cuerpo: { email, password }
  // Retorna: { accessToken, usuario }
  // El token incluye tenantId, rol y sucursalId en el payload
  // -------------------------------------------------------
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // -------------------------------------------------------
  // GET /auth/perfil
  // Requiere JWT válido en el header Authorization: Bearer <token>
  // Retorna los datos del usuario autenticado actualmente
  // -------------------------------------------------------
  @UseGuards(JwtAuthGuard)
  @Get('perfil')
  async perfil(@Request() req: any) {
    return this.authService.perfil(req.user.id);
  }
}
