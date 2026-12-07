import { raDecToCartesian } from '../astronomy/j2000Projection';
import type { ObservatoryStar } from './observatoryCatalog';

export const CONSTELLATION_STARS: ObservatoryStar[] = [
  // Ursa Major — Big Dipper (true J2000 northern hemisphere)
  {
    id: 'dubhe', name: 'Dubhe', designation: 'α Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'K0III', spectralKey: 'K', photospherePreset: 'giant-orange',
    magnitude: 1.79, distanceLy: '123 ly', temperatureK: '4,660 K', tempKelvin: 4660,
    luminositySolar: 316, radiusSolar: 30, raHours: 11.062, decDeg: 61.75,
    note: 'Orange giant lip star of the Big Dipper pointer pair aiming toward Polaris.',
    position: raDecToCartesian(11.062, 61.75, 132), visualRadius: 1.05,
  },
  {
    id: 'merak', name: 'Merak', designation: 'β Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'A1V', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 2.37, distanceLy: '79.7 ly', temperatureK: '9,377 K', tempKelvin: 9377,
    luminositySolar: 63, radiusSolar: 3.0, raHours: 11.031, decDeg: 56.38,
    note: 'Dust-ringed main-sequence A-type star forming the southern pointer of Ursa Major.',
    position: raDecToCartesian(11.031, 56.38, 128), visualRadius: 0.86,
  },
  {
    id: 'phecda', name: 'Phecda', designation: 'γ Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'A0Ve', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 2.44, distanceLy: '83.2 ly', temperatureK: '9,355 K', tempKelvin: 9355,
    luminositySolar: 65, radiusSolar: 3.0, raHours: 11.897, decDeg: 53.69,
    note: 'Rapidly spinning Ae emission star anchoring the inner base of the Big Dipper bowl.',
    position: raDecToCartesian(11.897, 53.69, 129), visualRadius: 0.84,
  },
  {
    id: 'megrez', name: 'Megrez', designation: 'δ Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'A3V', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 3.31, distanceLy: '80.5 ly', temperatureK: '9,480 K', tempKelvin: 9480,
    luminositySolar: 14, radiusSolar: 1.4, raHours: 12.257, decDeg: 57.03,
    note: 'Faintest of the seven Big Dipper stars, joining the bowl to its sweeping handle.',
    position: raDecToCartesian(12.257, 57.03, 128), visualRadius: 0.72,
  },
  {
    id: 'alioth', name: 'Alioth', designation: 'ε Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'A1IIIp', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 1.77, distanceLy: '82.6 ly', temperatureK: '9,020 K', tempKelvin: 9020,
    luminositySolar: 102, radiusSolar: 4.1, raHours: 12.900, decDeg: 55.96,
    note: 'Brightest star in Ursa Major, a chemically peculiar magnetic Ap variable.',
    position: raDecToCartesian(12.900, 55.96, 129), visualRadius: 1.02,
  },
  {
    id: 'mizar', name: 'Mizar', designation: 'ζ Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'A2V', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 2.23, distanceLy: '82.9 ly', temperatureK: '9,000 K', tempKelvin: 9000,
    luminositySolar: 33, radiusSolar: 2.4, raHours: 13.399, decDeg: 54.93,
    note: 'Quadruple star system paired optically with Alcor at the bend of the handle.',
    position: raDecToCartesian(13.399, 54.93, 130), visualRadius: 0.9,
  },
  {
    id: 'alkaid', name: 'Alkaid', designation: 'η Ursae Majoris', constellation: 'Ursa Major',
    spectralType: 'B3V', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.86, distanceLy: '104 ly', temperatureK: '15,540 K', tempKelvin: 15540,
    luminositySolar: 594, radiusSolar: 3.4, raHours: 13.792, decDeg: 49.31,
    note: 'Hot young blue-white star marking the easternmost tip of the Big Dipper.',
    position: raDecToCartesian(13.792, 49.31, 133), visualRadius: 0.98,
  },

  // Cassiopeia — iconic W-shape directly along the galactic plane
  {
    id: 'caph', name: 'Caph', designation: 'β Cassiopeiae', constellation: 'Cassiopeia',
    spectralType: 'F2III', spectralKey: 'G', photospherePreset: 'giant-orange',
    magnitude: 2.27, distanceLy: '54.7 ly', temperatureK: '7,079 K', tempKelvin: 7079,
    luminositySolar: 27.3, radiusSolar: 3.5, raHours: 0.153, decDeg: 59.15,
    note: 'Fast-rotating Delta Scuti variable marking the western edge of Cassiopeia’s W.',
    position: raDecToCartesian(0.153, 59.15, 130), visualRadius: 0.88,
  },
  {
    id: 'schedar', name: 'Schedar', designation: 'α Cassiopeiae', constellation: 'Cassiopeia',
    spectralType: 'K0IIIa', spectralKey: 'K', photospherePreset: 'giant-orange',
    magnitude: 2.23, distanceLy: '228 ly', temperatureK: '4,552 K', tempKelvin: 4552,
    luminositySolar: 676, radiusSolar: 42.1, raHours: 0.675, decDeg: 56.54,
    note: 'Warm orange giant forming the lower western vertex of Cassiopeia.',
    position: raDecToCartesian(0.675, 56.54, 138), visualRadius: 0.98,
  },
  {
    id: 'gamma-cas', name: 'Gamma Cas', designation: 'γ Cassiopeiae', constellation: 'Cassiopeia',
    spectralType: 'B0.5IVe', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 2.47, distanceLy: '550 ly', temperatureK: '25,000 K', tempKelvin: 25000,
    luminositySolar: 34000, radiusSolar: 10.0, raHours: 0.945, decDeg: 60.72,
    note: 'Eruptive Be shell star shedding an equatorial gas disk at the center of the W.',
    position: raDecToCartesian(0.945, 60.72, 144), visualRadius: 0.94,
  },
  {
    id: 'ruchbah', name: 'Ruchbah', designation: 'δ Cassiopeiae', constellation: 'Cassiopeia',
    spectralType: 'A5IV', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 2.68, distanceLy: '99.4 ly', temperatureK: '8,400 K', tempKelvin: 8400,
    luminositySolar: 63, radiusSolar: 3.9, raHours: 1.430, decDeg: 60.24,
    note: 'Eclipsing Algol-type subgiant anchoring the eastern lower vertex of Cassiopeia.',
    position: raDecToCartesian(1.430, 60.24, 134), visualRadius: 0.82,
  },
  {
    id: 'segin', name: 'Segin', designation: 'ε Cassiopeiae', constellation: 'Cassiopeia',
    spectralType: 'B3III', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 3.37, distanceLy: '410 ly', temperatureK: '15,174 K', tempKelvin: 15174,
    luminositySolar: 2500, radiusSolar: 6.2, raHours: 1.907, decDeg: 63.67,
    note: 'Luminous blue-white giant completing the eastern peak of Cassiopeia.',
    position: raDecToCartesian(1.907, 63.67, 142), visualRadius: 0.74,
  },

  // Cygnus — Northern Cross
  {
    id: 'sadr', name: 'Sadr', designation: 'γ Cygni', constellation: 'Cygnus',
    spectralType: 'F8Iab', spectralKey: 'G', photospherePreset: 'giant-orange',
    magnitude: 2.23, distanceLy: '1,800 ly', temperatureK: '5,790 K', tempKelvin: 5790,
    luminositySolar: 33000, radiusSolar: 150, raHours: 20.370, decDeg: 40.26,
    note: 'Yellow-white supergiant at the heart of the Northern Cross surrounded by IC 1318.',
    position: raDecToCartesian(20.370, 40.26, 152), visualRadius: 1.08,
  },
  {
    id: 'gienah-cyg', name: 'Gienah', designation: 'ε Cygni', constellation: 'Cygnus',
    spectralType: 'K0III', spectralKey: 'K', photospherePreset: 'giant-orange',
    magnitude: 2.48, distanceLy: '72.7 ly', temperatureK: '4,710 K', tempKelvin: 4710,
    luminositySolar: 62, radiusSolar: 10.8, raHours: 20.770, decDeg: 33.97,
    note: 'Orange giant forming the southeastern wing of Cygnus.',
    position: raDecToCartesian(20.770, 33.97, 130), visualRadius: 0.86,
  },
  {
    id: 'fawaris', name: 'Fawaris', designation: 'δ Cygni', constellation: 'Cygnus',
    spectralType: 'A0IV', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 2.87, distanceLy: '165 ly', temperatureK: '10,500 K', tempKelvin: 10500,
    luminositySolar: 155, radiusSolar: 5.1, raHours: 19.750, decDeg: 45.13,
    note: 'Triple blue-white subgiant defining the northwestern wing of the Northern Cross.',
    position: raDecToCartesian(19.750, 45.13, 136), visualRadius: 0.8,
  },

  // Lyra — authentic pair framing M57 Ring Nebula beneath Vega
  {
    id: 'sheliak', name: 'Sheliak', designation: 'β Lyrae', constellation: 'Lyra',
    spectralType: 'B8.5Ib-II', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 3.52, distanceLy: '960 ly', temperatureK: '13,300 K', tempKelvin: 13300,
    luminositySolar: 6400, radiusSolar: 6.0, raHours: 18.835, decDeg: 33.36,
    note: 'Interactive eclipsing binary transferring gas across a luminous accretion stream beside M57.',
    position: raDecToCartesian(18.835, 33.36, 146), visualRadius: 0.82,
  },
  {
    id: 'sulafat', name: 'Sulafat', designation: 'γ Lyrae', constellation: 'Lyra',
    spectralType: 'B9III', spectralKey: 'A', photospherePreset: 'main-white',
    magnitude: 3.25, distanceLy: '620 ly', temperatureK: '10,000 K', tempKelvin: 10000,
    luminositySolar: 2430, radiusSolar: 15.4, raHours: 18.982, decDeg: 32.69,
    note: 'Blue-white giant forming the southeastern base of Lyra opposite Sheliak around M57.',
    position: raDecToCartesian(18.982, 32.69, 144), visualRadius: 0.84,
  },

  // Canis Major — completing Sirius A
  {
    id: 'wezen', name: 'Wezen', designation: 'δ Canis Majoris', constellation: 'Canis Major',
    spectralType: 'F8Ia', spectralKey: 'G', photospherePreset: 'giant-orange',
    magnitude: 1.83, distanceLy: '1,600 ly', temperatureK: '5,818 K', tempKelvin: 5818,
    luminositySolar: 82000, radiusSolar: 215, raHours: 7.140, decDeg: -26.39,
    note: 'Immense yellow-white supergiant shining along the spine of Canis Major.',
    position: raDecToCartesian(7.140, -26.39, 146), visualRadius: 1.06,
  },
  {
    id: 'adhara', name: 'Adhara', designation: 'ε Canis Majoris', constellation: 'Canis Major',
    spectralType: 'B2II', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.50, distanceLy: '430 ly', temperatureK: '22,200 K', tempKelvin: 22200,
    luminositySolar: 38700, radiusSolar: 13.9, raHours: 6.977, decDeg: -28.97,
    note: 'Brightest extreme-ultraviolet source in Earth’s sky, a luminous blue bright giant.',
    position: raDecToCartesian(6.977, -28.97, 136), visualRadius: 1.05,
  },

  // Scorpius — framing Antares near the Galactic Center
  {
    id: 'dschubba', name: 'Dschubba', designation: 'δ Scorpii', constellation: 'Scorpius',
    spectralType: 'B0.3IV', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 2.29, distanceLy: '440 ly', temperatureK: '27,400 K', tempKelvin: 27400,
    luminositySolar: 38000, radiusSolar: 6.7, raHours: 16.005, decDeg: -22.62,
    note: 'Eccentric Be binary marking the central crown of Scorpius ahead of Antares.',
    position: raDecToCartesian(16.005, -22.62, 142), visualRadius: 0.92,
  },
  {
    id: 'shaula', name: 'Shaula', designation: 'λ Scorpii', constellation: 'Scorpius',
    spectralType: 'B1.5IV', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.62, distanceLy: '570 ly', temperatureK: '25,000 K', tempKelvin: 25000,
    luminositySolar: 36300, radiusSolar: 8.8, raHours: 17.560, decDeg: -37.10,
    note: 'Hot Beta Cephei triple star forming the bright stinger of Scorpius.',
    position: raDecToCartesian(17.560, -37.10, 146), visualRadius: 1.04,
  },

  // Taurus — framing Aldebaran, M45 Pleiades & M1 Crab Nebula
  {
    id: 'aldebaran', name: 'Aldebaran', designation: 'α Tauri', constellation: 'Taurus',
    spectralType: 'K5+III', spectralKey: 'K', photospherePreset: 'giant-orange',
    magnitude: 0.86, distanceLy: '65.3 ly', temperatureK: '3,910 K', tempKelvin: 3910,
    luminositySolar: 439, radiusSolar: 44.1, raHours: 4.599, decDeg: 16.51, featured: true,
    note: 'Fiery orange giant eye of Taurus shining in front of the Hyades between Orion and the Pleiades.',
    position: raDecToCartesian(4.599, 16.51, 118), visualRadius: 1.74,
  },
  {
    id: 'elnath', name: 'Elnath', designation: 'β Tauri', constellation: 'Taurus',
    spectralType: 'B7III', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 1.65, distanceLy: '134 ly', temperatureK: '13,824 K', tempKelvin: 13824,
    luminositySolar: 700, radiusSolar: 4.2, raHours: 5.438, decDeg: 28.61,
    note: 'Luminous blue-white giant tipping the northern horn of Taurus above M1.',
    position: raDecToCartesian(5.438, 28.61, 134), visualRadius: 0.96,
  },
  {
    id: 'tianguan', name: 'Tianguan', designation: 'ζ Tauri', constellation: 'Taurus',
    spectralType: 'B2IIIpe', spectralKey: 'O', photospherePreset: 'supergiant-blue',
    magnitude: 3.00, distanceLy: '440 ly', temperatureK: '19,370 K', tempKelvin: 19370,
    luminositySolar: 5750, radiusSolar: 6.1, raHours: 5.627, decDeg: 21.14,
    note: 'Fast-spinning Be shell star tipping the southern horn of Taurus directly beside the Crab Nebula.',
    position: raDecToCartesian(5.627, 21.14, 146), visualRadius: 0.84,
  },
];
