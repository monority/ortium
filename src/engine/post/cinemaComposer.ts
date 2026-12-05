import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { GraphicsQuality } from '../types';

const FILMIC_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.0085 },
    uVignette: { value: 0.16 },
    uExposure: { value: 1.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVignette;
    uniform float uExposure;
    varying vec2 vUv;

    float ign(vec2 xy) {
      return fract(52.9829189 * fract(dot(xy, vec2(0.06711056, 0.00583715))));
    }

    void main() {
      vec4 col = texture2D(tDiffuse, vUv);
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignette * 2.0;
      col.rgb *= clamp(vig, 0.78, 1.0) * uExposure;
      float lum = dot(col.rgb, vec3(0.2126, 0.7152, 0.0722));
      float dither = (ign(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * uGrain;
      col.rgb = max(vec3(0.0), col.rgb + dither * (0.45 + 0.55 * smoothstep(0.0, 0.12, lum)));
      gl_FragColor = col;
    }
  `,
};

export interface CinemaPipeline {
  setExposure: (gain: number) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setPixelRatio: (ratio: number) => void;
  render: (elapsed: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export function createCinemaPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  isSoftwareGl: boolean,
  width: number,
  height: number,
): CinemaPipeline {
  const baseExposure = renderer.toneMappingExposure;

  if (isSoftwareGl) {
    return {
      setExposure(gain) { renderer.toneMappingExposure = baseExposure * gain; },
      setQuality() {},
      setPixelRatio() {},
      render() { renderer.render(scene, camera); },
      resize() {},
      dispose() {},
    };
  }

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
    0.34, 0.50, 1.05,
  );
  composer.addPass(bloomPass);

  const filmicPass = new ShaderPass(FILMIC_GRADE_SHADER);
  composer.addPass(filmicPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  let bypassComposer = false;
  let currentGain = 1.0;

  return {
    setExposure(gain) {
      currentGain = gain;
      if (bypassComposer) {
        renderer.toneMappingExposure = baseExposure * gain;
      } else {
        renderer.toneMappingExposure = baseExposure;
        filmicPass.uniforms.uExposure.value = gain;
      }
    },
    setQuality(quality) {
      bypassComposer = quality === 'eco';
      bloomPass.enabled = quality !== 'eco';
      bloomPass.strength = quality === 'ultra' ? 0.34 : 0.24;
      filmicPass.uniforms.uGrain.value = quality === 'ultra' ? 0.0085 : 0.004;
      renderer.toneMappingExposure = bypassComposer ? baseExposure * currentGain : baseExposure;
    },
    setPixelRatio(ratio) {
      composer.setPixelRatio(ratio);
    },
    render(elapsed) {
      if (bypassComposer) {
        renderer.render(scene, camera);
        return;
      }
      filmicPass.uniforms.uTime.value = elapsed;
      composer.render();
    },
    resize(nextW, nextH) {
      composer.setSize(nextW, nextH);
      bloomPass.resolution.set(Math.max(1, Math.floor(nextW / 2)), Math.max(1, Math.floor(nextH / 2)));
    },
    dispose() {
      bloomPass.dispose();
      filmicPass.dispose();
      outputPass.dispose();
      composer.dispose();
    },
  };
}
