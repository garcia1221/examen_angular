// ============================================================
// AuthService — Lógica de autenticación
// Responsabilidades:
//   - Validar credenciales del usuario contra la base de datos
//   - Generar el JWT firmado con tenantId, rol y sucursalId
// ============================================================

import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../common/prisma/prisma.service';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // -------------------------------------------------------
  // login — Valida credenciales y retorna un JWT
  // Busca el usuario por email dentro del tenant correcto.
  // Compara la contraseña con bcrypt para evitar timing attacks.
  // -------------------------------------------------------
  async login(loginDto: LoginDto): Promise<{ accessToken: string; usuario: object }> {
    const { email, password } = loginDto;

    // Buscar el usuario por email (sin filtrar por tenant aún,
    // porque el tenant se infiere del usuario encontrado)
    const usuario = await this.prisma.usuario.findFirst({
      where: {
        email,
        activo: true,
      },
      include: {
        tenant: { select: { id: true, nombre: true } },
        sucursal: { select: { id: true, nombre: true } },
      },
    });

    // Usuario no encontrado — respuesta genérica para no revelar si el email existe
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Comparar password con el hash almacenado en la base de datos
    const passwordValido = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordValido) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Construir el payload del JWT con los datos del sistema multitenant
    const payload: JwtPayload = {
      sub: usuario.id,
      email: usuario.email,
      tenantId: usuario.tenantId,
      sucursalId: usuario.sucursalId,
      rol: usuario.rol,
    };

    // Firmar el token con la configuración del JwtModule
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        tenant: usuario.tenant,
        sucursal: usuario.sucursal,
      },
    };
  }

  // -------------------------------------------------------
  // perfil — Retorna los datos del usuario autenticado
  // Útil para que el frontend obtenga info del usuario actual
  // -------------------------------------------------------
  async perfil(usuarioId: string) {
    return this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        tenantId: true,
        sucursalId: true,
        createdAt: true,
      },
    });
  }
}
