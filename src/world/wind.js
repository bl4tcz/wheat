const SLOW_HZ = '1.05';
const FAST_HZ = '2.40';
const LATERAL = '0.45';

/* Balanceo de viento inyectado en el vertex shader: la copa se mueve según su
   altura y cada instancia (o cada objeto) se desfasa con su propia posición,
   así nada oscila al unísono. Coste en CPU: cero.
   El material de sombra no se parchea a propósito: la sombra no se mueve, que
   a esta resolución no se nota y ahorra una segunda compilación. */
export function createWind() {
  const time = { value: 0 };
  return {
    uniform: time,   // lo comparten los materiales que se parchean por su cuenta
    /* anchorLift: para plantas pequeñas, cuyo vértice apenas tiene altura
       local, el balanceo se escala con la altura a la que está la instancia. */
    apply(material, strength, anchorLift = 0) {
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uWindTime = time;
        shader.uniforms.uWindStrength = { value: strength };
        shader.uniforms.uWindAnchorLift = { value: anchorLift };
        shader.vertexShader = `uniform float uWindTime;
uniform float uWindStrength;
uniform float uWindAnchorLift;
${shader.vertexShader}`.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 windAnchor = instanceMatrix[3].xyz;
          #else
            vec3 windAnchor = modelMatrix[3].xyz;
          #endif
          float windPhase = windAnchor.x * 0.31 + windAnchor.z * 0.23;
          float windSway = sin(uWindTime * ${SLOW_HZ} + windPhase) * 0.7
                         + sin(uWindTime * ${FAST_HZ} + windPhase * 1.7) * 0.3;
          float windLift = max(transformed.y, 0.0) + max(windAnchor.y, 0.0) * uWindAnchorLift;
          transformed.x += windSway * uWindStrength * windLift;
          transformed.z += windSway * ${LATERAL} * uWindStrength * windLift;`,
        );
      };
      material.customProgramCacheKey = () => `wind${strength}-${anchorLift}`;
      return material;
    },
    update(seconds) { time.value = seconds; },
  };
}
