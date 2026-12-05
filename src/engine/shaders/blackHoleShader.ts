import * as THREE from 'three';
import { RAYMARCH_GLSL_COMMON, RAYMARCH_NEBULA_VERT } from './raymarchNebulaCore';

export function createBlackHoleMaterial(
  radius: number,
  isSoftwareGl: boolean,
): THREE.ShaderMaterial {
  const steps = isSoftwareGl ? 32 : 58;
  const fragmentShader = /* glsl */ `
    ${RAYMARCH_GLSL_COMMON}

    vec3 diskPalette(float heat, float doppler) {
      // Restrained Interstellar Gargantua palette: dusty ember -> warm parchment gold -> white-hot relativistic plasma
      vec3 coolCol = vec3(0.46, 0.20, 0.08);
      vec3 midCol = vec3(0.92, 0.72, 0.44);
      vec3 hotCol = vec3(1.00, 0.97, 0.90);
      if (uFilter > 0.5 && uFilter < 1.5) {
        coolCol = vec3(0.42, 0.09, 0.03);
        midCol = vec3(0.95, 0.38, 0.10);
        hotCol = vec3(1.00, 0.80, 0.44);
      } else if (uFilter >= 1.5) {
        coolCol = vec3(0.14, 0.28, 0.72);
        midCol = vec3(0.48, 0.78, 1.00);
        hotCol = vec3(0.95, 0.98, 1.00);
      }
      vec3 base = mix(coolCol, midCol, smoothstep(0.0, 0.52, heat));
      base = mix(base, hotCol, smoothstep(0.46, 1.0, heat));
      // Relativistic Doppler beaming: approaching side intensifies into linear HDR
      return base * (0.48 + 0.92 * doppler);
    }

    void main() {
      vec3 ro = (cameraPosition - vCenterWorld) / uRadius;
      vec3 rd = normalize(vWorldPos - cameraPosition);

      float b = dot(ro, rd);
      float c = dot(ro, ro) - 1.0;
      float disc = b * b - c;
      if (disc < 0.0) discard;

      float sq = sqrt(disc);
      float tNear = max(0.0, -b - sq);
      float tFar = -b + sq;
      if (tFar <= tNear) discard;

      float camDist = length(ro);
      float closeDetail = smoothstep(13.0, 2.8, camDist);
      float scaleComp = mix(1.48, 1.0, closeDetail);

      // Elegant oblique Gargantua tilt facing Galactic Core approach
      vec3 pos = (ro + rd * tNear) * scaleComp;
      vec3 dir = rd;
      pos.yz = rot2(0.24) * pos.yz;
      dir.yz = rot2(0.24) * dir.yz;
      pos.xy = rot2(-0.18) * pos.xy;
      dir.xy = rot2(-0.18) * dir.xy;

      const int STEPS = ${steps};
      float stepLen = ((tFar - tNear) * scaleComp) / float(STEPS);
      pos += dir * ignDither(gl_FragCoord.xy) * stepLen;

      const float RS = 0.165;
      vec3 accum = vec3(0.0);
      float trans = 1.0;
      bool swallowed = false;
      float minR = 10.0;

      for (int i = 0; i < STEPS; i++) {
        float r2 = dot(pos, pos);
        float r = sqrt(max(r2, 1e-5));
        minR = min(minR, r);

        if (r < RS) {
          swallowed = true;
          trans = 0.0;
          break;
        }
        if (r > 1.15 && dot(pos, dir) > 0.0) break;

        // Geodesic gravitational lensing bend pulling behind-horizon light into upper & lower arches
        vec3 gravity = -pos * (0.048 / max(r2 * r, 0.0038));
        dir = normalize(dir + gravity * stepLen);

        // Razor-thin sheared relativistic accretion disk (Interstellar filamentary rings)
        float diskThickness = 0.011 + 0.016 * smoothstep(0.26, 0.88, r);
        float vertical = exp(-(pos.y * pos.y) / (diskThickness * diskThickness));
        if (vertical > 0.012 && r > RS * 1.48 && r < 0.90) {
          float ang = atan(pos.z, pos.x);
          float orbitalSpin = uTime * (0.48 + 0.34 / max(r, 0.22));
          float shear = ang + orbitalSpin + log(max(r, 0.15)) * 4.5;
          float turb = fbm3(vec3(cos(shear) * r * 7.5, pos.y * 18.0, sin(shear) * r * 7.5));
          float fineRings = 0.42 + 0.58 * pow(0.5 + 0.5 * sin(r * 52.0 - uTime * 1.4 + turb * 5.0), 1.6);
          float radialEnv = smoothstep(RS * 1.50, RS * 2.05, r) * smoothstep(0.90, 0.30, r);

          vec3 vel = normalize(vec3(-pos.z, 0.0, pos.x));
          float doppler = clamp(0.5 + 0.5 * dot(vel, -dir), 0.0, 1.0);
          float heat = clamp(radialEnv * (0.45 + 0.65 * turb) * (0.72 + 0.52 / max(r * 2.2, 0.42)), 0.0, 1.35);

          float density = vertical * radialEnv * fineRings * (0.38 + 0.88 * turb);
          vec3 emit = diskPalette(heat, doppler) * density * mix(0.45, 1.65, closeDetail);
          accum += trans * emit * stepLen * 4.8;
          trans *= exp(-density * stepLen * 3.1);
          if (trans < 0.02) break;
        }

        // Hairline inner photon-sphere gleam
        float photonBand = exp(-pow((r - RS * 1.42) * 44.0, 2.0));
        if (photonBand > 0.02) {
          accum += trans * diskPalette(1.0, 0.78) * photonBand * stepLen * 3.6 * mix(0.38, 1.15, closeDetail);
        }

        pos += dir * stepLen;
      }

      // Razor-sharp linear HDR Einstein photon ring (>2.0 peak triggers silky 16-bit HalfFloat bloom!)
      float einsteinRing = exp(-pow((minR - RS * 1.07) * 54.0, 2.0)) * 1.45 * mix(0.42, 1.18, closeDetail);
      accum += diskPalette(1.0, 0.92) * einsteinRing * (swallowed ? 0.95 : trans);

      float alpha = swallowed
        ? 0.995
        : clamp(1.0 - trans + max(accum.r, max(accum.g, accum.b)) * 0.65, 0.0, 0.98);
      if (alpha < 0.004 && length(accum) < 0.004) discard;
      gl_FragColor = vec4(accum, alpha);
    }
  `;

  return new THREE.ShaderMaterial({
    vertexShader: RAYMARCH_NEBULA_VERT,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: radius },
      uFilter: { value: 0 },
    },
  });
}
