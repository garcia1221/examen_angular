// ============================================================
// JwtPayload — Interfaz del payload contenido en el JWT
// Estos campos se incluyen al firmar el token en AuthService
// y se extraen en JwtStrategy para construir el request.user
// ============================================================

export interface JwtPayload {
  sub: string;         // ID del usuario (subject estándar JWT)
  email: string;       // Email del usuario
  tenantId: string;    // Tenant al que pertenece (clave para multitenant)
  sucursalId: string | null; // Sucursal del usuario (null si es ADMIN)
  rol: string;         // Rol: ADMIN | GERENTE | HOST
}
