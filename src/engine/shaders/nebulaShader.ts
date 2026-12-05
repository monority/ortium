import * as THREE from 'three';

const SKY_DOME_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// 100% native-resolution mathematical obsidian sky: whisper-quiet J2000 Galactic ambient backing
// so the 40,000 razor-sharp 3D stars are the true visual hero (zero stretched 2D textures)
const SKY_DOME_FRAG = /* glsl */ `
  varying vec3 vDir;
  uniform float uTime;
  uniform float uGalacticGain;
  uniform float uZodiacalGain;
  uniform float uVaultGlow;
  uniform float uFilter;

  // Exact J2000 Equatorial -> Galactic frame (NGP: RA 12h51m Dec +27.13°, Core: RA 17h45m Dec -28.94°)
  vec3 toSkyFrame(vec3 d) {
    const vec3 galUp = vec3(0.1981, 0.4560, 0.8677);
    const vec3 galCenter = vec3(0.8734, -0.4839, 0.0550);
    const vec3 galEast = vec3(0.4450, 0.7469, -0.4940);
    return vec3(dot(d, galEast), dot(d, galUp), -dot(d, galCenter));
  }

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.13 + vec3(1.4, -0.9, 0.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    vec3 g = toSkyFrame(d);

    // Restrained, velvet-dark J2000 Galactic glow backing the 40,000-star 3D river
    float warp = (fbm(g * 3.4) - 0.5) * 0.065;
    float lat = g.y + warp;
    float broadBand = exp(-abs(lat) * 6.4);
    float coreBand = exp(-abs(lat) * 15.5);
    float coreLon = smoothstep(-0.35, 0.94, -g.z);
    float bulge = exp(-length(vec2(g.x * 1.55, lat * 3.4)) * 2.8) * coreLon;

    // Subtle dark Great Rift dust split along the galactic plane
    float dustNoise = fbm(g * 7.8 + vec3(2.1, -1.3, 0.9));
    float rift = exp(-lat * lat * 320.0) * (0.55 + 0.45 * smoothstep(0.28, 0.76, dustNoise));
    float dustMask = 1.0 - clamp(rift * 0.88, 0.0, 0.92);

    // Whisper-subtle unresolved starlight haze (kept dark so the 40,000 crisp stars dominate)
    vec3 slateHalo = vec3(0.014, 0.022, 0.042) * broadBand * (0.55 + 0.45 * dustNoise);
    vec3 ivoryRiver = vec3(0.036, 0.038, 0.048) * coreBand * (0.48 + 0.52 * coreLon);
    vec3 warmBulge = vec3(0.095, 0.064, 0.036) * bulge;
    vec3 milkyWay = (slateHalo + ivoryRiver + warmBulge) * dustMask;

    // Subtle J2000 Barnard's Loop crimson H-alpha arc framing Orion (RA 5.62h, Dec -2.2 deg)
    const vec3 orionCenter = vec3(-0.9943, -0.0384, -0.0992);
    float angOrion = acos(clamp(dot(d, orionCenter), -1.0, 1.0));
    float barnardArc = exp(-pow((angOrion - 0.145) * 30.0, 2.0))
                     * smoothstep(-0.14, 0.06, d.z - orionCenter.z);
    milkyWay += vec3(0.065, 0.015, 0.022) * barnardArc;

    // Spectral wavelength transforms (Optical = 0, JWST IR = 1, H-alpha = 2)
    if (uFilter > 0.5 && uFilter < 1.5) {
      vec3 irRift = vec3(0.11, 0.045, 0.016) * rift * broadBand;
      milkyWay = milkyWay * vec3(1.15, 0.72, 0.42) + irRift + vec3(0.09, 0.035, 0.012) * barnardArc;
    } else if (uFilter >= 1.5) {
      milkyWay = milkyWay * vec3(0.75, 0.50, 1.15)
               + vec3(0.24, 0.04, 0.065) * barnardArc
               + vec3(0.04, 0.09, 0.18) * bulge;
    }

    vec3 inkVoid = vec3(0.0012, 0.0015, 0.0026);
    vec3 zodiacal = vec3(0.048, 0.042, 0.032) * exp(-abs(d.y) * 10.5) * uZodiacalGain;
    float vaultWave = 0.86 + 0.14 * sin(atan(d.x, -d.z) * 2.0 + uTime * 0.05);
    vec3 vaultHorizon = vec3(0.075, 0.056, 0.028) * exp(-abs(d.y) * 6.8) * vaultWave * uVaultGlow;

    gl_FragColor = vec4(inkVoid + milkyWay * uGalacticGain + zodiacal + vaultHorizon, 1.0);
  }
`;

export interface GalacticSkyDome {
  mesh: THREE.Mesh;
  setAtmosphere: (galactic: number, zodiacal: number, vault: number) => void;
  setFilter: (filterIndex: number) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function createGalacticNebulaDome(isSoftwareGl = false): GalacticSkyDome {
  const geo = new THREE.SphereGeometry(1350, isSoftwareGl ? 24 : 36, isSoftwareGl ? 16 : 24);
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_DOME_VERT,
    fragmentShader: SKY_DOME_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uGalacticGain: { value: 1.0 },
      uZodiacalGain: { value: 0.0 },
      uVaultGlow: { value: 0.0 },
      uFilter: { value: 0.0 },
    },
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -12;

  return {
    mesh,
    setAtmosphere(galactic, zodiacal, vault) {
      mat.uniforms.uGalacticGain.value = galactic;
      mat.uniforms.uZodiacalGain.value = zodiacal;
      mat.uniforms.uVaultGlow.value = vault;
    },
    setFilter(filterIndex) {
      mat.uniforms.uFilter.value = filterIndex;
    },
    update(elapsed) {
      mat.uniforms.uTime.value = elapsed;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
