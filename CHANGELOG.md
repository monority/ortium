# Changelog

All notable changes to ORTIUM are documented here.

## [1.3.0] - 2026-12-07

### Added
- **Turso (libSQL) Persistence & Vercel Adapter** — Added `@libsql/client` persistent storage (`server/tursoVaultStore.ts` + `server/turso-schema.sql`) with automatic schema bootstrap, seed stars, 25s read cache, atomic daily quota transactions (`ON DELETE SET NULL`), local JSON dev fallback, plus `api/index.ts` and `vercel.json` for zero-config Vercel deployment.
- **Backend Hardening, Compression & Bilingual Moderation** — Added `GET /api/health` (with storage backend status), zero-dependency Brotli/Gzip compression (`server/compression.ts`), production `CSP`, `HSTS`, and `COOP` headers, bilingual FR/EN moderation with accent/leetspeak normalization and extended spam-link blocking, read & write IP burst rate limiters, strict star ID validation, graceful `SIGTERM`/`SIGINT` shutdown, and native Node 22 `npm start` support.
- **Accessibility & Runtime Resilience** — Added full WCAG dialog focus trapping and restoration, `aria-labelledby`/`aria-describedby` bindings, polite `aria-live` announcements, mobile `h-dvh` & `safe-area-inset-bottom` support, a top-level React Error Boundary, and guaranteed CPU fallback if the planetary texture Web Worker errors.
- **SEO & Web App Manifest** — Added `public/manifest.webmanifest`, `public/sitemap.xml`, `robots.txt` API disallow, canonical `monority.dev` OpenGraph/Twitter card metadata, Schema.org `WebApplication` JSON-LD, and dynamic FR/EN `<title>` and `<meta name="description">` sync.
- **Expanded Automated Tests (26 tests)** — Added comprehensive tests covering real `@libsql/client` persistence, Brotli/HSTS/CSP headers, bilingual FR/EN moderation, zero inline i18n ternaries in components, burst rate-limiting, accent-insensitive search, filename slugging, hover/telemetry localization, stellar astrophysics metrics, and API error translation.

