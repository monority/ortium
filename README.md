<div align="center">

<img src="./public/icon.png" alt="ORTIUM" width="72" height="72" />

# ORTIUM

**An interactive 3D celestial observatory, Solar System, and shared star vault.**

![WebGL](https://img.shields.io/badge/3D-Three.js-0f172a?style=flat-square)
![React](https://img.shields.io/badge/React-19-0f172a?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0f172a?style=flat-square)
![Express](https://img.shields.io/badge/Backend-Express-0f172a?style=flat-square)
![Design](https://img.shields.io/badge/UI-Monority%20OLED-0f172a?style=flat-square)

</div>

---

<p align="center">
  <img src="./public/og-image.png" alt="ORTIUM — 3D Celestial Observatory" width="100%" />
</p>

ORTIUM is a bilingual (English / French) 3D celestial observatory running directly in the browser. Move freely through a J2000 night sky of 40,000 stars, orbit nebulae, galaxies, and Sagittarius A\* in full 3D, follow live planetary orbits across the Solar System, or place one star per day in a shared community constellation.

---

## Features

- **3D Night Sky Observatory** — J2000 celestial sphere with a 40,000-star Milky Way band, 86 cataloged bright stars, 22 Northern & Southern constellations, sporadic shooting stars, and close-up animated stellar surfaces.
- **Deep-Sky Objects in 3D** — Orbit M31 Andromeda, the Orion Nebula (M42), the Pleiades (M45), the Crab Nebula (M1), the Ring Nebula (M57), Hercules (M13), and Sagittarius A\* from any angle, with Optical, JWST Infrared, and H-α filters.
- **Live Solar System, Auroras & 3D Spacecraft** — Explore Sol, 9 worlds on eccentric Keplerian orbits, polar auroras (Earth, Jupiter, Saturn), 10 selectable moons, 1P/Halley, the Asteroid & Kuiper Belts, plus 3D multi-part **ISS**, **JWST**, and **Voyager 1** models with an interactive J2000 UTC date picker (`1900`–`2150`).
- **3D Scale Comparator (`K`) & Photo Mode (`P`)** — Compare any two worlds, moons, or spacecraft side by side in True Scale or Log Fit, or export Signed Card / Raw 3D PNG captures.
- **Community Star Vault** — Ignite one star per day with a title, a short note, and a spectral class, send resonance ripples to other stars, and browse the shared spiral constellation.
- **Full Bilingual Experience (FR / EN)** — Instant `FR / EN` toggle covering the HUD, inspectors, modals, 3D projected labels, hover telemetry, Vault API feedback, Documentation Guide, and full astronomical catalog.
- **Monority OLED Interface & Adaptive Performance** — Live `Eco` / `Standard` / `Ultra` GPU quality switcher, lazy code-split modals and docs, hidden-tab GPU pause, native touch orbit and pinch-zoom, Web Audio space ambience, Cosmic Tour, Zen Mode (`H`), Command Search (`/`), and direct link sharing.

---

## Realms

| Realm | Focus | Highlights |
| --- | --- | --- |
| **Observatory** | Deep-sky exploration | 40,000-star Galactic band, 86 catalog stars, 22 constellations, shooting stars, 3D Andromeda & Messier objects, Sagittarius A\*, Optical / JWST IR / H-α filters |
| **Solar System** | Planetary & spacecraft orbits | Sol, 9 worlds on Keplerian ellipses, polar auroras, ISS / JWST / Voyager 1, 10 moons, 1P/Halley, J2000 date picker, Scale Comparator |
| **Community Vault** | Shared constellation | 1 star per UTC day, spectral class picker, resonance ripples, Cosmic Tour, direct link sharing |

---

## Local Development

```bash
npm install        # Install dependencies
npm run dev        # Start Express + Vite dev server on http://localhost:3000
npm run build      # Build production client bundle to dist/
npm start          # Run production server natively with Node 22+
npm run lint       # Strict TypeScript type-checking (tsc --noEmit)
npm test           # Run full automated test suite
```

Environment variables are documented in [`.env.example`](./.env.example). Health check endpoint: `GET /api/health`.

---

## Privacy & Sessions

- **No Accounts** — Browse everything and ignite stars without signing up or giving an email address.
- **Signed Session Cookie** — Daily star limits and author deletion rights are handled with a single signed `HttpOnly` cookie.
- **Moderation & Rate Limiting** — Server-side validation, action cooldowns, burst protection, and community reporting keep the Vault clean.

---

## Tech Stack

- **3D Engine:** Three.js, custom GLSL shaders, procedural Web Worker surface maps, HDR bloom
- **Frontend:** React 19, strict TypeScript, Vite, Tailwind CSS 4, Monority UI
- **Audio:** Web Audio API ambient synth and resonance chimes
- **Backend:** Express REST API with hardened security headers and atomic file-backed Vault storage

---

## License

**Copyright © 2026 Monority. All Rights Reserved.**

The application is free for personal viewing and exploration. Copying, modifying, reusing source code or visual assets, or redistributing without written permission is prohibited. See [`LICENSE`](./LICENSE) for full terms.
