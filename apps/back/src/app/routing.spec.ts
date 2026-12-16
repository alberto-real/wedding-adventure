import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { AppModule } from './app.module';
import { createHttpAdapter } from '../configure-app';

describe('case-sensitive routing (real server)', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication(createHttpAdapter());
    app.setGlobalPrefix('back');
    await app.listen(0, '127.0.0.1');
    url = (await app.getUrl()).replace('[::1]', '127.0.0.1');
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves /back/ and /back', async () => {
    expect((await fetch(`${url}/back/`)).status).toBe(200);
    expect((await fetch(`${url}/back`)).status).toBe(200);
  });

  it('serves the lowercase admin route', async () => {
    expect((await fetch(`${url}/back/admin/rooms`)).status).toBe(200);
  });

  it.each(['/back/ADMIN/rooms', '/back/Admin/rooms', '/BACK/admin/rooms'])(
    'answers 404 for case variant %s',
    async (path) => {
      expect((await fetch(`${url}${path}`)).status).toBe(404);
    },
  );
});
