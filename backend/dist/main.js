"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const platform_socket_io_1 = require("@nestjs/platform-socket.io");
const compression = require("compression");
const helmet_1 = require("helmet");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: ["error", "warn", "log"],
        cors: {
            origin: [
                process.env.FRONTEND_URL ?? "http://localhost:3000",
                "https://figma2code.ai",
            ],
            credentials: true,
        },
    });
    const config = app.get(config_1.ConfigService);
    app.use((0, helmet_1.default)({ contentSecurityPolicy: false }));
    app.use(compression());
    app.useWebSocketAdapter(new platform_socket_io_1.IoAdapter(app));
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    const swaggerDoc = new swagger_1.DocumentBuilder()
        .setTitle("Figma2Code AI API")
        .setDescription("Production API for Figma-to-code generation")
        .setVersion("1.0.0")
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerDoc);
    swagger_1.SwaggerModule.setup("api/docs", app, document);
    const port = config.get("PORT") ?? 3001;
    await app.listen(port);
    console.log(`🚀 Figma2Code API running on: http://localhost:${port}`);
    console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map