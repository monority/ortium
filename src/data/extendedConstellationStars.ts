import { raDecToCartesian } from '../astronomy/j2000Projection';
import type { ObservatoryStar } from './observatoryCatalog';
import type { PhotospherePreset, SpectralKey } from './spectralCatalog';

type CompactStar = [
  id: string, name: string, designation: string, constellation: string,
  spectralType: string, spectralKey: SpectralKey, preset: PhotospherePreset,
  mag: number, distLy: string, tempK: number, lum: number, radSol: number,
  raH: number, decDeg: number, shellR: number, visR: number, note: string,
];

function buildStars(rows: CompactStar[]): ObservatoryStar[] {
  return rows.map(([
    id, name, designation, constellation, spectralType, spectralKey, photospherePreset,
    magnitude, distanceLy, tempKelvin, luminositySolar, radiusSolar,
    raHours, decDeg, shellR, visualRadius, note,
  ]) => ({
    id, name, designation, constellation, spectralType, spectralKey, photospherePreset,
    magnitude, distanceLy, temperatureK: `${tempKelvin.toLocaleString('en-US')} K`,
    tempKelvin, luminositySolar, radiusSolar, raHours, decDeg,
    featured: magnitude <= 1.25,
    note,
    position: raDecToCartesian(raHours, decDeg, shellR),
    visualRadius,
  }));
}

