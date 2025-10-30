import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketServer,
  WebSocketGateway as WSGateway,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AppConfigService } from '../../config/app-config.service';
import type { JWTPayload, RoomJoinData, RoomResponse } from './websocket.types';

@WSGateway({
  cors: {
    origin: '*', // Configure based on frontend URL in production
    credentials: true,
  },
  namespace: '/', // Default namespace
})
export class WebSocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebSocketGateway.name);
  private connectedClients = new Map<string, { userId: string; socketId: string }>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: AppConfigService,
  ) {}

  afterInit() {
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      // Extract token from handshake auth or query
      const token =
        (client.handshake.auth?.token as string | undefined) ||
        (client.handshake.query?.token as string | undefined);

      if (!token || typeof token !== 'string') {
        this.logger.warn(`Connection rejected: No token provided from ${client.id}`);
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = await this.jwtService.verifyAsync<JWTPayload>(token, {
        secret: this.configService.jwt.secret,
      });

      const userId = payload.sub;
      this.connectedClients.set(client.id, { userId, socketId: client.id });

      // Join user-specific room for targeted notifications
      await client.join(`user_${userId}`);

      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Connection failed for ${client.id}:`, errorMessage);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      this.logger.log(`Client disconnected: ${client.id} (User: ${clientData.userId})`);
      this.connectedClients.delete(client.id);
    }
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @MessageBody() data: RoomJoinData,
    @ConnectedSocket() client: Socket,
  ): Promise<RoomResponse> {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      return { success: false, message: 'Unauthorized' };
    }

    await client.join(data.room);
    this.logger.log(`Client ${client.id} joined room: ${data.room}`);
    return { success: true, room: data.room };
  }

  @SubscribeMessage('leave_room')
  async handleLeaveRoom(
    @MessageBody() data: RoomJoinData,
    @ConnectedSocket() client: Socket,
  ): Promise<RoomResponse> {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      return { success: false, message: 'Unauthorized' };
    }

    await client.leave(data.room);
    this.logger.log(`Client ${client.id} left room: ${data.room}`);
    return { success: true, room: data.room };
  }

  // Method to emit events to specific users
  emitToUser(userId: string, event: string, data: unknown): void {
    this.server.to(`user_${userId}`).emit(event, data);
  }

  // Method to emit events to specific rooms
  emitToRoom(room: string, event: string, data: unknown): void {
    this.server.to(room).emit(event, data);
  }

  // Method to broadcast to all connected clients
  broadcast(event: string, data: unknown): void {
    this.server.emit(event, data);
  }

  // Get connected clients count
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  // Get connected users
  getConnectedUsers(): string[] {
    return Array.from(this.connectedClients.values()).map((client) => client.userId);
  }
}
