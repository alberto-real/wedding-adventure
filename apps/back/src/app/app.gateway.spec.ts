import { GATEWAY_OPTIONS } from '@nestjs/websockets/constants';
import type { Socket } from 'socket.io';
import { AppGateway } from './app.gateway';
import { MAX_MESSAGE_BYTES } from './game-room/game-room.constants';

describe('AppGateway', () => {
  let gateway: AppGateway;
  let mockServer: { emit: jest.Mock };

  beforeEach(() => {
    gateway = new AppGateway();
    mockServer = { emit: jest.fn() };
    (gateway as unknown as { server: typeof mockServer }).server = mockServer;
  });

  describe('handleMessage', () => {
    it('should reply only to the sender and never broadcast', () => {
      const client = { emit: jest.fn() };

      gateway.handleMessage('hello', client as unknown as Socket);

      expect(client.emit).toHaveBeenCalledWith(
        'message',
        'Server received: hello',
      );
      expect(mockServer.emit).not.toHaveBeenCalled();
    });
  });

  it('limits the socket.io buffer size', () => {
    const options = Reflect.getMetadata(GATEWAY_OPTIONS, AppGateway);
    expect(options.maxHttpBufferSize).toBe(MAX_MESSAGE_BYTES);
  });
});
