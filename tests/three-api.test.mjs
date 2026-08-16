import test from 'node:test';
import assert from 'node:assert/strict';
import { readJson, sourceFiles, stripNoise } from './helpers/project.mjs';

/* El juego está escrito contra three r128 y la versión está clavada. Casi todo
   lo que un modelo de lenguaje "sabe" de three es de r15x en adelante, y esa
   API no falla aquí: se ignora en silencio. El color se va a negro, la textura
   se ve lavada, y no hay ningún error en consola que lo explique.
   Cada entrada dice qué escribir en su lugar. */
const FORBIDDEN = [
  [/\boutputColorSpace\b/, 'r152+. En r128 es renderer.outputEncoding = THREE.sRGBEncoding'],
  [/\bSRGBColorSpace\b/, 'r152+. En r128 es THREE.sRGBEncoding'],
  [/\bLinearSRGBColorSpace\b/, 'r152+. En r128 es THREE.LinearEncoding'],
  [/\.colorSpace\b/, 'r152+. En r128 la propiedad de la textura es .encoding'],
  [/\bColorManagement\b/, 'r150+. No existe en r128'],
  [/\buseLegacyLights\b/, 'r155+. No existe en r128'],
  [/\bWebGPURenderer\b/, 'no existe en r128'],
  [/\bBatchedMesh\b/, 'r166+. Usa InstancedMesh'],
  [/\bmergeGeometries\b/, 'r151+. En r128 es BufferGeometryUtils.mergeBufferGeometries'],
  [/\bgetSize\(\s*\)/, 'desde r118 getSize/getWorldPosition y compañía necesitan un vector destino'],
];

const files = sourceFiles();

test('three sigue clavado en la versión con la que está escrito el juego', () => {
  const pkg = readJson('package.json');
  assert.equal(
    pkg.dependencies.three,
    '0.128.0',
    'three va sin ^ ni ~ a propósito: la API de r128 no es compatible con las nuevas',
  );
});

test('no se usa API de three posterior a r128', () => {
  const hits = [];
  for (const file of files) {
    const code = stripNoise(file.code);
    for (const [pattern, why] of FORBIDDEN) {
      const found = code.match(pattern);
      if (found) hits.push(`${file.path}: ${found[0]} — ${why}`);
    }
  }
  assert.deepEqual(hits, [], `API que no existe en r128:\n  ${hits.join('\n  ')}`);
});

test('los ejemplos de three se importan por la ruta de r128', () => {
  const wrong = [];
  for (const file of files) {
    for (const [, path] of file.code.matchAll(/from\s*['"](three\/[^'"]+)['"]/g)) {
      if (!path.startsWith('three/examples/jsm/')) wrong.push(`${file.path} → ${path}`);
    }
  }
  assert.deepEqual(wrong, [], `rutas de three que no son de r128:\n  ${wrong.join('\n  ')}`);
});
