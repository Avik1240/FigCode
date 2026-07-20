import {
  WebSocketGateway, WebSocketServer,
  SubscribeMessage, MessageBody, ConnectedSocket,
  OnGatewayConnection, OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Logger }      from "@nestjs/common";
import { Server, Socket } from "socket.io";
import { OnEvent }     from "@nestjs/event-emitter";

export interface GenerationProgressEvent {
  generationId: string;
  stage:        string;
  progress:     number;
  message:      string;
}

@WebSocketGateway({
  namespace: "/generation",
  cors: {
    origin:      ["http://localhost:3000", "https://figma2code.ai"],
    credentials: true,
  },
})
export class GenerationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(GenerationGateway.name);

  /* A map of generationId → Set of socketIds watching it */
  private rooms = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
    // Clean up room membership
    for (const [genId, sockets] of this.rooms.entries()) {
      sockets.delete(client.id);
      if (sockets.size === 0) this.rooms.delete(genId);
    }
  }

  /* Client subscribes to a specific generation */
  @SubscribeMessage("subscribe")
  handleSubscribe(
    @MessageBody()    data:   { generationId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { generationId } = data;
    client.join(generationId);

    if (!this.rooms.has(generationId)) {
      this.rooms.set(generationId, new Set());
    }
    this.rooms.get(generationId)!.add(client.id);

    this.logger.debug(`Client ${client.id} subscribed to generation ${generationId}`);
    return { event: "subscribed", data: { generationId } };
  }

  /* Client unsubscribes */
  @SubscribeMessage("unsubscribe")
  handleUnsubscribe(
    @MessageBody()    data:   { generationId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { generationId } = data;
    client.leave(generationId);
    this.rooms.get(generationId)?.delete(client.id);
    return { event: "unsubscribed", data: { generationId } };
  }

  /* Called by the processor via EventEmitter or directly */
  emitProgress(event: GenerationProgressEvent) {
    this.server
      .to(event.generationId)
      .emit("progress", event);
  }

  @OnEvent("generation.progress")
  onGenerationProgress(event: GenerationProgressEvent) {
    this.emitProgress(event);
  }
}
