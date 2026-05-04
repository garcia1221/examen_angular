import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        usuario: object;
    }>;
    perfil(req: any): Promise<{
        id: string;
        nombre: string;
        createdAt: Date;
        tenantId: string;
        sucursalId: string | null;
        email: string;
        rol: import("@prisma/client").$Enums.RolUsuario;
    } | null>;
}
