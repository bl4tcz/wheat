import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { ROOT, readHtml, reachableFrom, rel, sourceFiles } from './helpers/project.mjs';

const files = sourceFiles();
const lines = (code) => code.split('\n').length;

/* Techo por archivo. game.js viene de antes de esta regla: no se le exige que
   encoja, pero sí que no crezca. Lo que haya que añadir va en un módulo nuevo
   de src/<área>/, que es lo que hace el resto del código. */
const MAX_LINES = 260;
const LEGACY = { 'src/game.js': 729 };

test('ningún módulo pasa del techo de líneas', () => {
  const tooLong = files
    .filter((file) => lines(file.code) > (LEGACY[file.path] ?? MAX_LINES))
    .map((file) => `${file.path}: ${lines(file.code)} líneas (techo ${LEGACY[file.path] ?? MAX_LINES})`);
  assert.deepEqual(tooLong, [], `módulos demasiado largos, extrae parte a src/<área>/:\n  ${tooLong.join('\n  ')}`);
});

test('los nombres de archivo van en minúsculas con guiones', () => {
  const wrong = files
    .map((file) => file.path.split('/').pop())
    .filter((name) => !/^[a-z0-9]+(-[a-z0-9]+)*\.js$/.test(name));
  assert.deepEqual(wrong, [], `nombres fuera de convención:\n  ${wrong.join('\n  ')}`);
});

/* Un módulo que nadie importa es código que el siguiente agente leerá, copiará
   y mantendrá para nada. O se usa o se borra. */
test('todos los módulos son alcanzables desde src/main.js', () => {
  const reachable = reachableFrom(join(ROOT, 'src', 'main.js'));
  const reachablePaths = new Set([...reachable].map(rel));
  const orphans = files.map((file) => file.path).filter((path) => !reachablePaths.has(path));
  assert.deepEqual(orphans, [], `módulos que nadie importa (bórralos o úsalos):\n  ${orphans.join('\n  ')}`);
});

test('index.html carga el punto de entrada como módulo', () => {
  assert.match(readHtml(), /<script\s+type="module"\s+src="\/src\/main\.js"><\/script>/,
    'el juego entra por src/main.js con type="module"');
});

test('no quedan restos de depuración en el código', () => {
  const offenders = files
    .filter((file) => /\bdebugger\b|\bconsole\.log\(|\balert\(/.test(file.code))
    .map((file) => file.path);
  assert.deepEqual(offenders, [], `restos de depuración:\n  ${offenders.join('\n  ')}`);
});

/* El proyecto usa módulos ES nativos sin transpilar: un require() lo rompe. */
test('todo el código son módulos ES', () => {
  const offenders = files
    .filter((file) => /\brequire\(|\bmodule\.exports\b/.test(file.code))
    .map((file) => file.path);
  assert.deepEqual(offenders, [], `CommonJS en un proyecto de módulos ES:\n  ${offenders.join('\n  ')}`);
});
