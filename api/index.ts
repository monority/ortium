import os from 'os';
import path from 'path';
import { createApiApp } from '../server/createApiApp.ts';
import { createVaultStore } from '../server/createVaultStore.ts';

// On Vercel, compression is handled natively at the edge CDN; Turso handles persistence.
const store = createVaultStore(path.join(os.tmpdir(), 'ortium-data'));
const app = createApiApp(store, false);

export default app;
