import { getBackendUrl } from './backend-url';

describe('getBackendUrl', () => {
  it('uses port 3000 on localhost', () => {
    expect(
      getBackendUrl({ hostname: 'localhost', protocol: 'http:', origin: 'http://localhost:4200' }),
    ).toBe('http://localhost:3000');
  });

  it('uses port 3000 on an IP address', () => {
    expect(
      getBackendUrl({ hostname: '192.168.1.20', protocol: 'http:', origin: 'http://192.168.1.20:4200' }),
    ).toBe('http://192.168.1.20:3000');
  });

  it('uses the same origin on any other host', () => {
    expect(
      getBackendUrl({
        hostname: 'adventures.albertoreal.com',
        protocol: 'https:',
        origin: 'https://adventures.albertoreal.com',
      }),
    ).toBe('https://adventures.albertoreal.com');
  });
});
