import * as THREE from 'three';
import { HALLEY_COMET } from '../../data/celestialCatalog';
import type { PickedBody } from '../types';

export interface CometRuntime {
  group: THREE.Group;
  orbitLine: THREE.LineLoop;
  proxy: THREE.Mesh;
  getPosition: (out: THREE.Vector3) => void;
  getRadius: () => number;
  update: (dt: number, elapsed: number, running: boolean, timeScale: number) => void;
  dispose: () => void;
}

const _antiSun = new THREE.Vector3();
const _velDir = new THREE.Vector3();
const _dustDir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _nextPos = new THREE.Vector3();

function createTailShader(innerHex: string, outerHex: string, speed: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uIntensity: { value: 1.0 },
      uInner: { value: new THREE.Color(innerHex) }, uOuter: { value: new THREE.Color(outerHex) },
      uSpeed: { value: speed },
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime, uIntensity, uSpeed;
      uniform vec3 uInner, uOuter;
      void main() {
        float across = abs(vUv.x - 0.5) * 2.0;
        float core = exp(-across * across * 4.5);
        float along = smoothstep(0.0, 0.08, vUv.y) * pow(max(0.0, 1.0 - vUv.y), 1.65);
        float streak = 0.78 + 0.22 * sin(vUv.y * 18.0 - uTime * uSpeed + across * 6.0);
        vec3 col = mix(uOuter, uInner, core * (1.0 - vUv.y * 0.65));
        gl_FragColor = vec4(col, core * along * streak * 0.52 * uIntensity);
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
}

function createComaShader(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uIntensity: { value: 1.0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN, vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vN, vV;
      uniform float uTime, uIntensity;
      void main() {
        float ndv = abs(dot(normalize(vN), normalize(vV)));
        float glow = pow(ndv, 2.2) * (0.92 + 0.08 * sin(uTime * 2.1));
        vec3 col = mix(vec3(0.45, 0.85, 1.0), vec3(0.95, 0.99, 1.0), pow(ndv, 3.2));
        gl_FragColor = vec4(col, glow * 0.82 * uIntensity);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}

function sampleOrbit(theta: number, out: THREE.Vector3): void {
  const a = HALLEY_COMET.semiMajorAxis;
  const e = HALLEY_COMET.eccentricity;
  const b = a * Math.sqrt(1 - e * e);
  const lx = a * Math.cos(theta) - a * e;
  const lz = b * Math.sin(theta);
  const inc = THREE.MathUtils.degToRad(HALLEY_COMET.inclinationDeg);
  const arg = THREE.MathUtils.degToRad(HALLEY_COMET.argPerihelionDeg);
  const cosA = Math.cos(arg);
  const sinA = Math.sin(arg);
  const rx = lx * cosA - lz * sinA;
  const rz = lx * sinA + lz * cosA;
  out.set(rx, rz * Math.sin(inc), rz * Math.cos(inc));
}

function buildCrossedTail(width: number, length: number, innerHex: string, outerHex: string, speed: number) {
  const geo = new THREE.PlaneGeometry(width, length);
  geo.translate(0, length * 0.5, 0);
  const mat = createTailShader(innerHex, outerHex, speed);
  const pivot = new THREE.Group();
  const a = new THREE.Mesh(geo, mat);
  const b = new THREE.Mesh(geo, mat);
  b.rotation.y = Math.PI / 2;
  pivot.add(a, b);
  return { pivot, geo, mat };
}

export function createHalleyComet(
  proxyGeo: THREE.SphereGeometry,
  proxyMat: THREE.MeshBasicMaterial,
): CometRuntime {
  const group = new THREE.Group();
  const bodyAnchor = new THREE.Group();
  group.add(bodyAnchor);

  const segs = 160;
  const linePts = new Float32Array(segs * 3);
  const tmp = new THREE.Vector3();
  for (let i = 0; i < segs; i += 1) {
    sampleOrbit((i / segs) * Math.PI * 2, tmp);
    linePts[i * 3] = tmp.x;
    linePts[i * 3 + 1] = tmp.y;
    linePts[i * 3 + 2] = tmp.z;
  }
  const orbitGeo = new THREE.BufferGeometry();
  orbitGeo.setAttribute('position', new THREE.BufferAttribute(linePts, 3));
  const orbitMat = new THREE.LineBasicMaterial({ color: 0x6baed6, transparent: true, opacity: 0.22, depthWrite: false });
  const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);

  const nucleusGeo = new THREE.IcosahedronGeometry(0.68, 2);
  const posAttr = nucleusGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i += 1) {
    tmp.fromBufferAttribute(posAttr, i);
    const s = 1 + Math.sin(tmp.x * 4.2) * 0.18 + Math.cos(tmp.y * 5.1) * 0.14;
    posAttr.setXYZ(i, tmp.x * s * 1.35, tmp.y * s * 0.78, tmp.z * s * 0.85);
  }
  nucleusGeo.computeVertexNormals();
  const nucleusMat = new THREE.MeshStandardMaterial({ color: 0x565a64, roughness: 0.96, metalness: 0.04 });
  const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);

  const comaGeo = new THREE.SphereGeometry(2.4, 18, 14);
  const comaMat = createComaShader();
  bodyAnchor.add(nucleusMesh, new THREE.Mesh(comaGeo, comaMat));

  const ion = buildCrossedTail(3.4, 28, '#8CE4FF', '#2878D8', 4.6);
  const dust = buildCrossedTail(5.6, 20, '#FFF0C8', '#C9985A', 2.4);
  bodyAnchor.add(ion.pivot, dust.pivot);

  const proxy = new THREE.Mesh(proxyGeo, proxyMat);
  proxy.scale.setScalar(5.8);
  proxy.layers.set(1);
  proxy.userData = { picked: { kind: 'comet', id: 'halley' } satisfies PickedBody, label: '1P/Halley · Periodic Comet' };
  bodyAnchor.add(proxy);

  let anomaly = 0.85;
  const syncKinematics = () => {
    sampleOrbit(anomaly, bodyAnchor.position);
    sampleOrbit(anomaly + 0.02, _nextPos);
    const dist = Math.max(24, bodyAnchor.position.length());
    const activity = THREE.MathUtils.clamp(95 / dist, 0.32, 1.45);
    ion.mat.uniforms.uIntensity.value = activity;
    dust.mat.uniforms.uIntensity.value = activity * 0.85;
    comaMat.uniforms.uIntensity.value = activity;

    _antiSun.copy(bodyAnchor.position).normalize();
    ion.pivot.quaternion.setFromUnitVectors(_up, _antiSun);
    ion.pivot.scale.set(1, 0.55 + activity * 0.65, 1);

    _velDir.subVectors(_nextPos, bodyAnchor.position).normalize();
    _dustDir.copy(_antiSun).multiplyScalar(0.76).addScaledVector(_velDir, -0.42).normalize();
    dust.pivot.quaternion.setFromUnitVectors(_up, _dustDir);
    dust.pivot.scale.set(1, 0.55 + activity * 0.55, 1);
  };
  syncKinematics();

  return {
    group, orbitLine, proxy,
    getPosition: (out) => out.copy(bodyAnchor.position),
    getRadius: () => 2.2,
    update(dt, elapsed, running, timeScale) {
      if (running) {
        const dist = Math.max(26, bodyAnchor.position.length());
        anomaly += dt * timeScale * (11.5 / (dist * 0.45 + 18)) * 0.18;
        syncKinematics();
      }
      nucleusMesh.rotation.y += dt * 0.45;
      nucleusMesh.rotation.x += dt * 0.22;
      ion.mat.uniforms.uTime.value = elapsed;
      dust.mat.uniforms.uTime.value = elapsed;
      comaMat.uniforms.uTime.value = elapsed;
    },
    dispose() {
      orbitGeo.dispose(); orbitMat.dispose();
      nucleusGeo.dispose(); nucleusMat.dispose();
      comaGeo.dispose(); comaMat.dispose();
      ion.geo.dispose(); ion.mat.dispose();
      dust.geo.dispose(); dust.mat.dispose();
    },
  };
}
