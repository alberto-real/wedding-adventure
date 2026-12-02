import { AppGateway } from './app.gateway';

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
});