### Changed
- **User-Friendly Astronomical Copy & Centralized FR/EN i18n** — Simplified Solar System (Sun, planets, moons, Halley’s Comet, spacecraft) and Deep Sky descriptions for general audiences in both English and French, harmonized the French community realm name to **Sanctuaire**, and centralized every remaining inline component translation into typed `src/i18n/` dictionaries.
- **Real Code-Splitting & GPU Optimization** — Lazy-loaded `DocsShell`, all 5 modals, and Docs i18n bundles on demand; deferred `RoomEnvironment` PMREM generation until Solar System entry; deferred `EffectComposer` + `UnrealBloomPass` allocation in `Eco` mode; cached raycaster `DOMRect` via `ResizeObserver` (eliminating `pointermove` reflows); unified Web Audio into a single shared context pool.
- **Strict TypeScript & Modularity** — Enabled `strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, and `noFallthroughCasesInSwitch`; extracted pure utilities (`stellarMetrics`, `timeFormat`, `searchIndex`, `shareDetails`, `hoverLabelResolver`, `vaultErrorTranslator`); completed 100% FR/EN coverage across 3D hover tooltips, camera telemetry, API errors, and UI primitives.
- **Repository Hygiene** — Removed duplicate asset folder, stripped embedded metadata chunks from PNG assets, hardened `.gitignore`, and cleaned unused Vite build plugins.

## [1.2.0] - 2026-12-07

### Added
- **Full Bilingual Support (FR / EN)** — Compact `FR / EN` switcher in the top navigation bar persisted in `localStorage` (`ortium-locale`) with automatic browser language detection and `<html lang>` sync. Covers all HUD controls, popovers, 6 inspectors, 5 modals (with bilingual coordinate search), 3D projected labels & 22 constellation names, full Documentation Guide, and astronomical catalog descriptions (Sol, 9 planets, 10 moons, 1P/Halley, ISS, JWST, Voyager 1, 7 Messier/Deep-Sky objects, and spectral classes).
- **Automated i18n Parity Test Suite** — Added `tests/i18nParity.test.ts` validating 100% recursive EN/FR key parity across all dictionaries and complete French coverage for every planet, moon, spacecraft, deep-sky object, and constellation.

### Changed
- **Clean Domain Architecture** — Reorganized pure astronomical math into `src/astronomy/`, split 3D builders by realm (`src/engine/scene/{observatory,solar,spacecraft,vault}/`), and grouped React UI into `src/components/{hud,inspectors,modals,docs}/` while enforcing a strict ≤ 220-line modularity budget across every source file.

## [1.1.0] - 2026-12-05

### Added
- **Live Graphics Quality Presets (`Eco` / `Standard` / `Ultra`)** — Switch DPR, HDR bloom, and shooting-star layers live from Viewport Controls (persisted in `localStorage`), paired with automatic GPU pause on hidden tabs and paused-orbit matrix caching.
- **True Elliptical Keplerian Orbits** — Planets now trace eccentric ellipses oriented by perihelion longitude with Kepler second-law speed variation (faster at perihelion, slower at aphelion).
- **Animated GLSL Polar Auroras** — Translucent magnetic auroral ovals pulsing over the night-side poles of Earth, Jupiter, and Saturn.
- **3D Spacecraft Fleet (ISS, JWST & Voyager 1)** — Multi-part PBR 3D assemblies for the International Space Station (LEO around Earth), James Webb Space Telescope (Sun–Earth L2 with 5-layer Kapton shield & 18-hex gold mirror), and Voyager 1 (outer heliosphere escape trajectory), fully pickable, searchable, and shareable via `?body=`.
- **Extended J2000 Observatory (22 Constellations & Shooting Stars)** — Expanded catalog from 39 to 86 bright J2000 stars across 22 Northern and Southern constellations, plus pooled sporadic meteor streaks respecting `prefers-reduced-motion`.
- **3D Scale Comparator (`K`)** — Interactive side-by-side size and telemetry comparator for 20 bodies (Sol, planets, major moons, 1P/Halley, ISS, JWST, Voyager 1) with `True Scale` / `Log Fit` modes, HiDPI canvas preview, quick presets, and one-click Inspector launch.
- **Astronomy & Scale Math Unit Tests** — Added automated `node:test` coverage for Kepler's equation, elliptical mechanics, scale ratios, and J2000 constellation catalog integrity.

## [1.0.0] - 2026-12-05

### Added
- **3D Night Sky Observatory** — J2000 celestial sphere with a 40,000-star Milky Way band, 39 cataloged bright stars, 8 constellations, and close-up animated stellar surfaces.
- **3D Deep-Sky Objects & Spectral Filters** — Orbitable M31 Andromeda, M42 Orion Nebula, M45 Pleiades, M1 Crab Nebula, M57 Ring Nebula, M13 Hercules, and Sagittarius A\* with Optical, JWST Infrared, and H-α views.
- **Live Solar System & J2000 Date Picker** — Sol, 9 worlds (including Pluto & Charon), 10 selectable moons, 1P/Halley comet, Asteroid & Kuiper Belts, lunar eclipse shadows, and an interactive UTC date picker (`1900`–`2150`) with quick presets (Today, J2000, Apollo 11, Halley 2061).
- **Community Star Vault** — Shared 3D spiral constellation with 1 star per UTC day, spectral class selection, resonance ripples, signed `HttpOnly` session cookies, author deletion, server-side moderation, and atomic JSON persistence.
- **Photo Mode (`P`)** — Instant PNG capture from the main dock or Zen Mode, with a live preview toggle between Signed Card (brass emblem, subject name, coordinates, UTC date) and Raw 3D frame, plus PNG download and clipboard copy.
- **Mobile Touch & Adaptive GPU Profile** — Native touch orbit and pinch-zoom, coarse-pointer parallax guard, mobile-friendly HUD layout, and adaptive pixel-ratio / particle budgeting for mobile GPUs.
- **Audio, Guided Tour & Monority OLED Interface** — Optional Web Audio space ambience and resonance chimes, Cosmic Tour, Zen Mode (`H`), Command Search (`/`), in-app guide, and direct link sharing.
- **Automated Vault API Test Suite** — End-to-end HTTP tests covering observer cookies, CSRF origin guards, moderation, daily quotas, resonance cooldowns, author deletion, and report auto-hide.
