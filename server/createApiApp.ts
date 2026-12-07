import express from 'express';
import { compressionMiddleware } from './compression.ts';
import { jsonSyntaxErrorHandler, securityHeadersMiddleware } from './securityHeaders.ts';
import type { IVaultStore } from './storeTypes.ts';
import { createVaultRouter } from './vaultRoutes.ts';

export const APP_VERSION = '1.3.0';

export function createApiApp(store: IVaultStore, enableCompression: boolean): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  if (enableCompression) app.use(compressionMiddleware);
  app.use(express.json({ limit: '16kb' }));
  app.use(jsonSyntaxErrorHandler);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      version: APP_VERSION,
      storage: store.backend,
      uptimeSec: Math.floor(process.uptime()),
    });
  });

  app.use('/api/vault', createVaultRouter(store));
  app.use('/api', (_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', error: 'API endpoint not found.' });
  });

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled API error:', err);
    if (!res.headersSent) {
      res.status(500).json({ code: 'INTERNAL_ERROR', error: 'Internal server error.' });
    }
  });

  return app;
}
