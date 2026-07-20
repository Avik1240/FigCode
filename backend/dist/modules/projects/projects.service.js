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
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/database/prisma.service");
let ProjectsService = class ProjectsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async list(userId, page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const [total, items] = await Promise.all([
            this.prisma.project.count({ where: { userId } }),
            this.prisma.project.findMany({
                where: { userId },
                skip,
                take: limit,
                orderBy: { updatedAt: "desc" },
                include: {
                    generations: {
                        take: 1,
                        orderBy: { createdAt: "desc" },
                        select: { id: true, status: true, downloadUrl: true, completedAt: true },
                    },
                },
            }),
        ]);
        return {
            data: items,
            meta: { total, page, limit, pages: Math.ceil(total / limit) },
        };
    }
    async get(id, userId) {
        const project = await this.prisma.project.findUnique({
            where: { id },
            include: {
                generations: {
                    orderBy: { createdAt: "desc" },
                    select: {
                        id: true, status: true, downloadUrl: true,
                        inputTokens: true, outputTokens: true, costUsd: true,
                        createdAt: true, completedAt: true,
                    },
                },
            },
        });
        if (!project)
            throw new common_1.NotFoundException("Project not found");
        if (project.userId !== userId)
            throw new common_1.ForbiddenException("Access denied");
        return project;
    }
    async delete(id, userId) {
        const project = await this.prisma.project.findUnique({ where: { id } });
        if (!project)
            throw new common_1.NotFoundException("Project not found");
        if (project.userId !== userId)
            throw new common_1.ForbiddenException("Access denied");
        await this.prisma.project.delete({ where: { id } });
        return { message: "Project deleted" };
    }
    async getVersions(id, userId) {
        const project = await this.prisma.project.findUnique({ where: { id } });
        if (!project)
            throw new common_1.NotFoundException("Project not found");
        if (project.userId !== userId)
            throw new common_1.ForbiddenException("Access denied");
        return this.prisma.projectVersion.findMany({
            where: { projectId: id },
            orderBy: { createdAt: "desc" },
        });
    }
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map