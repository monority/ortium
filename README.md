<div align="center">

<img src="./resources/icon.png" alt="ORTIUM" width="72" height="72" />

# ORTIUM

**An interactive 3D celestial observatory, live Solar System, and shared star vault.**

![WebGL](https://img.shields.io/badge/3D-Three.js-0f172a?style=flat-square)
![React](https://img.shields.io/badge/React-19-0f172a?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0f172a?style=flat-square)
![Express](https://img.shields.io/badge/Backend-Express-0f172a?style=flat-square)
![Design](https://img.shields.io/badge/UI-Monority%20OLED-0f172a?style=flat-square)

</div>

---

ORTIUM invites you into a calm, distraction-free universe built in pure 3D. Drift through a real J2000 night sky illuminated by 40,000 stars, fly around luminous nebulae and galaxies from every angle, track planets and moons across the Solar System, or leave one quiet star of your own inside a shared community constellation.

---

## Features

- **100% 3D Night Sky Observatory** — Explore a J2000 celestial sphere surrounded by a 40,000-star Milky Way river, 39 cataloged bright stars, and 8 constellations with true blackbody spectral colors and close-up animated stellar surfaces.
- **Sculpted Deep-Sky Wonders** — Orbit M31 Andromeda, the Orion Nebula (M42), the Pleiades (M45), the Crab Nebula (M1), the Ring Nebula (M57), Hercules (M13), and the supermassive black hole Sagittarius A\* in full three dimensions, with Optical, JWST Infrared, and H-α observation filters.
- **Living Solar System** — Travel around Sol, all 9 worlds (including Pluto & Charon), 10 selectable moons, 1P/Halley with dynamic solar tails, the Asteroid Belt, and the Kuiper Belt, complete with live orbital motion, adjustable time speed, and lunar eclipses.
- **Community Star Vault** — Ignite one star per day with a short title, a personal fragment, and your choice of spectral class, resonate with stars left by other visitors, and watch the shared spiral constellation evolve over time.
- **Guided Cosmic Tour & Spatial Sound** — Launch an automated cinematic journey across notable objects, toggle subtle generative space ambience, switch to Zen mode (`H`) to hide all interface chrome, or copy a direct shareable deep link to any body.
- **Calm Monority OLED Design** — Built for dark-room clarity with whisper-quiet typography, coordinate search (`/`), smooth keyboard controls, and an integrated interactive guide right inside the app.

---

## Three Celestial Realms

| Realm | Experience | Highlights |
| --- | --- | --- |
| **Observatory** | Deep-sky exploration | 40,000-star Galactic River, 39 catalog stars, 8 constellations, 3D Andromeda & Messier nebulae, Sagittarius A\*, Optical / JWST IR / H-α filters |
| **Solar System** | Planetary navigation | Sol, 9 worlds, 10 pickable moons, 1P/Halley comet, live J2000 orbital motion, Earth clouds & night lights, lunar eclipse shadows |
| **Community Vault** | Shared constellation | Ignite 1 star per UTC day, spectral class selection, interactive resonance ripples, Cosmic Tour, direct coordinate sharing |

---

## Privacy & Session Design

- **No Accounts or Tracking** — Explore freely and ignite stars without creating an account, sharing an email address, or dealing with third-party analytics.
- **Signed Observer Sessions** — Daily star limits and author deletion rights are verified through a single signed `HttpOnly` session cookie.
- **Calm Community Safeguards** — Built-in content validation, cooldown rate limiting, and community reporting keep the Vault welcoming and uncluttered.

---

## Tech Stack

- **3D Engine:** Three.js with custom GLSL shaders and HDR bloom
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, Monority UI
- **Audio:** Procedural Web Audio API spatial ambience and harmonic resonance chimes
- **Backend:** Express REST API with atomic file-backed Vault persistence

---

## Getting Started

### Prerequisites

- **Node.js 20+**

### Installation & Development

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev
```

### Build & Verification

```bash
# TypeScript typecheck
npm run lint

# Production bundle
npm run build

# Run the production server
npm start
```

---

## Project Structure

```text
.
├── resources/          # App logo & brand assets
├── public/             # Static favicon & public icon assets
├── server/             # Vault REST API, signed sessions, moderation & persistence
├── src/
│   ├── engine/         # Pure 3D observatory engine, celestial builders, shaders & audio
│   ├── data/           # Astronomical catalogs, J2000 ephemeris & built-in docs content
│   ├── components/     # 3D stage, navigation, inspectors, search, sharing & Docs view
│   ├── ui/             # Monority UI OLED primitives
│   ├── hooks/          # Viewport controls, shortcuts, Cosmic Tour, audio & Vault state
│   └── styles/         # Monority tokens and interface stylesheets
└── server.ts           # Express + Vite application entry point
```

---

## License

**Copyright © 2026 Monority. All Rights Reserved.**

The application is free for personal viewing and exploration. Copying, modifying, reusing source code or visual assets, or redistributing without written permission is prohibited.
