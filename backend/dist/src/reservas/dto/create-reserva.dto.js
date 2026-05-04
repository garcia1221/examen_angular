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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateReservaDto = void 0;
const class_validator_1 = require("class-validator");
class CreateReservaDto {
    franjaId;
    numSillas;
    clienteNombre;
    clienteEmail;
    clienteTelefono;
}
exports.CreateReservaDto = CreateReservaDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'El ID de la franja es requerido' }),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "franjaId", void 0);
__decorate([
    (0, class_validator_1.IsInt)({ message: 'El número de sillas debe ser un entero' }),
    (0, class_validator_1.Min)(1, { message: 'Se requiere al menos 1 silla' }),
    (0, class_validator_1.Max)(50, { message: 'No se pueden reservar más de 50 sillas a la vez' }),
    __metadata("design:type", Number)
], CreateReservaDto.prototype, "numSillas", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'El nombre del cliente es requerido' }),
    (0, class_validator_1.MinLength)(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
    (0, class_validator_1.MaxLength)(100, { message: 'El nombre no puede exceder 100 caracteres' }),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "clienteNombre", void 0);
__decorate([
    (0, class_validator_1.IsEmail)({}, { message: 'El email del cliente no tiene formato válido' }),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "clienteEmail", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "clienteTelefono", void 0);
//# sourceMappingURL=create-reserva.dto.js.map