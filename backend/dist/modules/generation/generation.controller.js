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
exports.GenerationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const generation_service_1 = require("./generation.service");
const start_generation_dto_1 = require("./dto/start-generation.dto");
const regenerate_section_dto_1 = require("./dto/regenerate-section.dto");
const export_github_dto_1 = require("./dto/export-github.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let GenerationController = class GenerationController {
    constructor(service) {
        this.service = service;
    }
    async start(dto, user) {
        return this.service.start(dto, user.id);
    }
    async getStatus(id, user) {
        return this.service.getStatus(id, user.id);
    }
    async getFiles(id, user) {
        return this.service.getFiles(id, user.id);
    }
    async download(id, user, res) {
        const { stream, filename } = await this.service.getDownloadStream(id, user.id);
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        return new common_1.StreamableFile(stream);
    }
    async regenerate(id, dto, user) {
        return this.service.regenerateSection(id, dto, user.id);
    }
    async exportGithub(id, dto, user) {
        return this.service.exportToGithub(id, dto, user.id);
    }
};
exports.GenerationController = GenerationController;
__decorate([
    (0, common_1.Post)("start"),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: "Start a new code generation job" }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [start_generation_dto_1.StartGenerationDto, Object]),
    __metadata("design:returntype", Promise)
], GenerationController.prototype, "start", null);
__decorate([
    (0, common_1.Get)(":id"),
    (0, swagger_1.ApiOperation)({ summary: "Get generation status and result" }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], GenerationController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Get)(":id/files"),
    (0, swagger_1.ApiOperation)({ summary: "Get all generated files" }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], GenerationController.prototype, "getFiles", null);
__decorate([
    (0, common_1.Get)(":id/download"),
    (0, swagger_1.ApiOperation)({ summary: "Download the project as a ZIP archive" }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], GenerationController.prototype, "download", null);
__decorate([
    (0, common_1.Post)(":id/regenerate"),
    (0, swagger_1.ApiOperation)({ summary: "Regenerate a specific section with new instructions" }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, regenerate_section_dto_1.RegenerateSectionDto, Object]),
    __metadata("design:returntype", Promise)
], GenerationController.prototype, "regenerate", null);
__decorate([
    (0, common_1.Post)(":id/github"),
    (0, swagger_1.ApiOperation)({ summary: "Export project to a GitHub repository" }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, export_github_dto_1.ExportGithubDto, Object]),
    __metadata("design:returntype", Promise)
], GenerationController.prototype, "exportGithub", null);
exports.GenerationController = GenerationController = __decorate([
    (0, swagger_1.ApiTags)("generation"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)("generation"),
    __metadata("design:paramtypes", [generation_service_1.GenerationService])
], GenerationController);
//# sourceMappingURL=generation.controller.js.map