import { IsString, IsOptional } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RegenerateSectionDto {
  @ApiProperty({ example: "Navbar" })
  @IsString()
  section: string;

  @ApiPropertyOptional({ example: "Make the navbar sticky and add a dropdown menu" })
  @IsOptional()
  @IsString()
  prompt?: string;
}
