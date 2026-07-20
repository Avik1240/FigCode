"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const bullmq_1 = require("@nestjs/bullmq");
const auth_module_1 = require("./modules/auth/auth.module");
const figma_module_1 = require("./modules/figma/figma.module");
const generation_module_1 = require("./modules/generation/generation.module");
const projects_module_1 = require("./modules/projects/projects.module");
const ai_module_1 = require("./modules/ai/ai.module");
const users_module_1 = require("./modules/users/users.module");
const database_module_1 = require("./common/database/database.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true, envFilePath: ".env" }),
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 30 }]),
            bullmq_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (cfg) => {
                    const host = cfg.get("REDIS_HOST", "localhost");
                    const port = Number(cfg.get("REDIS_PORT") ?? 6379);
                    const password = cfg.get("REDIS_PASSWORD");
                    const isRemote = host !== "localhost" && host !== "127.0.0.1";
                    const connection = { host, port, password };
                    if (isRemote)
                        connection["tls"] = { rejectUnauthorized: false };
                    return { connection };
                },
            }),
            database_module_1.DatabaseModule,
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            figma_module_1.FigmaModule,
            generation_module_1.GenerationModule,
            projects_module_1.ProjectsModule,
            ai_module_1.AiModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map