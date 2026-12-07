import * as THREE from 'three';

const METEOR_COUNT = 5;
const DOME_RADIUS = 195;

interface MeteorSlot {
  active: boolean;
  age: number;
  duration: number;
  cooldown: number;
  origin: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  length: number;
}

export interface MeteorStreakLayer {
  group: THREE.Group;
  setEnabled: (enabled: boolean) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

const _head = new THREE.Vector3();
const _tail = new THREE.Vector3();
const _randDir = new THREE.Vector3();

function spawnSlot(slot: MeteorSlot) {
  const u = Math.random() * 2 - 1;
  const phi = Math.random() * Math.PI * 2;
  const s = Math.sqrt(Math.max(0, 1 - u * u));
  slot.origin.set(s * Math.cos(phi), u, s * Math.sin(phi)).multiplyScalar(DOME_RADIUS);

  // Tangent glide vector across the celestial dome
  _randDir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
  slot.dir.crossVectors(slot.origin, _randDir).normalize();
  slot.active = true;
  slot.age = 0;
  slot.duration = 0.75 + Math.random() * 0.65;
  slot.speed = 58 + Math.random() * 44;
  slot.length = 11 + Math.random() * 12;
}

export function buildMeteorStreakLayer(): MeteorStreakLayer {
  const group = new THREE.Group();
  const positions = new Float32Array(METEOR_COUNT * 2 * 3);
  const colors = new Float32Array(METEOR_COUNT * 2 * 3);

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', colAttr);

  const mat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  group.add(lines);

  const slots: MeteorSlot[] = Array.from({ length: METEOR_COUNT }, (_, i) => ({
    active: false,
    age: 0,
    duration: 1,
    cooldown: 2.2 + i * 3.1 + Math.random() * 3.5,
    origin: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    speed: 70,
    length: 14,
  }));

  let enabled =
    typeof window === 'undefined' ||
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    group,
    setEnabled(next) {
      enabled = next;
      lines.visible = next;
    },
    update(dt) {
      if (!enabled) return;
      let dirty = false;

      for (let i = 0; i < METEOR_COUNT; i += 1) {
        const slot = slots[i];
        const base = i * 6;
        if (!slot.active) {
          slot.cooldown -= dt;
          if (slot.cooldown <= 0) {
            spawnSlot(slot);
          } else {
            continue;
          }
        }

        slot.age += dt;
        const t = slot.age / slot.duration;
        if (t >= 1) {
          slot.active = false;
          slot.cooldown = 4.5 + Math.random() * 9.5;
          colors[base] = colors[base + 1] = colors[base + 2] = 0;
          colors[base + 3] = colors[base + 4] = colors[base + 5] = 0;
          dirty = true;
          continue;
        }

        const fade = Math.sin(t * Math.PI);
        const travel = slot.age * slot.speed;
        _head.copy(slot.origin).addScaledVector(slot.dir, travel);
        _tail.copy(_head).addScaledVector(slot.dir, -slot.length * (0.45 + 0.55 * fade));

        positions[base] = _head.x;
        positions[base + 1] = _head.y;
        positions[base + 2] = _head.z;
        positions[base + 3] = _tail.x;
        positions[base + 4] = _tail.y;
        positions[base + 5] = _tail.z;

        const bright = fade * 0.92;
        colors[base] = bright * 0.96;
        colors[base + 1] = bright * 0.97;
        colors[base + 2] = bright;
        colors[base + 3] = 0;
        colors[base + 4] = 0;
        colors[base + 5] = 0;
        dirty = true;
      }

      if (dirty) {
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
      }
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
