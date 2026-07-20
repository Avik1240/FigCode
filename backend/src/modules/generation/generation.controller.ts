import {
  Controller, Post, Get, Param, Body, Res,
  UseGuards, HttpCode, HttpStatus, StreamableFile,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation }     from "@nestjs/swagger";
import { Response }                                  from "express";
import { GenerationService }                         from "./generation.service";
import { StartGenerationDto }                        from "./dto/start-generation.dto";
import { RegenerateSectionDto }                      from "./dto/regenerate-section.dto";
import { ExportGithubDto }                           from "./dto/export-github.dto";
import { JwtAuthGuard }                              from "../auth/guards/jwt-auth.guard";
import { CurrentUser }                               from "../../common/decorators/current-user.decorator";
import type { User }                                 from "@prisma/client";

@ApiTags("generation")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("generation")
export class GenerationController {
  constructor(private readonly service: GenerationService) {}

  @Post("start")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Start a new code generation job" })
  async start(@Body() dto: StartGenerationDto, @CurrentUser() user: User) {
    return this.service.start(dto, user.id);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get generation status and result" })
  async getStatus(@Param("id") id: string, @CurrentUser() user: User) {
    return this.service.getStatus(id, user.id);
  }

  @Get(":id/files")
  @ApiOperation({ summary: "Get all generated files" })
  async getFiles(@Param("id") id: string, @CurrentUser() user: User) {
    return this.service.getFiles(id, user.id);
  }

  @Get(":id/download")
  @ApiOperation({ summary: "Download the project as a ZIP archive" })
  async download(
    @Param("id") id: string,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { stream, filename } = await this.service.getDownloadStream(id, user.id);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return new StreamableFile(stream);
  }

  @Post(":id/regenerate")
  @ApiOperation({ summary: "Regenerate a specific section with new instructions" })
  async regenerate(
    @Param("id") id: string,
    @Body() dto: RegenerateSectionDto,
    @CurrentUser() user: User,
  ) {
    return this.service.regenerateSection(id, dto, user.id);
  }

  @Post(":id/github")
  @ApiOperation({ summary: "Export project to a GitHub repository" })
  async exportGithub(
    @Param("id") id: string,
    @Body() dto: ExportGithubDto,
    @CurrentUser() user: User,
  ) {
    return this.service.exportToGithub(id, dto, user.id);
  }
}
