// shader made by kbjwes77, absolute goat
// adapted to match my needs mainly alpha and porting
import * as THREE from "three";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

const ShadertoyOrderedDither = {
  uniforms: {
    tDiffuse: { value: null },
    iResolution: { value: new THREE.Vector3(800, 600, 1) },
    granularity: { value: 3.0 },
    colorLevels: { value: 4.0 },
    gamma: { value: 0.85 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec3 iResolution;
    uniform float granularity;
    uniform float colorLevels;
    uniform float gamma;
    varying vec2 vUv;

    const float bayer4x4[16] = float[16](
      0.0 / 16.0,  8.0 / 16.0,  2.0 / 16.0, 10.0 / 16.0,
     12.0 / 16.0,  4.0 / 16.0, 14.0 / 16.0,  6.0 / 16.0,
      3.0 / 16.0, 11.0 / 16.0,  1.0 / 16.0,  9.0 / 16.0,
     15.0 / 16.0,  7.0 / 16.0, 13.0 / 16.0,  5.0 / 16.0
    );

    void main() {
      vec2 fragCoord = gl_FragCoord.xy;
      vec2 pixelCoords = floor(fragCoord / granularity);
      vec2 uv = (pixelCoords * granularity + 0.5 * granularity) / iResolution.xy;

      vec4 texel = texture2D(tDiffuse, uv);
      vec3 tex = pow(max(texel.rgb, vec3(0.0)), vec3(1.0 / gamma));

      int dx = int(mod(pixelCoords.x, 4.0));
      int dy = int(mod(pixelCoords.y, 4.0));
      float threshold = bayer4x4[dy * 4 + dx] - 0.5;

      vec3 dithered = tex + (threshold / colorLevels);
      vec3 quantized = floor(dithered * colorLevels + 0.5) / colorLevels;

      gl_FragColor = vec4(clamp(quantized, 0.0, 1.0), texel.a);
    }
  `,
};

export function bayerdither(
  width,
  height,
  pixelRatio = 1,
  granularity = 1.5,
  colorLevels = 4.0,
) {
  const pass = new ShaderPass(ShadertoyOrderedDither);
  pass.uniforms.iResolution.value.set(
    width * pixelRatio,
    height * pixelRatio,
    1,
  );
  pass.uniforms.granularity.value = granularity;
  pass.uniforms.colorLevels.value = colorLevels;
  return pass;
}
