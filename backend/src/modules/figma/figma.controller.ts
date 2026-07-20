import { Controller, Post, Body } from "@nestjs/common";
import { ApiTags, ApiOperation }  from "@nestjs/swagger";
import { IsUrl, IsString }        from "class-validator";
import { FigmaService }           from "./figma.service";

class FetchMetadataDto {
  @IsUrl()
  url: string;
}

class ValidateUrlDto {
  @IsString()
  url: string;
}

@ApiTags("figma")
@Controller("figma")
export class FigmaController {
  constructor(private readonly figma: FigmaService) {}

  @Post("metadata")
  @ApiOperation({ summary: "Fetch Figma file metadata and frames" })
  fetchMetadata(@Body() dto: FetchMetadataDto) {
    return this.figma.fetchMetadata(dto.url);
  }

  @Post("validate")
  @ApiOperation({ summary: "Validate a Figma URL without fetching" })
  validateUrl(@Body() dto: ValidateUrlDto) {
    return this.figma.validateUrl(dto.url);
  }
}
