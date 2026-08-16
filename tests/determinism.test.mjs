import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/world/rng.js';
import { sourceFiles, stripNoise } from './helpers/project.mjs';

/* El mundo se genera con semilla: la misma granja en cada partida. Si un módulo
   de mundo o de dibujo usa Math.random, los árboles, las piedras y las texturas
   cambian de sitio en cada recarga y ningún bug visual se puede reproducir.
   El cielo y los VFX sí pueden usar azar: son ambiente, no colocación. */
const DETERMINISTIC = ['src/world/', 'src/art/'];
const isDeterministic = (path) => DETERMINISTIC.some((dir) => path.startsWith(dir));

test('los módulos de mundo y de dibujo no usan Math.random', () => {
  const offenders = sourceFiles()
    .filter((file) => isDeterministic(file.path))
    .filter((file) => /Math\.random/.test(stripNoise(file.code)))
    .map((file) => `${file.path} — usa makeRng(semilla) de src/world/rng.js`);
  assert.deepEqual(offenders, [], `azar sin semilla en la generación del mundo:\n  ${offenders.join('\n  ')}`);
});

test('los módulos de mundo y de dibujo no dependen del reloj', () => {
  const offenders = sourceFiles()
    .filter((file) => isDeterministic(file.path))
    .filter((file) => /Date\.now\(|new Date\(|performance\.now\(/.test(stripNoise(file.code)))
    .map((file) => file.path);
  assert.deepEqual(offenders, [], `la generación depende de la hora:\n  ${offenders.join('\n  ')}`);
});

test('makeRng da siempre la misma secuencia para la misma semilla', () => {
  const first = Array.from({ length: 8 }, makeRng(1234));
  const second = Array.from({ length: 8 }, makeRng(1234));
  const other = Array.from({ length: 8 }, makeRng(1235));
  assert.deepEqual(first, second, 'la misma semilla debe dar el mismo mundo');
  assert.notDeepEqual(first, other, 'semillas distintas deben dar mundos distintos');
  for (const value of first) assert.ok(value >= 0 && value < 1, 'makeRng devuelve [0,1)');
});
