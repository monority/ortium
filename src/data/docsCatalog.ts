import type { LumenMode, PickedBody } from '../engine/types';
import type { TokenSwatchKey } from '../ui/TokenSwatch';

export type DocsSectionId = 'overview' | 'engine' | 'design-system' | 'reference';

export interface DocsAnchorItem {
  id: string;
  label: string;
}

export interface DocsNavGroup {
  group: string;
  items: Array<{
    id: DocsSectionId;
    label: string;
    subtitle: string;
    anchors: DocsAnchorItem[];
  }>;
}

export const DOCS_NAV_GROUPS: DocsNavGroup[] = [
  {
    group: 'Introduction',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        subtitle: 'Architectural introduction, three celestial realms, and guiding principles.',
        anchors: [
          { id: 'overview-intro', label: 'Manifesto' },
          { id: 'overview-realms', label: 'Three Realms' },
          { id: 'overview-principles', label: 'Design Tenets' },
        ],
      },
    ],
  },
  {
    group: '3D Engine & Optics',
    items: [
      {
        id: 'engine',
        label: 'Optics & Pipeline',
        subtitle: 'Magnitude-calibrated photometry, GLSL shaders, and real-time performance.',
        anchors: [
          { id: 'engine-photometry', label: 'Optical Photometry' },
          { id: 'engine-specimens', label: 'Interactive Specimens' },
          { id: 'engine-pipeline', label: 'Shader Pipeline' },
        ],
      },
    ],
  },
  {
    group: 'Design System',
    items: [
      {
        id: 'design-system',
        label: 'Monority UI',
        subtitle: 'OLED OKLCH token foundation, elevation ladder, and live component specimens.',
        anchors: [
          { id: 'ds-tokens', label: 'OLED Tokens' },
          { id: 'ds-surfaces', label: 'Surface Elevation' },
          { id: 'ds-components', label: 'Component Workbench' },
          { id: 'ds-spectral', label: 'Spectral System' },
        ],
      },
    ],
  },
  {
    group: 'Reference',
    items: [
      {
        id: 'reference',
        label: 'API & Controls',
        subtitle: 'Vault REST contract, daily ignition limits, and keyboard ergonomics.',
        anchors: [
          { id: 'ref-api', label: 'Vault REST API' },
          { id: 'ref-shortcuts', label: 'Keyboard & Camera' },
          { id: 'ref-architecture', label: 'Module Boundaries' },
        ],
      },
    ],
  },
];

export const DOCS_SECTION_ORDER: DocsSectionId[] = ['overview', 'engine', 'design-system', 'reference'];

export interface RealmDocItem {
  mode: LumenMode;
  index: string;
  title: string;
  summary: string;
  detail: string;
  cta: string;
}

export const REALM_DOCS: RealmDocItem[] = [
  {
    mode: 'observatory',
    index: '01',
    title: 'Observatory',
    summary: 'True J2000 sky with GPU raymarched volumetric nebulae, Sgr A* gravitational lensing, 3D M31 Andromeda & spectral filters.',
    detail: '39 J2000 stars, 8 constellations, Optical/JWST IR/H-α modes, Barnard’s Loop, 3D galactic parallax & optical auto-exposure.',
    cta: 'Open Observatory',
  },
  {
    mode: 'system',
    index: '02',
    title: 'Solar System',
    summary: 'Heliocentric system with live J2000 Keplerian ephemeris, NASA WebP PBR maps, 10 pickable moons, 1P/Halley & Kuiper Belt.',
    detail: 'Sol solar wind & zodiacal light, 9 worlds (incl. Pluto/Charon), orbit-tracked moons, dynamic comet tails & lunar eclipse.',
    cta: 'Open System',
  },
  {
    mode: 'vault',
    index: '03',
    title: 'Community Vault',
    summary: 'Persistent shared constellation with 3D hybrid optical-to-photosphere LOD, Cosmic Tour, and Web Audio spatial resonance.',
    detail: 'Signed HttpOnly observer sessions, daily UTC quota, golden-angle spiral topology, and stereoscopic local starfield.',
    cta: 'Open Vault',
  },
];

export interface ShaderPassDoc {
  layer: string;
  technique: string;
  purpose: string;
}

export const SHADER_PIPELINE_DOCS: ShaderPassDoc[] = [
  {
    layer: 'Stellar Photosphere & Hybrid LOD',
    technique: '3D Simplex FBM + Limb Darkening',
    purpose: 'Animated convective granulation for supergiants, binaries, and close-up Vault stars seamlessly replacing distant Airy sprites.',
  },
  {
    layer: 'GPU Raymarched Nebulae & Black Hole Lensing',
    technique: 'Beer-Lambert Absorption + Geodesic Raybending',
    purpose: 'True 3D volumetric M42, M45, M1, M57 & M31 with dark dust occlusion, distance-adaptive LOD, and relativistic Sgr A* lensing.',
  },
  {
    layer: 'Planetary PBR, Comets & Solar Wind',
    technique: 'Worker Sobel + Anti-Solar Tails + J2000 Ephemeris',
    purpose: 'Off-thread PBR normals, dynamic 1P/Halley ion/dust tails, Parker-spiral solar wind, Kuiper Belt & Earth-shadow lunar eclipse.',
  },
  {
    layer: 'Cinema Post-Processing, Filters & Ambience',
    technique: 'Auto-Exposure + JWST IR / H-α + Web Audio',
    purpose: 'ACES Filmic tone mapping with proximity auto-exposure, multi-wavelength Observatory filters, Cosmic Tour & spatial drone.',
  },
];

export interface SpecimenJump {
  label: string;
  meta: string;
  optics: string;
  target: PickedBody;
}

