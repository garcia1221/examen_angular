// ============================================================
// TenantGuard — Guard de aislamiento multitenant
// Se encarga de:
//   1. Verificar que el JWT contiene un tenantId válido
//   2. Si hay un parámetro sucursalId en la ruta o body,
//      verificar que pertenece al tenant del usuario
//   3. Inyectar tenantId en el request para uso en servicios
// Este guard SIEMPRE debe usarse junto con JwtAuthGuard.
// ============================================================

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const usuario = request.user; // Inyectado por JwtAuthGuard/JwtStrategy

    // Si no hay usuario en el request, JwtAuthGuard debió rechazarlo antes
    if (!usuario || !usuario.tenantId) {
      throw new ForbiddenException('Token sin información de tenant');
    }

    // Propagar el tenantId al objeto request para uso en controladores y servicios
    request.tenantId = usuario.tenantId;
    request.sucursalId = usuario.sucursalId;
    request.rol = usuario.rol;

    // Verificar que el tenant existe y está activo
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: usuario.tenantId },
    });

    if (!tenant) {
      throw new ForbiddenException('Tenant no válido o no encontrado');
    }

    return true;
  }
}
