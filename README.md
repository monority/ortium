# ORTIUM — 3D Celestial Observatory

Interactive 100% 3D celestial observatory built with pure Three.js, React 19, TypeScript, and the **Monority UI** OLED design system.

## Features

- **Observatory** — True J2000 sky with a 40,000-star Galactic River, 39 catalog stars, 8 constellations, 3D micro-particle nebulae & M31 Andromeda, geodesic Sagittarius A\* lensing, and Optical / JWST IR / H-α filters.
- **Solar System** — Live J2000 Keplerian orbits for Sol, 9 worlds (including Pluto/Charon), 10 pickable moons, 1P/Halley with dynamic ion/dust tails, Asteroid & Kuiper belts, and lunar eclipses.
- **Community Vault** — Shared 3D constellation where visitors ignite one star per UTC day, trigger resonance waves, and explore via Cosmic Tour and Web Audio spatial ambience.
- **Built-in Docs** — Interactive photometry reference, 3D specimen jumps, Monority OLED tokens, keyboard shortcuts, and Vault API docs.
- **Zero-Allocation 3D Loop** — Native HalfFloat HDR bloom, Web Worker PBR normal maps, DOM-projected labels, and zero React re-renders while orbiting.

## Tech Stack

- **React 19 + TypeScript**
- **Three.js** (Custom GLSL shaders & HalfFloat HDR post-processing)
- **Vite** (Build tool & dev middleware)
- **Tailwind CSS 4 + Monority UI** (OLED OKLCH design system)
- **Express** (Vault REST API, signed HttpOnly sessions, daily UTC quota)

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start Express + Vite dev server on port `3000`
- `npm run build` — Build production bundle into `dist/`
- `npm run lint` — Run TypeScript typecheck (`tsc --noEmit`)
- `npm start` — Run production server

## Structure

```text
src/
├── engine/      # Three.js runtime, 3D scene builders, GLSL shaders, camera & post-FX
├── data/        # J2000 star, solar, deep-sky & docs catalogs
├── ui/          # Monority UI primitives
├── components/  # ORTIUM HUD, inspectors, modals & built-in Docs
├── hooks/       # HUD state, shortcuts, Vault API, tour & audio hooks
└── styles/      # Monority OKLCH tokens, primitives, viewport & docs CSS
server/          # Express Vault REST API, signed cookies, rate limit & persistence
```

## Environment

Optional variables (see `.env.example`):

- `PORT` — HTTP server port (default `3000`)
- `ORTIUM_COOKIE_SECRET` — HMAC secret (`>= 16` chars) for signing HttpOnly observer cookies
