import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        usuario: object;
    }>;
    perfil(usuarioId: string): Promise<{
        id: string;
        nombre: string;
        createdAt: Date;
        tenantId: string;
        sucursalId: string | null;
        email: string;
        rol: import("@prisma/client").$Enums.RolUsuario;
    } | null>;
}
