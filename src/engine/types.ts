import type { MoonKey, PlanetKey, SpacecraftKey, SpectralKey } from '../data/celestialCatalog';

export type OrtiumMode = 'observatory' | 'system' | 'vault';
export type ObservatoryFilter = 'optical' | 'infrared' | 'h-alpha';
export type GraphicsQuality = 'eco' | 'standard' | 'ultra';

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
  originRegion?: string | null;
  isMine: boolean;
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
  | { kind: 'spacecraft'; id: SpacecraftKey }
  | { kind: 'vault-star'; id: string };

export interface EngineCallbacks {
  onSelect: (body: PickedBody | null) => void;
  onHover: (picked: PickedBody | null) => void;
  onUserInteract?: () => void;
  onContextError?: (reason: string) => void;
}
