import {
  Controller, Get, Delete, Param, Query,
  UseGuards, ParseIntPipe, DefaultValuePipe,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from "@nestjs/swagger";
import { ProjectsService } from "./projects.service";
import { JwtAuthGuard }    from "../auth/guards/jwt-auth.guard";
import { CurrentUser }     from "../../common/decorators/current-user.decorator";
import type { User }       from "@prisma/client";

@ApiTags("projects")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("projects")
export class ProjectsController {
  constructor(private readonly service: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: "List user projects" })
  @ApiQuery({ name: "page",  required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  list(
    @CurrentUser() user: User,
    @Query("page",  new DefaultValuePipe(1),  ParseIntPipe) page:  number,
    @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.service.list(user.id, page, limit);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single project with generation history" })
  get(@Param("id") id: string, @CurrentUser() user: User) {
    return this.service.get(id, user.id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a project" })
  delete(@Param("id") id: string, @CurrentUser() user: User) {
    return this.service.delete(id, user.id);
  }

  @Get(":id/versions")
  @ApiOperation({ summary: "List project versions" })
  versions(@Param("id") id: string, @CurrentUser() user: User) {
    return this.service.getVersions(id, user.id);
  }
}
