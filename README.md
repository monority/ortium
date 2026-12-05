# ORTIUM — 3D Celestial Observatory

An interactive WebGL celestial observatory built with pure Three.js, React 19, TypeScript, Express, and the **Monority UI** OLED design system.

ORTIUM unifies deep-sky astronomy, live J2000 heliocentric orbital mechanics, and a persistent community star vault inside a single 100% 3D rendering engine — with zero 2D sky billboards, zero React re-renders during camera orbits, and a strict modular architecture.

---

## Realms

| Realm | Description |
| :--- | :--- |
| **01 · Observatory** | 100% 3D J2000 celestial sphere featuring a 40,000-star Galactic River, 39 magnitude-calibrated Hipparcos catalog stars, 8 constellations, dual-pass 3D micro-particle nebulae & M31 Andromeda, geodesic Sagittarius A\* gravitational lensing, and multi-wavelength filters (Optical, JWST IR, H-α). |
| **02 · Solar System** | Heliocentric J2000 Keplerian simulation of Sol, 9 worlds (Mercury through Pluto/Charon), 10 pickable orbit-tracked moons, 1P/Halley with dynamic anti-solar ion/dust tails, Parker-spiral solar wind, Asteroid Belt, Kuiper Belt, and Earth-shadow lunar eclipse. |
| **03 · Community Vault** | Shared persistent constellation arranged on a golden-angle spiral where each visitor can ignite one star per UTC day, trigger harmonic resonance waves, and navigate via Cosmic Tour or spatial Web Audio ambience. |
| **04 · Docs** | Built-in interactive specification covering optical photometry, interactive 3D specimen jumps, Monority OLED tokens, keyboard shortcuts, and the Vault REST contract. |

---

## Rendering & Architecture Highlights

