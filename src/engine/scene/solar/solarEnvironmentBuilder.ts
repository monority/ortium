import * as THREE from 'three';
import { SOL_BODY } from '../../../data/celestialCatalog';

export interface SolarEnvironmentRuntime {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSolarEnvironment(): SolarEnvironmentRuntime {
  const group = new THREE.Group();

  // 1. Subtle interplanetary Zodiacal Light disk in the ecliptic plane
  const zodiacGeo = new THREE.RingGeometry(SOL_BODY.radius * 1.45, 295, 96, 1);
  const zodiacMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      uniform float uTime;
      void main() {
        float r = length(vPos.xy);
        float inner = smoothstep(23.0, 44.0, r);
        float outer = pow(max(0.0, 1.0 - (r - 23.0) / 272.0), 2.35);
        float ang = atan(vPos.y, vPos.x);
        float dustBand = 0.84 + 0.16 * sin(ang * 2.0 + r * 0.03 - uTime * 0.04);
        vec3 col = mix(vec3(0.75, 0.64, 0.48), vec3(1.0, 0.86, 0.62), outer);
        gl_FragColor = vec4(col, inner * outer * dustBand * 0.058);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const zodiacMesh = new THREE.Mesh(zodiacGeo, zodiacMat);
  zodiacMesh.rotation.x = -Math.PI / 2;
  zodiacMesh.renderOrder = -3;
  group.add(zodiacMesh);

  // 2. Radial solar wind plasma streamers radiating outward from Sol's chromosphere
  const rand = mulberry32(5778);
  const count = 320;
  const dirs = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const lon = rand() * Math.PI * 2;
    // Concentrate slightly near active solar latitudes & ecliptic plane
    const lat = (rand() - 0.5) * Math.PI * 0.68;
    const cosL = Math.cos(lat);
    dirs[i * 3] = cosL * Math.cos(lon);
    dirs[i * 3 + 1] = Math.sin(lat);
    dirs[i * 3 + 2] = cosL * Math.sin(lon);
    seeds[i] = rand();
    speeds[i] = 0.065 + rand() * 0.095;
  }

  const windGeo = new THREE.BufferGeometry();
  windGeo.setAttribute('position', new THREE.BufferAttribute(dirs, 3));
  windGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  windGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

  const windMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseRadius: { value: SOL_BODY.radius * 1.08 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aSpeed;
      varying float vLife;
      uniform float uTime;
      uniform float uBaseRadius;

      void main() {
        float life = fract(aSeed + uTime * aSpeed);
        vLife = life;
        float radius = uBaseRadius + pow(life, 1.35) * 34.0;
        // Subtle Parker spiral twist with distance
        float twist = life * 0.35;
        float ct = cos(twist);
        float st = sin(twist);
        vec3 dir = vec3(
          position.x * ct - position.z * st,
          position.y,
          position.x * st + position.z * ct
        );
        vec4 mv = modelViewMatrix * vec4(dir * radius, 1.0);
        gl_PointSize = clamp((1.0 - life * 0.55) * 145.0 / max(10.0, -mv.z), 1.2, 6.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLife;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float r = length(uv) * 2.0;
        if (r > 1.0) discard;
        float fade = smoothstep(0.0, 0.14, vLife) * pow(1.0 - vLife, 1.8);
        float soft = exp(-r * r * 4.5);
        vec3 col = mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.94, 0.78), 1.0 - vLife);
        gl_FragColor = vec4(col, soft * fade * 0.36);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const windPoints = new THREE.Points(windGeo, windMat);
  windPoints.frustumCulled = false;
  group.add(windPoints);

  return {
    group,
    update(elapsed) {
      zodiacMat.uniforms.uTime.value = elapsed;
      windMat.uniforms.uTime.value = elapsed;
    },
    dispose() {
      zodiacGeo.dispose();
      zodiacMat.dispose();
      windGeo.dispose();
      windMat.dispose();
    },
  };
}
