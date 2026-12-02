import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { io, type Socket } from 'socket.io-client';
import { AppModule } from './app.module';
import { MAX_MESSAGE_BYTES } from './game-room/game-room.constants';

describe('socket.io message size limit (real server)', () => {
  let app: INestApplication;
  let url: string;
  let socket: Socket;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useWebSocketAdapter(new IoAdapter(app));
    await app.listen(0, '127.0.0.1');
    url = (await app.getUrl()).replace('[::1]', '127.0.0.1');
  });

  afterEach(() => {
    socket?.disconnect();
  });

  afterAll(async () => {
    await app.close();
  });

  it('disconnects a client that sends a message above MAX_MESSAGE_BYTES', async () => {
    socket = io(`${url}/game`, { transports: ['websocket'] });
    await new Promise<void>((resolve, reject) => {
      socket.on('connect', () => resolve());
      socket.on('connect_error', reject);
    });

    const closed = new Promise<string>((resolve) =>
      socket.on('disconnect', (reason) => resolve(reason)),
    );
    socket.emit('game-event', {
      roomId: 'ABC234',
      event: 'e',
      payload: 'x'.repeat(MAX_MESSAGE_BYTES * 2),
    });

    await expect(closed).resolves.toBeDefined();
  });
});
