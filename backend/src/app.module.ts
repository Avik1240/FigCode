import { Module }           from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule }  from "@nestjs/throttler";
import { BullModule }       from "@nestjs/bullmq";
import { AuthModule }       from "./modules/auth/auth.module";
import { FigmaModule }      from "./modules/figma/figma.module";
import { GenerationModule } from "./modules/generation/generation.module";
import { ProjectsModule }   from "./modules/projects/projects.module";
import { AiModule }         from "./modules/ai/ai.module";
import { UsersModule }      from "./modules/users/users.module";
import { DatabaseModule }   from "./common/database/database.module";

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ".env" }),

    // Rate limiting
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 30 }]),

    // Redis / BullMQ
    BullModule.forRootAsync({
      imports:  [ConfigModule],
      inject:   [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const host     = cfg.get<string>("REDIS_HOST", "localhost");
        const port     = Number(cfg.get("REDIS_PORT") ?? 6379);
        const password = cfg.get<string>("REDIS_PASSWORD");
        const isRemote = host !== "localhost" && host !== "127.0.0.1";

        // Upstash and other hosted Redis providers require TLS
        const connection: Record<string, unknown> = { host, port, password };
        if (isRemote) connection["tls"] = { rejectUnauthorized: false };

        return { connection };
      },
    }),

    // Feature modules
    DatabaseModule,
    UsersModule,
    AuthModule,
    FigmaModule,
    GenerationModule,
    ProjectsModule,
    AiModule,
  ],
})
export class AppModule {}
