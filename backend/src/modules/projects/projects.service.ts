import {
  Injectable, NotFoundException, ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../../common/database/prisma.service";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, page = 1, limit = 10) {
    const skip  = (page - 1) * limit;
    const [total, items] = await Promise.all([
      this.prisma.project.count({ where: { userId } }),
      this.prisma.project.findMany({
        where:   { userId },
        skip,
        take:    limit,
        orderBy: { updatedAt: "desc" },
        include: {
          generations: {
            take:    1,
            orderBy: { createdAt: "desc" },
            select:  { id: true, status: true, downloadUrl: true, completedAt: true },
          },
        },
      }),
    ]);

    return {
      data: items,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async get(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({
      where:   { id },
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

    if (!project)              throw new NotFoundException("Project not found");
    if (project.userId !== userId) throw new ForbiddenException("Access denied");

    return project;
  }

  async delete(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project)              throw new NotFoundException("Project not found");
    if (project.userId !== userId) throw new ForbiddenException("Access denied");

    await this.prisma.project.delete({ where: { id } });
    return { message: "Project deleted" };
  }

  async getVersions(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project)              throw new NotFoundException("Project not found");
    if (project.userId !== userId) throw new ForbiddenException("Access denied");

    return this.prisma.projectVersion.findMany({
      where:   { projectId: id },
      orderBy: { createdAt: "desc" },
    });
  }
}
