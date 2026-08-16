import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';

const CUTOUT = 0.5;

/* Billboard en el vertex shader: el plano gira sobre el eje Y para mirar a la
   cámara, igual que los animales, pero sin coste de CPU aunque haya cientos.
   Se hace aquí y no reorientando mallas porque son InstancedMesh: reescribir
   sus matrices cada cuadro subiría el buffer entero a la GPU.
   Incluye el balanceo de viento, que debe aplicarse antes de orientar. */
export function billboardMaterial(map, wind, strength) {
  const material = toonMaterial({ map, alphaTest: CUTOUT, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = wind.uniform;
    shader.uniforms.uWindStrength = { value: strength };
    shader.vertexShader = `uniform float uWindTime;
uniform float uWindStrength;
${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 bbOrigin = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float bbSx = length(instanceMatrix[0].xyz);
          float bbSy = length(instanceMatrix[1].xyz);
        #else
          vec3 bbOrigin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float bbSx = 1.0;
          float bbSy = 1.0;
        #endif
        float windPhase = bbOrigin.x * 0.31 + bbOrigin.z * 0.23;
        float windSway = sin(uWindTime * 1.05 + windPhase) * 0.7
                       + sin(uWindTime * 2.40 + windPhase * 1.7) * 0.3;
        transformed.x += windSway * uWindStrength * max(transformed.y, 0.0);`)
      .replace('#include <project_vertex>', `
        vec3 bbToCam = cameraPosition - bbOrigin;
        bbToCam.y = 0.0;
        vec3 bbRight = normalize(vec3(bbToCam.z, 0.0, -bbToCam.x));
        vec3 bbWorld = bbOrigin + bbRight * (transformed.x * bbSx) + vec3(0.0, 1.0, 0.0) * (transformed.y * bbSy);
        vec4 mvPosition = viewMatrix * vec4(bbWorld, 1.0);
        gl_Position = projectionMatrix * mvPosition;`);
  };
  material.customProgramCacheKey = () => `billboard${strength}`;
  return material;
}
