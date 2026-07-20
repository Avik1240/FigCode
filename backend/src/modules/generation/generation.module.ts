import { Module }         from "@nestjs/common";
import { BullModule }     from "@nestjs/bullmq";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { DatabaseModule } from "../../common/database/database.module";
import { FigmaModule }    from "../figma/figma.module";
import { AiModule }       from "../ai/ai.module";
import { GenerationController } from "./generation.controller";
import { GenerationService }    from "./generation.service";
import { GenerationProcessor }  from "./generation.processor";
import { GenerationGateway }    from "./generation.gateway";
import { StorageService }       from "./storage.service";

@Module({
  imports: [
    BullModule.registerQueue({
      name: "generation",
      defaultJobOptions: {
        attempts: 1,      // no auto-retry — each job runs exactly once
        removeOnComplete: 100,
        removeOnFail:     100,
      },
    }),
    EventEmitterModule.forRoot(),
    DatabaseModule,
    FigmaModule,
    AiModule,
  ],
  controllers: [GenerationController],
  providers:     [
    GenerationService,
    GenerationProcessor,
    GenerationGateway,
    StorageService,
  ],
  exports: [GenerationService, StorageService],
})
export class GenerationModule {}
