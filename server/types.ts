export type SpectralKey = 'O' | 'A' | 'G' | 'K' | 'M';

export const VALID_SPECTRAL_KEYS: readonly SpectralKey[] = ['O', 'A', 'G', 'K', 'M'];

export interface StoredVaultStar {
  id: string;
  title: string;
  message: string;
  spectralClass: SpectralKey;
  x: number;
  y: number;
  z: number;
  createdAt: string;
  lastVisitedAt: string;
  visitCount: number;
  originRegion?: string | null;
  authorHash: string;
  reportHashes: string[];
  hidden: boolean;
}

export interface PublicVaultStar {
  id: string;
  title: string;
  message: string;
  spectralClass: SpectralKey;
  x: number;
  y: number;
  z: number;
  createdAt: string;
  lastVisitedAt: string;
  visitCount: number;
  luminosity: number;
  originRegion: string | null;
  isMine: boolean;
}

export interface VaultQuota {
  canCreateToday: boolean;
  todayStarId: string | null;
  nextResetIso: string;
}

export interface VaultStoreData {
  version: number;
  stars: StoredVaultStar[];
  dailyClaims: Record<string, string>;
}