- **100% 3D Deep-Sky Sculptures** — M31 Andromeda (28,000 spiral micro-particles + 3,800 dark absorbing dust lanes + M32 & M110), M42 Orion (14,000 emission particles + Fish's Mouth dark dust pillar + Trapezium), M45 Pleiades (7,500 combed sapphire streams), M1 Crab (32-filament 3D ejecta cage + synchrotron core + 30 Hz pulsar jets), M57 Ring (10,000-particle stratified 3D barrel torus), and M13 Hercules (3,600 King-profile stars).
- **Relativistic Black Hole Lensing** — Real-time geodesic raybending shader for Sagittarius A\* with Doppler-beamed accretion plasma and a linear HDR Einstein photon ring.
- **Hybrid Stellar LOD** — Distant Airy diffraction-spike sprites transition smoothly into animated 3D convective photosphere spheres with limb darkening on close inspection.
- **Off-Thread Planetary PBR** — NASA-grade WebP albedo maps paired with Web Worker Sobel normal/roughness generation, animated Earth clouds, night city lights, and ring-shadow projection.
- **Cinema Post-Processing** — Native 16-bit `HalfFloatType` `EffectComposer` HDR bloom with ACES Filmic tone mapping and adaptive degradation on software WebGL renderers.
- **Zero-Allocation Frame Loop** — Pre-allocated scratch vectors, DOM-projected callout labels (`LabelProjector`), and layer-isolated proxy raycasting keep React completely idle while orbiting.

---

## Repository Structure

```text
.
├── index.html                  # HTML entry point & OLED canvas bootstrap
├── server.ts                   # Express server + Vite dev middleware / static prod host
├── vite.config.ts              # Vite build config, manual chunks & asset copy plugin
├── .env.example                # Optional server environment variables
├── data/
│   └── vault-stars.json        # File-backed Star Vault persistence store
├── server/                     # Backend REST API & session security
│   ├── vaultRoutes.ts          # /api/vault/* Express router
│   ├── vaultStore.ts           # Atomic JSON persistence & UTC daily quota tracking
│   ├── observerCookie.ts       # HMAC-signed HttpOnly cookie + CSRF/Origin guard
│   ├── luminosity.ts           # Time-decay & resonance luminosity scoring
│   ├── moderation.ts           # Content validation & auto-quarantine rules
│   ├── rateLimit.ts            # Per-session action cooldown limiter
│   ├── seedStars.ts            # Initial curated constellation entries
│   └── types.ts                # Server domain types
└── src/
    ├── main.tsx                # React bootstrap
    ├── App.tsx                 # Top-level realm coordinator & HUD wiring
    ├── index.css               # Tailwind v4 & Monority stylesheet imports
    ├── assets/images/          # Planetary & lunar WebP albedo textures
    ├── styles/                 # Monority OKLCH tokens, primitives, docs & viewport CSS
    ├── ui/                     # Reusable Monority UI primitives (zero raw buttons/hex)
    ├── components/
    │   ├── ortium/             # 3D canvas stage, top bar, bottom dock, inspectors & modals
    │   └── docs/               # Built-in Overview, Engine, Design System & Reference views
    ├── data/                   # Astronomical catalogs, J2000 ephemeris & projection math
    ├── hooks/                  # HUD state, keyboard shortcuts, Vault API, tour & audio hooks
    ├── services/               # Typed Vault REST client (vaultApi.ts)
    ├── utils/                  # Deep-link parser & target label formatting
    └── engine/                 # Pure Three.js runtime (decoupled from React)
        ├── OrtiumEngine.ts     # Main engine lifecycle, loop & mode orchestration
        ├── glCapabilities.ts   # Renderer setup, software WebGL detection & paced loop
        ├── targetFocusResolver.ts
        ├── types.ts
        ├── audio/              # Spatial ambient drone & resonance Web Audio synths
        ├── camera/             # Damped spherical camera rig & target framing
        ├── labels/             # 3D-to-DOM projection, centroids & collision avoidance
        ├── picking/            # Dedicated layer-1 proxy raycaster
        ├── post/               # HalfFloat HDR bloom & ACES Filmic composer
        ├── scene/              # Modular 3D realm, nebula, galaxy, solar & vault builders
        ├── shaders/            # Custom GLSL vertex/fragment shaders & PBR patches
        └── textures/           # Asset loader, procedural moon maps & Sobel Web Worker
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20`
- **npm** (or Bun)

### Installation & Development

```bash
npm install
npm run dev
```

The server listens on `http://localhost:3000` (Express API + Vite middleware).

### Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Express + Vite development server on port `3000` |
| `npm run build` | Build production client bundle into `dist/` |
| `npm run lint` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm start` | Run production server (`NODE_ENV=production node server.ts`) |
| `npm run clean` | Remove `dist/` and compiled artifacts |

### Environment Variables

Copy `.env.example` to `.env` if you want to customize runtime settings:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP port bound by Express |
| `ORTIUM_COOKIE_SECRET` | Ephemeral 256-bit key | Optional HMAC secret (`>= 16` chars) for signing HttpOnly Star Vault observer cookies |

---

## Vault REST API

All mutating endpoints enforce same-origin validation, `X-Requested-With: ORTIUM`, per-session rate limiting, and HMAC-signed HttpOnly `ortium_obs` cookies.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/vault/stars` | Lists visible Vault stars, issues/verifies the observer cookie, and reports remaining daily UTC quota. |
| `POST` | `/api/vault/stars` | Ignites one star per observer per UTC day with server-side validation and moderation checks. |
| `POST` | `/api/vault/stars/:id/resonate` | Increments star resonance (with cooldown) and boosts optical luminosity. |
| `POST` | `/api/vault/stars/:id/report` | Flags an entry for automatic moderation quarantine. |
| `DELETE` | `/api/vault/stars/:id` | Allows the verified original session author to extinguish their own star. |

---

## Controls & Shortcuts

| Input | Action | Scope |
| :--- | :--- | :--- |
| `Drag` | Orbit damped spherical camera | 3D Viewport |
| `Scroll` | Logarithmic optical zoom | 3D Viewport |
| `/` | Open coordinate & catalog search | 3D Viewport |
| `H` | Toggle Zen mode (hide HUD chrome) | 3D Viewport |
| `R` | Reset camera to realm home view | 3D Viewport |
| `Esc` | Clear active selection or exit Zen mode | Global |

---

## Engineering Conventions

- **Modular File Budget**: Every source file in `src/` and `server/` is scoped to a single responsibility and kept at or under **220 lines**.
- **Monority UI Discipline**: All components in `src/components/` consume semantic OKLCH CSS tokens and primitives from `src/ui/` — zero raw `<button>`, zero inline `style={{}}`, zero hardcoded `#hex` overrides, and zero `backdrop-blur`.
- **Clean Engine Separation**: All Three.js objects, shaders, and animation loops live strictly inside `src/engine/` with explicit `dispose()` lifecycle management.
