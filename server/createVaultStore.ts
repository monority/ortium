import path from 'path';
import type { IVaultStore } from './storeTypes.ts';
import { TursoVaultStore } from './tursoVaultStore.ts';
import { VaultStore } from './vaultStore.ts';

export function createVaultStore(fallbackDataDir: string): IVaultStore {
  const tursoUrl = (process.env.TURSO_DATABASE_URL || '').trim();
  const tursoToken = (process.env.TURSO_AUTH_TOKEN || '').trim();

  if (tursoUrl) {
    return new TursoVaultStore(tursoUrl, tursoToken || undefined);
  }
  return new VaultStore(path.resolve(fallbackDataDir));
}