export const EXTENDED_CONSTELLATION_STARS: ObservatoryStar[] = buildStars([
  // Gemini
  ['castor', 'Castor', 'α Geminorum', 'Gemini', 'A1V + A2Vm', 'A', 'main-white', 1.58, '51 ly', 10286, 52, 2.4, 7.577, 31.89, 126, 1.02, 'Sextuple star system marking the northern twin of Gemini.'],
  ['pollux', 'Pollux', 'β Geminorum', 'Gemini', 'K0III', 'K', 'giant-orange', 1.14, '33.8 ly', 4666, 32.7, 9.0, 7.755, 28.03, 118, 1.32, 'Closest orange giant to Sol, hosting exoplanet Pollux b.'],
  ['alhena', 'Alhena', 'γ Geminorum', 'Gemini', 'A1.5IV+', 'A', 'main-white', 1.93, '109 ly', 9260, 123, 3.3, 6.629, 16.40, 134, 0.92, 'Subgiant marking the southern foot of Gemini along the Milky Way.'],
  ['wasat', 'Wasat', 'δ Geminorum', 'Gemini', 'F0IV', 'G', 'main-white', 3.53, '60.5 ly', 6900, 10, 2.1, 7.335, 21.98, 130, 0.78, 'Triple subgiant near the ecliptic where Clyde Tombaugh discovered Pluto.'],

  // Leo
  ['regulus', 'Regulus', 'α Leonis', 'Leo', 'B8IVn', 'O', 'supergiant-blue', 1.35, '79.3 ly', 12460, 288, 3.1, 10.140, 11.97, 124, 1.18, 'Rapidly spinning quadruple blue-white star at the heart of Leo.'],
  ['denebola', 'Denebola', 'β Leonis', 'Leo', 'A3Va', 'A', 'main-white', 2.14, '35.9 ly', 8500, 15, 1.7, 11.818, 14.57, 120, 0.92, 'Debris-disk A-type star forming the tail tip of Leo.'],
  ['algieba', 'Algieba', 'γ Leonis', 'Leo', 'K1III + G7III', 'K', 'giant-orange', 2.08, '130 ly', 4470, 320, 31.9, 10.333, 19.84, 134, 0.98, 'Golden binary giant curving along the Sickle of Leo.'],
  ['zosma', 'Zosma', 'δ Leonis', 'Leo', 'A4V', 'A', 'main-white', 2.56, '58.4 ly', 8296, 15.5, 2.1, 11.235, 20.52, 128, 0.84, 'Fast-rotating main-sequence star marking the dorsal ridge of Leo.'],

  // Aquila
  ['altair', 'Altair', 'α Aquilae', 'Aquila', 'A7V', 'A', 'main-white', 0.77, '16.7 ly', 7550, 10.6, 1.8, 19.846, 8.87, 112, 1.42, 'Nearby oblate star completing the Summer Triangle with Vega and Deneb.'],
  ['tarazed', 'Tarazed', 'γ Aquilae', 'Aquila', 'K3II', 'K', 'giant-orange', 2.72, '395 ly', 4210, 2960, 95, 19.771, 10.61, 142, 0.88, 'Luminous orange bright giant flanking Altair to the north.'],
  ['alshain', 'Alshain', 'β Aquilae', 'Aquila', 'G8IV', 'G', 'giant-orange', 3.71, '44.7 ly', 5100, 6.0, 3.1, 19.922, 6.41, 124, 0.76, 'Warm yellow subgiant balancing Tarazed south of Altair.'],

  // Pegasus & Andromeda
  ['markab', 'Markab', 'α Pegasi', 'Pegasus', 'A0IV', 'A', 'main-white', 2.49, '133 ly', 9765, 160, 4.7, 23.079, 15.21, 134, 0.88, 'Southwestern corner of the Great Square of Pegasus.'],
  ['scheat', 'Scheat', 'β Pegasi', 'Pegasus', 'M2.5II-III', 'M', 'supergiant-red', 2.42, '196 ly', 3689, 1500, 95, 23.063, 28.08, 138, 1.04, 'Cool red giant anchoring the northwestern vertex of the Great Square.'],
  ['algenib', 'Algenib', 'γ Pegasi', 'Pegasus', 'B2IV', 'O', 'supergiant-blue', 2.84, '390 ly', 21179, 5840, 4.8, 0.221, 15.18, 144, 0.84, 'Pulsating Beta Cephei blue subgiant at the southeastern corner of Pegasus.'],
  ['enif', 'Enif', 'ε Pegasi', 'Pegasus', 'K2Ib', 'K', 'giant-orange', 2.38, '690 ly', 4337, 5000, 185, 21.736, 9.88, 148, 0.96, 'Orange supergiant marking the nose of Pegasus.'],
  ['alpheratz', 'Alpheratz', 'α Andromedae', 'Andromeda', 'B8IVpMnHg', 'O', 'supergiant-blue', 2.06, '97 ly', 13800, 240, 2.7, 0.140, 29.09, 130, 0.98, 'Mercury-manganese binary linking Andromeda to the Great Square of Pegasus.'],
  ['mirach', 'Mirach', 'β Andromedae', 'Andromeda', 'M0IIIa', 'M', 'supergiant-red', 2.05, '197 ly', 3842, 1995, 100, 1.162, 35.62, 138, 1.08, 'Red giant guidepost pointing straight north toward M31 Andromeda.'],
  ['almach', 'Almach', 'γ Andromedae', 'Andromeda', 'K3IIb + B8V', 'K', 'giant-orange', 2.26, '350 ly', 4500, 2000, 80, 2.065, 42.33, 142, 0.98, 'Quadruple golden-and-sapphire star at the eastern foot of Andromeda.'],

  // Perseus
  ['mirfak', 'Mirfak', 'α Persei', 'Perseus', 'F5Ib', 'G', 'giant-orange', 1.80, '510 ly', 6350, 5000, 68, 3.405, 49.86, 144, 1.04, 'Yellow-white supergiant dominating the Alpha Persei open cluster.'],
  ['algol', 'Algol', 'β Persei', 'Perseus', 'B8V + K0IV', 'O', 'supergiant-blue', 2.12, '90 ly', 13000, 182, 2.7, 3.136, 40.96, 130, 0.96, 'Archetypal eclipsing binary dimming every 2.87 days in Perseus.'],
  ['atik', 'Atik', 'ζ Persei', 'Perseus', 'B1Ib', 'O', 'supergiant-blue', 2.85, '750 ly', 20800, 47000, 26.9, 3.902, 31.88, 148, 0.84, 'Blue supergiant anchoring the southern leg of Perseus.'],

  // Sagittarius — Teapot framing Sagittarius A*
  ['kaus-australis', 'Kaus Australis', 'ε Sagittarii', 'Sagittarius', 'B9.5III', 'A', 'main-white', 1.85, '143 ly', 9960, 363, 6.8, 18.403, -34.38, 134, 0.98, 'Brightest star in Sagittarius anchoring the base of the Teapot spout.'],
  ['nunki', 'Nunki', 'σ Sagittarii', 'Sagittarius', 'B2.5V', 'O', 'supergiant-blue', 2.05, '228 ly', 18890, 3300, 4.5, 18.921, -26.30, 138, 0.94, 'Hot blue star defining the upper handle of the Sagittarius Teapot.'],
  ['ascella', 'Ascella', 'ζ Sagittarii', 'Sagittarius', 'A2III', 'A', 'main-white', 2.59, '88 ly', 9000, 31, 2.5, 19.043, -29.88, 130, 0.84, 'Binary A-type giant forming the lower handle of the Teapot.'],
  ['kaus-borealis', 'Kaus Borealis', 'λ Sagittarii', 'Sagittarius', 'K1IIIb', 'K', 'giant-orange', 2.81, '78.2 ly', 4770, 52, 11, 18.466, -25.42, 128, 0.84, 'Orange giant crowning the lid of the Sagittarius Teapot.'],

  // Crux & Centaurus — Southern Milky Way
  ['acrux', 'Acrux', 'α Crucis', 'Crux', 'B0.5IV + B1V', 'O', 'supergiant-blue', 0.76, '320 ly', 28000, 25000, 7.8, 12.443, -63.10, 138, 1.38, 'Multiple blue star anchoring the southern foot of the Southern Cross.'],
  ['mimosa', 'Mimosa', 'β Crucis', 'Crux', 'B0.5III', 'O', 'supergiant-blue', 1.25, '280 ly', 27000, 34000, 8.4, 12.795, -59.69, 136, 1.24, 'Hot blue giant tipping the eastern beam of Crux beside the Jewel Box.'],
  ['gacrux', 'Gacrux', 'γ Crucis', 'Crux', 'M3.5III', 'M', 'supergiant-red', 1.63, '88.6 ly', 3689, 820, 84, 12.519, -57.11, 128, 1.12, 'Nearest M-type red giant to Sol, crowning the top of the Southern Cross.'],
  ['imai', 'Imai', 'δ Crucis', 'Crux', 'B2IV', 'O', 'supergiant-blue', 2.79, '345 ly', 22570, 10000, 8.0, 12.252, -58.75, 140, 0.82, 'Rapidly spinning subgiant marking the western arm of Crux.'],
  ['rigil-kentaurus', 'Alpha Centauri', 'α Centauri AB', 'Centaurus', 'G2V + K1V', 'G', 'giant-orange', -0.27, '4.37 ly', 5790, 1.52, 1.22, 14.660, -60.83, 104, 1.58, 'Closest star system to Sol, binary solar-twin anchor paired with Proxima.'],
  ['hadar', 'Hadar', 'β Centauri', 'Centaurus', 'B1III', 'O', 'supergiant-blue', 0.61, '390 ly', 25000, 41700, 8.6, 14.064, -60.37, 140, 1.44, 'Triple blue-white giant pairing with Alpha Centauri as Southern Pointers.'],
  ['menkent', 'Menkent', 'θ Centauri', 'Centaurus', 'K0III', 'K', 'giant-orange', 2.06, '58.8 ly', 4980, 60, 10.6, 14.111, -36.37, 126, 0.92, 'Orange giant marking the northern shoulder of Centaurus.'],

  // Boötes, Auriga, Virgo, Draco & Ursa Minor
  ['izar', 'Izar', 'ε Boötis', 'Boötes', 'K0II-III + A2V', 'K', 'giant-orange', 2.37, '203 ly', 4550, 501, 33, 14.750, 27.07, 136, 0.92, 'Contrasting orange-and-blue double star above Arcturus in Boötes.'],
  ['seginus', 'Seginus', 'γ Boötis', 'Boötes', 'A7III', 'A', 'main-white', 3.03, '86.8 ly', 7800, 33, 3.5, 14.535, 38.31, 130, 0.8, 'Delta Scuti variable marking the western shoulder of Boötes.'],
  ['nekkar', 'Nekkar', 'β Boötis', 'Boötes', 'G8IIIa', 'G', 'giant-orange', 3.52, '225 ly', 4932, 194, 21.5, 15.032, 40.39, 138, 0.78, 'Flare-active yellow giant crowning the apex of Boötes.'],
  ['capella', 'Capella', 'α Aurigae', 'Auriga', 'G8III + G0III', 'G', 'giant-orange', 0.08, '42.9 ly', 4970, 78.7, 11.9, 5.278, 46.00, 116, 1.62, 'Quadruple golden giant star shining brightly at the top of the Winter Hexagon.'],
  ['menkalinan', 'Menkalinan', 'β Aurigae', 'Auriga', 'A1IV', 'A', 'main-white', 1.90, '81.1 ly', 9350, 48, 2.8, 5.992, 44.95, 128, 0.94, 'Eclipsing twin A-type subgiant forming the eastern shoulder of Auriga.'],
  ['hassaleh', 'Hassaleh', 'ι Aurigae', 'Auriga', 'K3II', 'K', 'giant-orange', 2.69, '494 ly', 4160, 700, 127, 4.950, 33.17, 144, 0.88, 'Orange bright giant anchoring the southwestern vertex of Auriga.'],
  ['spica', 'Spica', 'α Virginis', 'Virgo', 'B1III-IV', 'O', 'supergiant-blue', 0.97, '250 ly', 25300, 20512, 7.5, 13.420, -11.16, 136, 1.38, 'Close ellipsoidal blue binary gleaming along the ecliptic in Virgo.'],
  ['porrima', 'Porrima', 'γ Virginis', 'Virgo', 'F0V + F0V', 'G', 'main-white', 2.74, '38.1 ly', 7100, 4.1, 1.4, 12.694, -1.45, 122, 0.84, 'Twin yellow-white binary curving westward from Spica.'],
  ['vindemiatrix', 'Vindemiatrix', 'ε Virginis', 'Virgo', 'G8III', 'G', 'giant-orange', 2.83, '109.6 ly', 5086, 77, 10.6, 13.036, 10.96, 132, 0.84, 'Yellow giant marking the northern arm of Virgo.'],
  ['eltanin', 'Eltanin', 'γ Draconis', 'Draco', 'K5III', 'K', 'giant-orange', 2.23, '154 ly', 3930, 471, 48.2, 17.943, 51.49, 136, 0.96, 'Brightest star in Draco, heading toward a close passage past Sol in 1.5M years.'],
  ['rastaban', 'Rastaban', 'β Draconis', 'Draco', 'G2Ib-IIa', 'G', 'giant-orange', 2.79, '380 ly', 5160, 950, 40, 17.507, 52.30, 142, 0.88, 'Yellow supergiant pairing with Eltanin in the head of Draco.'],
  ['thuban', 'Thuban', 'α Draconis', 'Draco', 'A0III', 'A', 'main-white', 3.65, '303 ly', 10100, 120, 3.4, 14.073, 64.38, 140, 0.78, 'Ancient North Pole star during the construction of the Great Pyramid of Giza.'],
  ['kochab', 'Kochab', 'β Ursae Minoris', 'Ursa Minor', 'K4III', 'K', 'giant-orange', 2.08, '130.9 ly', 4030, 390, 42.1, 14.845, 74.16, 134, 0.98, 'Orange giant guardian of the north pole anchoring the bowl of the Little Dipper.'],
  ['pherkad', 'Pherkad', 'γ Ursae Minoris', 'Ursa Minor', 'A2III', 'A', 'main-white', 3.05, '487 ly', 8280, 1100, 15, 15.345, 71.83, 144, 0.82, 'Fast-spinning white giant pairing with Kochab in Ursa Minor.'],
  ['yildun', 'Yildun', 'δ Ursae Minoris', 'Ursa Minor', 'A1Vn', 'A', 'main-white', 4.35, '172 ly', 9911, 47.7, 2.8, 17.537, 86.59, 136, 0.72, 'Circumpolar A-type star stepping directly from Polaris along the Little Dipper handle.'],
]);
