# Changelog

All notable changes to ORTIUM are documented here.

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
