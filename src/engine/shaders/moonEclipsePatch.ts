import * as THREE from 'three';

export interface MoonEclipseUniforms {
  uEarthCenter: { value: THREE.Vector3 };
  uEarthRadius: { value: number };
}

/**
 * Analytical Earth-shadow eclipse shader extension for the Moon:
 * casts a physical umbra & penumbra shadow cone whenever the Moon passes behind Earth from Sol,
 * with realistic warm atmospheric crimson-amber refraction inside totality.
 */
export function applyMoonEclipsePatch(
  material: THREE.MeshStandardMaterial,
  earthRadius: number,
): MoonEclipseUniforms {
  const uniforms: MoonEclipseUniforms = {
    uEarthCenter: { value: new THREE.Vector3() },
    uEarthRadius: { value: earthRadius },
  };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uEarthCenter = uniforms.uEarthCenter;
    shader.uniforms.uEarthRadius = uniforms.uEarthRadius;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMoonWorldPos;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvMoonWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMoonWorldPos;
        uniform vec3 uEarthCenter;
        uniform float uEarthRadius;`,
      )
      .replace(
        '#include <dithering_fragment>',
        `
        vec3 sunToEarth = normalize(uEarthCenter);
        vec3 rel = vMoonWorldPos - uEarthCenter;
        float along = dot(rel, sunToEarth);
        if (along > 0.0) {
          float perp = length(rel - sunToEarth * along);
          float umbra = 1.0 - smoothstep(uEarthRadius * 0.86, uEarthRadius * 1.18, perp);
          float penumbra = 1.0 - smoothstep(uEarthRadius * 1.02, uEarthRadius * 1.52, perp);
          float eclipse = clamp(umbra * 0.90 + penumbra * 0.25, 0.0, 0.92);
          // Warm Rayleigh-refracted copper glow inside Earth's umbral shadow
          vec3 bloodTint = vec3(0.16, 0.045, 0.025) * umbra * 0.55;
          gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - eclipse) + bloodTint;
        }
        #include <dithering_fragment>
        `,
      );
  };
  material.customProgramCacheKey = () => 'ortium-moon-eclipse-v1';

  return uniforms;
}
