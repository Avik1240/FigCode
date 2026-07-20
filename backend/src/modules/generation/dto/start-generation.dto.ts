import { IsString, IsUrl, IsOptional, ValidateNested, IsObject } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional }                      from "@nestjs/swagger";

export class TechStackDto {
  @ApiProperty({ example: "react" })
  @IsString()
  framework: string;

  @ApiProperty({ example: "tailwind" })
  @IsString()
  styling: string;

  @ApiProperty({ example: "framer-motion" })
  @IsString()
  animation: string;

  @ApiProperty({ example: "lucide" })
  @IsString()
  icons: string;

  @ApiPropertyOptional({ example: "recharts" })
  @IsOptional()
  @IsString()
  charts?: string;

  @ApiPropertyOptional({ example: "zustand" })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: "react-hook-form" })
  @IsOptional()
  @IsString()
  forms?: string;
}

export class StartGenerationDto {
  @ApiProperty({ example: "https://www.figma.com/file/abc123/My-Design" })
  @IsUrl()
  figmaUrl: string;

  @ApiProperty({ type: TechStackDto })
  @ValidateNested()
  @Type(() => TechStackDto)
  stack: TechStackDto;

  @ApiPropertyOptional({ description: "Component options flags" })
  @IsOptional()
  @IsObject()
  options?: Record<string, boolean>;

  @ApiPropertyOptional({ description: "Custom instructions for the AI" })
  @IsOptional()
  @IsString()
  prompt?: string;

  @ApiPropertyOptional({ description: "Pre-fetched Figma metadata (skips redundant API call)" })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
