import { GATEWAY_OPTIONS } from '@nestjs/websockets/constants';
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
    it('should broadcast the received message to all clients', () => {
      gateway.handleMessage('hello');

      expect(mockServer.emit).toHaveBeenCalledWith(
        'message',
        'Server received: hello',
      );
    });
  });

  it('limits the socket.io buffer size', () => {
    const options = Reflect.getMetadata(GATEWAY_OPTIONS, AppGateway);
    expect(options.maxHttpBufferSize).toBe(MAX_MESSAGE_BYTES);
  });
});
