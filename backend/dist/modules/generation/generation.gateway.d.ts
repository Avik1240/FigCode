import { OnGatewayConnection, OnGatewayDisconnect } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
export interface GenerationProgressEvent {
    generationId: string;
    stage: string;
    progress: number;
    message: string;
}
export declare class GenerationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private readonly logger;
    private rooms;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleSubscribe(data: {
        generationId: string;
    }, client: Socket): {
        event: string;
        data: {
            generationId: string;
        };
    };
    handleUnsubscribe(data: {
        generationId: string;
    }, client: Socket): {
        event: string;
        data: {
            generationId: string;
        };
    };
    emitProgress(event: GenerationProgressEvent): void;
    onGenerationProgress(event: GenerationProgressEvent): void;
}
