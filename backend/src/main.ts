import { NestFactory }        from "@nestjs/core";
import { ValidationPipe }     from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ConfigService }      from "@nestjs/config";
import { IoAdapter }          from "@nestjs/platform-socket.io";
import * as compression        from "compression";
import helmet                 from "helmet";
import { AppModule }          from "./app.module";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ["error", "warn", "log"],
    cors: {
      origin: [
        process.env.FRONTEND_URL ?? "http://localhost:3000",
        "https://figma2code.ai",
      ],
      credentials: true,
    },
  });

  const config = app.get(ConfigService);

  // Security
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(compression());

  // WebSocket
  app.useWebSocketAdapter(new IoAdapter(app));

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:            true,
      forbidNonWhitelisted: true,
      transform:            true,
      transformOptions:     { enableImplicitConversion: true },
    })
  );

  // Exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger docs
  const swaggerDoc = new DocumentBuilder()
    .setTitle("Figma2Code AI API")
    .setDescription("Production API for Figma-to-code generation")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerDoc);
  SwaggerModule.setup("api/docs", app, document);

  const port = config.get<number>("PORT") ?? 3001;
  await app.listen(port);
  console.log(`🚀 Figma2Code API running on: http://localhost:${port}`);
  console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();