export const ENGINE_SPECIMENS: SpecimenJump[] = [
  { label: 'Sagittarius A*', meta: '4.3M M☉ · Galactic Core', optics: 'Real-time gravitational lensing, Einstein ring & Doppler disk', target: { kind: 'deep-sky', id: 'sgr-a-star' } },
  { label: 'M31 Andromeda', meta: 'Mag +3.4 · 2.54M ly', optics: '3D tilted volumetric spiral, dark dust lanes & 1,500 arm stars', target: { kind: 'deep-sky', id: 'm31-andromeda' } },
  { label: 'M42 Orion Nebula', meta: 'Mag +4.0 · 1,344 ly', optics: '3D raymarched H-α cavity, dark dust pillar & Trapezium stars', target: { kind: 'deep-sky', id: 'm42-orion' } },
  { label: 'M45 Pleiades', meta: 'Mag +1.6 · 444 ly', optics: 'Seven diamond B-type sisters & silky raymarched reflection dust', target: { kind: 'deep-sky', id: 'm45-pleiades' } },
  { label: 'M1 Crab Nebula', meta: 'Mag +8.4 · 6,500 ly', optics: '3D cellular ejecta filament web, synchrotron core & 30 Hz pulsar', target: { kind: 'deep-sky', id: 'm1-crab' } },
  { label: 'M57 Ring Nebula', meta: 'Mag +8.8 · 2,567 ly', optics: 'Hollow 3D bipolar ionized torus & 125,000 K white dwarf', target: { kind: 'deep-sky', id: 'm57-ring' } },
  { label: 'Moon', meta: '27.32 d · 3,474 km · Earth', optics: 'Pickable orbit-tracked lunar sphere with Earth umbra eclipse', target: { kind: 'moon', id: 'moon' } },
  { label: '1P/Halley', meta: '75.3 yr · Periodic Comet', optics: 'Inclined ellipse with live anti-solar ion & golden dust tails', target: { kind: 'comet', id: 'halley' } },
  { label: 'Pluto', meta: '39.48 AU · Kuiper Binary', optics: 'Tombaugh Regio heart, Charon companion & Kuiper Belt', target: { kind: 'planet', id: 'pluto' } },
];

export interface TokenDocItem {
  swatch: TokenSwatchKey;
  variable: string;
  value: string;
  role: string;
}

export const MONORITY_TOKEN_DOCS: TokenDocItem[] = [
  { swatch: 'bg-canvas', variable: '--mr-bg-canvas', value: 'oklch(0.055 0.008 255)', role: 'Primary OLED deep space canvas' },
  { swatch: 'bg-sunken', variable: '--mr-bg-sunken', value: 'oklch(0.115 0.014 255)', role: 'Code specimens, fields, recessed panels' },
  { swatch: 'bg-surface', variable: '--mr-bg-surface', value: 'oklch(0.145 0.014 255)', role: 'Primary elevated cards and inspector panels' },
  { swatch: 'bg-raised', variable: '--mr-bg-raised', value: 'oklch(0.185 0.014 255)', role: 'Popovers, dialogs, and active tab surfaces' },
  { swatch: 'border-subtle', variable: '--mr-border-subtle', value: 'oklch(0.235 0.014 255)', role: '1px architectural section and row hairlines' },
  { swatch: 'border-default', variable: '--mr-border-default', value: 'oklch(0.305 0.014 255)', role: 'Interactive control boundaries and hover edges' },
  { swatch: 'text-primary', variable: '--mr-text-primary', value: 'oklch(0.955 0.006 255)', role: 'Primary headlines and high-contrast values' },
  { swatch: 'text-secondary', variable: '--mr-text-secondary', value: 'oklch(0.66 0.015 255)', role: 'Body prose, captions, and secondary actions' },
  { swatch: 'accent-solid', variable: '--mr-accent-solid', value: '#e2b979', role: 'Monority gold — primary CTA, active focus, constellations' },
  { swatch: 'danger-text', variable: '--mr-danger-text', value: 'oklch(0.76 0.15 24)', role: 'Destructive actions and validation errors' },
];

export interface ApiEndpointDoc {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  summary: string;
}

export const VAULT_API_DOCS: ApiEndpointDoc[] = [
  { method: 'GET', path: '/api/vault/stars', summary: 'Returns visible Vault stars, issues a signed HttpOnly observer session cookie, and reports daily UTC quota.' },
  { method: 'POST', path: '/api/vault/stars', summary: 'Ignites one star per observer per UTC day with server-side content validation and same-origin request checks.' },
  { method: 'POST', path: '/api/vault/stars/:id/resonate', summary: 'Increments resonance count with rate-limited cooldown and restores optical luminosity.' },
  { method: 'POST', path: '/api/vault/stars/:id/report', summary: 'Flags inappropriate entries for automatic moderation quarantine.' },
  { method: 'DELETE', path: '/api/vault/stars/:id', summary: 'Allows the verified original author session to extinguish their own star.' },
];

export interface ShortcutDoc {
  keys: string[];
  action: string;
  scope: string;
}

export const SHORTCUT_DOCS: ShortcutDoc[] = [
  { keys: ['/'], action: 'Open coordinate & catalog search', scope: '3D Viewport' },
  { keys: ['H'], action: 'Toggle Zen mode (hide all chrome)', scope: '3D Viewport' },
  { keys: ['R'], action: 'Reset camera to realm home view', scope: '3D Viewport' },
  { keys: ['Esc'], action: 'Clear selection or exit Zen mode', scope: 'Global' },
  { keys: ['Drag'], action: 'Orbit damped spherical camera', scope: '3D Viewport' },
  { keys: ['Scroll'], action: 'Logarithmic optical zoom', scope: '3D Viewport' },
];
