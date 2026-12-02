import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MAX_MESSAGE_BYTES } from './game-room/game-room.constants';

// In production: CORS is handled by reverse proxy (same-origin) or
// configured via CORS_ORIGIN env var for cross-origin deployments (e.g. Vercel + Railway).
// In development: allow any origin so LAN/WiFi testing works.
const isProduction = process.env.NODE_ENV === 'production';
const corsOrigin = process.env.CORS_ORIGIN;

// maxHttpBufferSize is a server-level option: Nest creates the shared default-port
// Server from the first registered gateway, so it must be set here as well.
@WebSocketGateway({
  maxHttpBufferSize: MAX_MESSAGE_BYTES,
  cors: isProduction
    ? (corsOrigin ? { origin: corsOrigin.split(',') } : false)
    : { origin: true },
})
export class AppGateway {
  @WebSocketServer() server!: Server;

  @SubscribeMessage('message')
  handleMessage(
    @MessageBody() data: string,
    @ConnectedSocket() client: Socket,
  ): void {
    // Reply to the sender only: broadcasting would let anonymous clients amplify traffic.
    client.emit('message', `Server received: ${data}`);
  }
}
