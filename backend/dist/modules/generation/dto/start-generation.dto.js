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
exports.StartGenerationDto = exports.TechStackDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class TechStackDto {
}
exports.TechStackDto = TechStackDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: "react" }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "framework", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "tailwind" }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "styling", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "framer-motion" }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "animation", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "lucide" }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "icons", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: "recharts" }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "charts", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: "zustand" }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "state", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: "react-hook-form" }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TechStackDto.prototype, "forms", void 0);
class StartGenerationDto {
}
exports.StartGenerationDto = StartGenerationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: "https://www.figma.com/file/abc123/My-Design" }),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], StartGenerationDto.prototype, "figmaUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: TechStackDto }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => TechStackDto),
    __metadata("design:type", TechStackDto)
], StartGenerationDto.prototype, "stack", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: "Component options flags" }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], StartGenerationDto.prototype, "options", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: "Custom instructions for the AI" }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StartGenerationDto.prototype, "prompt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: "Pre-fetched Figma metadata (skips redundant API call)" }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], StartGenerationDto.prototype, "metadata", void 0);
//# sourceMappingURL=start-generation.dto.js.map