import test from 'node:test';
import assert from 'node:assert/strict';
import { STYLE } from '../src/style/settings.js';
import { PALETTE } from '../src/style/palette.js';
import { matchAll, sourceFiles, stripNoise } from './helpers/project.mjs';

/* STYLE y PALETTE son la única fuente de números y colores. Un módulo que lee
   STYLE.algo.que.no.existe no falla: recibe undefined y el efecto desaparece
   sin decir nada. Esto lo caza antes de abrir el navegador. */
const files = sourceFiles().filter((file) => !file.path.startsWith('src/style/'));

test('cada STYLE.grupo.clave usado existe en settings.js', () => {
  const missing = [];
  for (const file of files) {
    const code = stripNoise(file.code);
    for (const [, group, key] of code.matchAll(/\bSTYLE\.([A-Za-z0-9_]+)(?:\.([A-Za-z0-9_]+))?/g)) {
      if (!(group in STYLE)) { missing.push(`${file.path} → STYLE.${group}`); continue; }
      if (key && !(key in STYLE[group])) missing.push(`${file.path} → STYLE.${group}.${key}`);
    }
  }
  assert.deepEqual([...new Set(missing)], [], `ajustes inexistentes:\n  ${[...new Set(missing)].join('\n  ')}`);
});

test('cada PALETTE.color usado existe en palette.js', () => {
  const missing = [];
  for (const file of files) {
    for (const key of matchAll(stripNoise(file.code), /\bPALETTE\.([A-Za-z0-9_]+)/g)) {
      if (!(key in PALETTE)) missing.push(`${file.path} → PALETTE.${key}`);
    }
  }
  assert.deepEqual([...new Set(missing)], [], `colores inexistentes:\n  ${[...new Set(missing)].join('\n  ')}`);
});

test('los colores de la paleta son enteros de 24 bits', () => {
  for (const [key, value] of Object.entries(PALETTE)) {
    const list = Array.isArray(value) ? value : [value];
    for (const color of list) {
      assert.equal(typeof color, 'number', `PALETTE.${key} debe ser 0xRRGGBB`);
      assert.ok(color >= 0 && color <= 0xffffff, `PALETTE.${key} fuera de rango`);
    }
  }
});

/* Un ajuste que no lee nadie es peor que no tenerlo: alguien lo tocará
   esperando ver un cambio y no pasará nada. */
test('no hay ajustes de STYLE que no lea nadie', () => {
  const code = files.map((file) => stripNoise(file.code)).join('\n');
  const unused = Object.keys(STYLE).filter((group) => !code.includes(`STYLE.${group}`));
  assert.deepEqual(unused, [], `grupos de STYLE que nadie usa (bórralos o conéctalos): ${unused.join(', ')}`);
});

/* Los números duros repartidos por el código son justo lo que STYLE existe para
   evitar; si aparecen, el siguiente que ajuste el estilo no los encontrará. */
test('nadie define su propio ajuste visual fuera de STYLE', () => {
  const offenders = [];
  for (const file of files) {
    const code = stripNoise(file.code);
    if (/\bnew THREE\.PerspectiveCamera\(\s*\d/.test(code)) offenders.push(`${file.path}: fov literal`);
    if (/shadow\.mapSize\.\w+\s*=\s*\d/.test(code)) offenders.push(`${file.path}: tamaño de sombra literal`);
  }
  assert.deepEqual(offenders, [], `ajustes que deberían salir de STYLE:\n  ${offenders.join('\n  ')}`);
});
