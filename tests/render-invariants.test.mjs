import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STYLE } from '../src/style/settings.js';
import { ROOT, readHtml, sourceFiles, stripNoise } from './helpers/project.mjs';

const read = (path) => readFileSync(join(ROOT, path), 'utf8');

/* --- posprocesado ------------------------------------------------------ */

test('la corrección gamma es el último pase del composer', () => {
  const code = read('src/render/post-stack.js');
  const order = [...code.matchAll(/addPass\(\s*(?:new\s+)?(\w+)/g)].map((m) => m[1]);
  assert.ok(order.length >= 3, 'faltan pases en el composer');
  const gammaLine = code.indexOf('GammaCorrectionShader');
  const gradeLine = code.indexOf('ColorGradeShader');
  assert.ok(gammaLine > 0, 'falta el pase de gamma: el composer trabaja en lineal y sin él todo sale lavado');
  assert.ok(code.indexOf('addPass(gamma)') > code.indexOf('ColorGradeShader'), 'el gamma debe ir después del grading');
  assert.ok(gradeLine > 0, 'falta el grading');
  assert.match(code, /gamma\.renderToScreen\s*=\s*true/, 'el último pase debe escribir a pantalla');
});

test('el renderer mantiene el aspecto retro', () => {
  const code = read('src/render/pixel-renderer.js');
  assert.match(code, /antialias:\s*false/, 'el antialias rompe el pixelado');
  assert.match(code, /setPixelRatio\(1\)/, 'con devicePixelRatio > 1 se pierde la baja resolución');
  assert.match(code, /NoToneMapping/, 'el tone mapping filmico apaga el contraste nocturno');
  assert.match(code, /BasicShadowMap/, 'las sombras son duras a propósito');
  assert.match(code, /setSize\([^)]*false\)/, 'el tercer argumento false deja que el CSS escale el canvas');
});

test('el canvas se escala por vecino más cercano', () => {
  assert.match(readHtml(), /image-rendering\s*:\s*pixelated/, 'sin esto el upscale sale borroso');
});

/* --- presupuesto de luces --------------------------------------------- */

/* three compila un bucle por luz puntual dentro del shader: pasadas cierta
   cantidad, cada material se recompila y los FPS se desploman. */
test('el número de luces puntuales cabe en el presupuesto', () => {
  const HEARTH = 1;
  const total = STYLE.torch.count + STYLE.limits.machineLights + HEARTH;
  assert.ok(total <= 14, `${total} luces puntuales: pasa de 14 y el renderer se atasca. Usa emisivo + bloom`);
});

test('los ajustes de render se quedan dentro del rango del estilo', () => {
  assert.ok(STYLE.render.height >= 180 && STYLE.render.height <= 480,
    'la resolución interna define el tamaño del píxel: fuera de 180-480 deja de leerse como retro');
  assert.ok(STYLE.render.fov >= 90 && STYLE.render.fov <= 105, 'el FOV de boomer shooter va de 90 a 105');
  assert.ok(STYLE.shading.toonSteps >= 2 && STYLE.shading.toonSteps <= 4, 'más escalones y el sombreado deja de ser plano');
  assert.ok(Number.isInteger(Math.log2(STYLE.render.shadowMapSize)), 'el mapa de sombra debe ser potencia de dos');
  assert.ok(STYLE.render.shadowMapSize <= 2048, 'un mapa grande suaviza el borde y encarece el cuadro');
});

/* --- texturas ---------------------------------------------------------- */

test('las texturas que se repiten llevan mipmaps y filtro Nearest', () => {
  const code = read('src/art/tiling.js');
  assert.match(code, /magFilter\s*=\s*THREE\.NearestFilter/, 'el téxel de cerca tiene que verse cuadrado');
  assert.match(code, /minFilter\s*=\s*THREE\.NearestMipmapNearestFilter/, 'sin mipmaps el suelo centellea en damero');
  assert.match(code, /generateMipmaps\s*=\s*true/, 'sin mipmaps el suelo centellea en damero');
});

test('ningún material de escena usa filtrado lineal', () => {
  const offenders = sourceFiles()
    .filter((file) => /LinearFilter|LinearMipmap/.test(stripNoise(file.code)))
    .map((file) => file.path);
  assert.deepEqual(offenders, [], `filtrado suavizado (rompe el pixel art):\n  ${offenders.join('\n  ')}`);
});

/* --- sombras ----------------------------------------------------------- */

/* Sólo la luna proyecta: cada luz que proyecta añade una pasada de sombra. */
test('sólo la luz de la luna proyecta sombras', () => {
  const casters = [];
  for (const file of sourceFiles()) {
    const code = stripNoise(file.code);
    for (const [, target] of code.matchAll(/(\w+)\.castShadow\s*=\s*true/g)) {
      if (/light|moon|sun/i.test(target)) casters.push(`${file.path}: ${target}`);
    }
  }
  assert.ok(casters.length <= 1, `más de una luz proyectando sombra:\n  ${casters.join('\n  ')}`);
});
