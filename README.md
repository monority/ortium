<div align="center">

<img src="./resources/icon.png" alt="ORTIUM" width="72" height="72" />

# ORTIUM

**An interactive 3D celestial observatory, Solar System, and shared star vault.**

![WebGL](https://img.shields.io/badge/3D-Three.js-0f172a?style=flat-square)
![React](https://img.shields.io/badge/React-19-0f172a?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0f172a?style=flat-square)
![Express](https://img.shields.io/badge/Backend-Express-0f172a?style=flat-square)
![Design](https://img.shields.io/badge/UI-Monority%20OLED-0f172a?style=flat-square)

</div>

---

<p align="center">
  <img src="./resources/og-image.png" alt="ORTIUM — 3D Celestial Observatory" width="100%" />
</p>

ORTIUM is a 3D celestial observatory running directly in the browser. Move freely through a J2000 night sky of 40,000 stars, orbit nebulae, galaxies, and Sagittarius A\* in full 3D, follow live planetary orbits across the Solar System, or place one star per day in a shared community constellation.

---

## Features

- **3D Night Sky Observatory** — J2000 celestial sphere with a 40,000-star Milky Way band, 39 cataloged bright stars, and 8 constellations with blackbody spectral colors and close-up animated stellar surfaces.
- **Deep-Sky Objects in 3D** — Orbit M31 Andromeda, the Orion Nebula (M42), the Pleiades (M45), the Crab Nebula (M1), the Ring Nebula (M57), Hercules (M13), and Sagittarius A\* from any angle, with Optical, JWST Infrared, and H-α filters.
- **Live Solar System & J2000 Date Picker** — Explore Sol, all 9 worlds (including Pluto & Charon), 10 selectable moons, 1P/Halley with solar-aligned tails, the Asteroid Belt, and the Kuiper Belt with real-time orbital motion, lunar eclipses, and an interactive UTC date picker (`1900`–`2150`).
- **Community Star Vault** — Ignite one star per day with a title, a short note, and a spectral class, send resonance ripples to other stars, and browse the shared spiral constellation.
- **Photo Mode, Audio & Sharing** — Capture Signed Card or Raw 3D PNG screenshots with `P`, launch a guided Cosmic Tour, enable Web Audio space ambience, press `H` for Zen mode, search with `/`, or copy a direct link to any object.
- **Monority OLED Interface & Mobile Touch** — High-contrast dark interface with keyboard shortcuts, built-in guide, native touch orbit and pinch-zoom, and adaptive mobile rendering.

---

## Realms

| Realm | Focus | Highlights |
| --- | --- | --- |
| **Observatory** | Deep-sky exploration | 40,000-star Galactic band, 39 catalog stars, 8 constellations, 3D Andromeda & Messier objects, Sagittarius A\*, Optical / JWST IR / H-α filters |
| **Solar System** | Planetary orbits | Sol, 9 worlds, 10 selectable moons, 1P/Halley comet, live J2000 motion, Earth clouds & night lights, lunar eclipse shadows |
| **Community Vault** | Shared constellation | 1 star per UTC day, spectral class picker, resonance ripples, Cosmic Tour, direct link sharing |

---

## Privacy & Sessions

- **No Accounts** — Browse everything and ignite stars without signing up or giving an email address.
- **Signed Session Cookie** — Daily star limits and author deletion rights are handled with a single signed `HttpOnly` cookie.
- **Moderation & Rate Limiting** — Server-side validation, action cooldowns, and community reporting keep the Vault clean.

---

## Tech Stack

- **3D Engine:** Three.js, custom GLSL shaders, HDR bloom
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, Monority UI
- **Audio:** Web Audio API ambient synth and resonance chimes
- **Backend:** Express REST API with file-backed Vault storage

---

## License

**Copyright © 2026 Monority. All Rights Reserved.**

The application is free for personal viewing and exploration. Copying, modifying, reusing source code or visual assets, or redistributing without written permission is prohibited. See [`LICENSE`](./LICENSE) for full terms.
