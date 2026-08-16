import { STYLE } from '../style/settings.js';

/* Grading final: sube la saturación (las luces emisoras se vuelven vivas)
   y el contraste (el entorno se hunde en la penumbra). */
export const ColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    saturation: { value: STYLE.grade.saturation },
    contrast: { value: STYLE.grade.contrast },
  },
  vertexShader: `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float saturation;
    uniform float contrast;
    varying vec2 vUv;
    void main(){
      vec4 texel = texture2D(tDiffuse, vUv);
      float luma = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 sat = mix(vec3(luma), texel.rgb, saturation);
      vec3 graded = (sat - 0.5) * contrast + 0.5;
      gl_FragColor = vec4(clamp(graded, 0.0, 1.0), texel.a);
    }
  `,
};
