"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListaEsperaModule = void 0;
const common_1 = require("@nestjs/common");
const lista_espera_controller_1 = require("./lista-espera.controller");
const lista_espera_service_1 = require("./lista-espera.service");
const tenant_guard_1 = require("../common/guards/tenant.guard");
let ListaEsperaModule = class ListaEsperaModule {
};
exports.ListaEsperaModule = ListaEsperaModule;
exports.ListaEsperaModule = ListaEsperaModule = __decorate([
    (0, common_1.Module)({
        controllers: [lista_espera_controller_1.ListaEsperaController],
        providers: [
            lista_espera_service_1.ListaEsperaService,
            tenant_guard_1.TenantGuard,
        ],
        exports: [lista_espera_service_1.ListaEsperaService],
    })
], ListaEsperaModule);
//# sourceMappingURL=lista-espera.module.js.map