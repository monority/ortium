import type { MoonKey, PlanetKey, SpectralKey } from '../data/celestialCatalog';

export type OrtiumMode = 'observatory' | 'system' | 'vault';
export type ObservatoryFilter = 'optical' | 'infrared' | 'h-alpha';

export interface VaultStarDTO {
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
  isMine: boolean;
  isSeed?: boolean;
}

export interface VaultQuotaDTO {
  canCreateToday: boolean;
  todayStarId: string | null;
  nextResetIso: string;
}

export type PickedBody =
  | { kind: 'observatory-star'; id: string }
  | { kind: 'deep-sky'; id: string }
  | { kind: 'sol'; id: 'sol' }
  | { kind: 'planet'; id: PlanetKey }
  | { kind: 'moon'; id: MoonKey }
  | { kind: 'comet'; id: 'halley' }
  | { kind: 'vault-star'; id: string };

export interface EngineCallbacks {
  onSelect: (body: PickedBody | null) => void;
  onHover: (label: string | null) => void;
  onUserInteract?: () => void;
  onContextError?: (reason: string) => void;
}
