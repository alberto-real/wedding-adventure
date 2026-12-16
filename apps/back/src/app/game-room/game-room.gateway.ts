import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GameRoomStore, GameRoom } from './game-room.store';
import {
  MAX_MESSAGE_BYTES,
  MAX_ROOMS,
  ROOM_ID_ALPHABET,
  ROOM_ID_LENGTH,
} from './game-room.constants';
import {
  isValidGameEvent,
  isValidGameType,
  isValidRoomId,
  sanitizePlayerName,
} from './game-room.validation';

const isProduction = process.env.NODE_ENV === 'production';
const corsOrigin = process.env.CORS_ORIGIN;

/** Configurable inactivity timeout in ms (default: 60 seconds) */
const ROOM_INACTIVITY_TIMEOUT_MS = parseInt(
  process.env.ROOM_INACTIVITY_TIMEOUT_MS ?? '60000',
  10,
);
const MAX_PLAYERS_PER_ROOM = 2;

// maxHttpBufferSize is a server-level option: Nest creates the shared default-port
// Server from the first registered gateway, so every gateway must set it (this is the only one).
@WebSocketGateway({
  namespace: '/game',
  maxHttpBufferSize: MAX_MESSAGE_BYTES,
  cors: isProduction
    ? (corsOrigin ? { origin: corsOrigin.split(',') } : false)
    : { origin: true },
})
export class GameRoomGateway implements OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(private readonly store: GameRoomStore) {}

  handleDisconnect(client: Socket) {
    for (const [roomId, room] of this.store.entries()) {
      const playerIndex = room.players.findIndex(
        (p) => p.socketId === client.id,
      );
      if (playerIndex !== -1) {
        const player = room.players[playerIndex];
        room.players.splice(playerIndex, 1);
        this.server.to(roomId).emit('player-left', {
          playerName: player.name,
          players: room.players.map((p) => p.name),
        });

        if (room.players.length === 0) {
          this.destroyRoom(roomId);
        } else {
          this.resetInactivityTimer(roomId);
        }
      }
    }
  }

  @SubscribeMessage('create-room')
  handleCreateRoom(
    @MessageBody() data: { gameType: string; playerName: string } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const playerName = sanitizePlayerName(data?.playerName);
    if (!playerName || !isValidGameType(data?.gameType)) {
      client.emit('room-error', { message: 'INVALID_INPUT' });
      return;
    }

    for (const room of this.store.values()) {
      if (room.players.some((p) => p.socketId === client.id)) {
        client.emit('room-error', { message: 'ALREADY_IN_ROOM' });
        return;
      }
    }

    if (this.store.size >= MAX_ROOMS) {
      client.emit('room-error', { message: 'SERVER_BUSY' });
      return;
    }

    const roomId = this.generateRoomId();
    const room: GameRoom = {
      id: roomId,
      gameType: data.gameType,
      players: [{ socketId: client.id, name: playerName }],
      readyPlayers: new Set(),
      inactivityTimer: null,
      createdAt: Date.now(),
    };

    this.store.set(roomId, room);
    client.join(roomId);
    this.resetInactivityTimer(roomId);

    client.emit('room-created', {
      roomId,
      players: [playerName],
    });
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(
    @MessageBody() data: { roomId: string; playerName: string } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const roomId = data?.roomId;
    const room = isValidRoomId(roomId) ? this.store.get(roomId) : undefined;

    if (!room) {
      client.emit('room-error', { message: 'ROOM_NOT_FOUND' });
      return;
    }

    const playerName = sanitizePlayerName(data?.playerName);
    if (!playerName) {
      client.emit('room-error', { message: 'INVALID_INPUT' });
      return;
    }

    if (room.players.length >= MAX_PLAYERS_PER_ROOM) {
      client.emit('room-error', { message: 'ROOM_FULL' });
      return;
    }

    if (room.players.some((p) => p.socketId === client.id)) {
      client.emit('room-error', { message: 'ALREADY_IN_ROOM' });
      return;
    }

    room.players.push({ socketId: client.id, name: playerName });
    client.join(room.id);
    this.resetInactivityTimer(room.id);

    this.server.to(room.id).emit('player-joined', {
      playerName,
      players: room.players.map((p) => p.name),
    });
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(
    @MessageBody() data: { roomId: string } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const room = this.getRoom(data?.roomId);
    if (!room) return;

    const playerIndex = room.players.findIndex(
      (p) => p.socketId === client.id,
    );
    if (playerIndex === -1) return;

    const player = room.players[playerIndex];
    room.players.splice(playerIndex, 1);
    client.leave(room.id);

    this.server.to(room.id).emit('player-left', {
      playerName: player.name,
      players: room.players.map((p) => p.name),
    });

    if (room.players.length === 0) {
      this.destroyRoom(room.id);
    } else {
      this.resetInactivityTimer(room.id);
    }
  }

  @SubscribeMessage('room-activity')
  handleRoomActivity(
    @MessageBody() data: { roomId: string } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const room = this.getRoom(data?.roomId);
    if (!room) return;
    if (!room.players.some((p) => p.socketId === client.id)) return;

    this.resetInactivityTimer(room.id);
  }

  @SubscribeMessage('player-ready')
  handlePlayerReady(
    @MessageBody() data: { roomId: string } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const room = this.getRoom(data?.roomId);
    if (!room) return;
    const player = room.players.find((p) => p.socketId === client.id);
    if (!player) return;

    room.readyPlayers.add(player.name);
    this.resetInactivityTimer(room.id);

    this.server.to(room.id).emit('player-ready', {
      playerName: player.name,
      readyPlayers: Array.from(room.readyPlayers),
    });

    if (room.readyPlayers.size >= MAX_PLAYERS_PER_ROOM && room.players.length >= MAX_PLAYERS_PER_ROOM) {
      this.server.to(room.id).emit('game-start');
      room.readyPlayers.clear();
    }
  }

  @SubscribeMessage('reset-game')
  handleResetGame(
    @MessageBody() data: { roomId: string } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const room = this.getRoom(data?.roomId);
    if (!room) return;
    if (!room.players.some((p) => p.socketId === client.id)) return;

    room.readyPlayers.clear();
    this.resetInactivityTimer(room.id);
    this.server.to(room.id).emit('game-reset', {
      roomId: room.id,
      gameType: room.gameType,
    });
  }

  @SubscribeMessage('game-event')
  handleGameEvent(
    @MessageBody()
    data: { roomId: string; event: string; payload: unknown } | undefined,
    @ConnectedSocket() client: Socket,
  ) {
    const room = this.getRoom(data?.roomId);
    if (!room) return;
    if (!room.players.some((p) => p.socketId === client.id)) return;
    if (!isValidGameEvent(data?.event, data?.payload)) return;

    this.resetInactivityTimer(room.id);

    this.server.to(room.id).emit('game-event', {
      event: data?.event,
      payload: data?.payload,
      from: room.players.find((p) => p.socketId === client.id)?.name,
    });
  }

  private getRoom(roomId: unknown): GameRoom | undefined {
    return isValidRoomId(roomId) ? this.store.get(roomId) : undefined;
  }

  forceCloseRoom(roomId: string): boolean {
    const room = this.store.get(roomId);
    if (!room) return false;

    this.server.to(roomId).emit('room-closed', { reason: 'ADMIN_CLOSED' });
    this.destroyRoom(roomId);
    return true;
  }

  private resetInactivityTimer(roomId: string) {
    const room = this.store.get(roomId);
    if (!room) return;

    if (room.inactivityTimer) {
      clearTimeout(room.inactivityTimer);
    }

    room.inactivityTimer = setTimeout(() => {
      this.server.to(roomId).emit('room-closed', {
        reason: 'INACTIVITY_TIMEOUT',
      });
      this.destroyRoom(roomId);
    }, ROOM_INACTIVITY_TIMEOUT_MS);
  }

  private destroyRoom(roomId: string) {
    const room = this.store.get(roomId);
    if (!room) return;

    if (room.inactivityTimer) {
      clearTimeout(room.inactivityTimer);
    }

    for (const player of room.players) {
      const socket = this.server.sockets.sockets.get(player.socketId);
      socket?.leave(roomId);
    }

    this.store.delete(roomId);
  }

  private generateRoomId(): string {
    let result = '';
    for (let i = 0; i < ROOM_ID_LENGTH; i++) {
      result += ROOM_ID_ALPHABET.charAt(
        Math.floor(Math.random() * ROOM_ID_ALPHABET.length),
      );
    }
    return this.store.has(result) ? this.generateRoomId() : result;
  }
}
