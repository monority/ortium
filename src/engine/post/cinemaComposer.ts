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

interface ComposerRig {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass;
  filmicPass: ShaderPass;
  outputPass: OutputPass;
}

export function createCinemaPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  isSoftwareGl: boolean,
  width: number,
  height: number,
  initialQuality: GraphicsQuality = 'ultra',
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

  let curW = width;
  let curH = height;
  let curRatio = renderer.getPixelRatio();
  let curQuality: GraphicsQuality = initialQuality;
  let currentGain = 1.0;
  let rig: ComposerRig | null = null;

  const ensureComposer = (): ComposerRig => {
    if (!rig) {
      const composer = new EffectComposer(renderer);
      composer.setPixelRatio(curRatio);
      composer.setSize(curW, curH);
      composer.addPass(new RenderPass(scene, camera));

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(curW / 2)), Math.max(1, Math.floor(curH / 2))),
        0.34, 0.50, 1.05,
      );
      composer.addPass(bloomPass);

      const filmicPass = new ShaderPass(FILMIC_GRADE_SHADER);
      composer.addPass(filmicPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);
      rig = { composer, bloomPass, filmicPass, outputPass };
    }
    return rig;
  };

  const syncComposerSettings = (quality: GraphicsQuality) => {
    if (quality === 'eco') {
      renderer.toneMappingExposure = baseExposure * currentGain;
      return;
    }
    const active = ensureComposer();
    active.bloomPass.enabled = true;
    active.bloomPass.strength = quality === 'ultra' ? 0.34 : 0.24;
    active.filmicPass.uniforms.uGrain.value = quality === 'ultra' ? 0.0085 : 0.004;
    active.filmicPass.uniforms.uExposure.value = currentGain;
    renderer.toneMappingExposure = baseExposure;
  };

  syncComposerSettings(curQuality);

  return {
    setExposure(gain) {
      currentGain = gain;
      if (curQuality === 'eco' || !rig) {
        renderer.toneMappingExposure = baseExposure * gain;
      } else {
        renderer.toneMappingExposure = baseExposure;
        rig.filmicPass.uniforms.uExposure.value = gain;
      }
    },
    setQuality(quality) {
      curQuality = quality;
      syncComposerSettings(quality);
    },
    setPixelRatio(ratio) {
      curRatio = ratio;
      rig?.composer.setPixelRatio(ratio);
    },
    render(elapsed) {
      if (curQuality === 'eco' || !rig) {
        renderer.render(scene, camera);
        return;
      }
      rig.filmicPass.uniforms.uTime.value = elapsed;
      rig.composer.render();
    },
    resize(nextW, nextH) {
      curW = nextW;
      curH = nextH;
      if (!rig) return;
      rig.composer.setSize(nextW, nextH);
      rig.bloomPass.resolution.set(Math.max(1, Math.floor(nextW / 2)), Math.max(1, Math.floor(nextH / 2)));
    },
    dispose() {
      if (!rig) return;
      rig.bloomPass.dispose();
      rig.filmicPass.dispose();
      rig.outputPass.dispose();
      rig.composer.dispose();
      rig = null;
    },
  };
}
