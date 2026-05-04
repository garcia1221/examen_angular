"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListaEsperaController = void 0;
const common_1 = require("@nestjs/common");
const lista_espera_service_1 = require("./lista-espera.service");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const tenant_guard_1 = require("../common/guards/tenant.guard");
let ListaEsperaController = class ListaEsperaController {
    listaEsperaService;
    constructor(listaEsperaService) {
        this.listaEsperaService = listaEsperaService;
    }
    async obtenerLista(req, franjaId, sucursalId) {
        if (!franjaId) {
            throw new common_1.BadRequestException('El parámetro franjaId es requerido');
        }
        return this.listaEsperaService.obtenerLista(franjaId, req.tenantId, sucursalId);
    }
};
exports.ListaEsperaController = ListaEsperaController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('franjaId')),
    __param(2, (0, common_1.Query)('sucursalId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ListaEsperaController.prototype, "obtenerLista", null);
exports.ListaEsperaController = ListaEsperaController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard),
    (0, common_1.Controller)('lista-espera'),
    __metadata("design:paramtypes", [lista_espera_service_1.ListaEsperaService])
], ListaEsperaController);
//# sourceMappingURL=lista-espera.controller.js.map