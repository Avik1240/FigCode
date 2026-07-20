"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerationModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const event_emitter_1 = require("@nestjs/event-emitter");
const database_module_1 = require("../../common/database/database.module");
const figma_module_1 = require("../figma/figma.module");
const ai_module_1 = require("../ai/ai.module");
const generation_controller_1 = require("./generation.controller");
const generation_service_1 = require("./generation.service");
const generation_processor_1 = require("./generation.processor");
const generation_gateway_1 = require("./generation.gateway");
const storage_service_1 = require("./storage.service");
let GenerationModule = class GenerationModule {
};
exports.GenerationModule = GenerationModule;
exports.GenerationModule = GenerationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.registerQueue({
                name: "generation",
                defaultJobOptions: {
                    attempts: 1,
                    removeOnComplete: 100,
                    removeOnFail: 100,
                },
            }),
            event_emitter_1.EventEmitterModule.forRoot(),
            database_module_1.DatabaseModule,
            figma_module_1.FigmaModule,
            ai_module_1.AiModule,
        ],
        controllers: [generation_controller_1.GenerationController],
        providers: [
            generation_service_1.GenerationService,
            generation_processor_1.GenerationProcessor,
            generation_gateway_1.GenerationGateway,
            storage_service_1.StorageService,
        ],
        exports: [generation_service_1.GenerationService, storage_service_1.StorageService],
    })
], GenerationModule);
//# sourceMappingURL=generation.module.js.map