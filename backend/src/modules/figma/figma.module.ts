import { Module }          from "@nestjs/common";
import { FigmaService }    from "./figma.service";
import { FigmaController } from "./figma.controller";

@Module({
  controllers: [FigmaController],
  providers:   [FigmaService],
  exports:     [FigmaService],
})
export class FigmaModule {}
