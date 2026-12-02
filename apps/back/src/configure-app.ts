import express from 'express';
import { ExpressAdapter } from '@nestjs/platform-express';

/**
 * Express adapter with case-sensitive routing so `/back/ADMIN/*` never aliases
 * `/back/admin/*`. It must be set before Express creates its router, so it
 * cannot be applied on the already-created Nest application.
 */
export function createHttpAdapter(): ExpressAdapter {
  const server = express();
  server.set('case sensitive routing', true);
  return new ExpressAdapter(server);
}
