"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var GenerationGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerationGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const common_1 = require("@nestjs/common");
const socket_io_1 = require("socket.io");
const event_emitter_1 = require("@nestjs/event-emitter");
let GenerationGateway = GenerationGateway_1 = class GenerationGateway {
    constructor() {
        this.logger = new common_1.Logger(GenerationGateway_1.name);
        this.rooms = new Map();
    }
    handleConnection(client) {
        this.logger.debug(`Client connected: ${client.id}`);
    }
    handleDisconnect(client) {
        this.logger.debug(`Client disconnected: ${client.id}`);
        for (const [genId, sockets] of this.rooms.entries()) {
            sockets.delete(client.id);
            if (sockets.size === 0)
                this.rooms.delete(genId);
        }
    }
    handleSubscribe(data, client) {
        const { generationId } = data;
        client.join(generationId);
        if (!this.rooms.has(generationId)) {
            this.rooms.set(generationId, new Set());
        }
        this.rooms.get(generationId).add(client.id);
        this.logger.debug(`Client ${client.id} subscribed to generation ${generationId}`);
        return { event: "subscribed", data: { generationId } };
    }
    handleUnsubscribe(data, client) {
        const { generationId } = data;
        client.leave(generationId);
        this.rooms.get(generationId)?.delete(client.id);
        return { event: "unsubscribed", data: { generationId } };
    }
    emitProgress(event) {
        this.server
            .to(event.generationId)
            .emit("progress", event);
    }
    onGenerationProgress(event) {
        this.emitProgress(event);
    }
};
exports.GenerationGateway = GenerationGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], GenerationGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)("subscribe"),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], GenerationGateway.prototype, "handleSubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)("unsubscribe"),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], GenerationGateway.prototype, "handleUnsubscribe", null);
__decorate([
    (0, event_emitter_1.OnEvent)("generation.progress"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], GenerationGateway.prototype, "onGenerationProgress", null);
exports.GenerationGateway = GenerationGateway = GenerationGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: "/generation",
        cors: {
            origin: ["http://localhost:3000", "https://figma2code.ai"],
            credentials: true,
        },
    })
], GenerationGateway);
//# sourceMappingURL=generation.gateway.js.map