import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CFG, MACHINE_RADIUS } from '../src/config.js';
import { machDef, MACHINE_INFO, MACHINE_NAMES, SOIL_NAMES, KING_LETTERS } from '../src/game/definitions.js';
/* stripComments y no stripNoise: aquí se buscan literales dentro de comillas. */
import { ROOT, matchAll, stripComments } from './helpers/project.mjs';

/* Añadir una máquina toca media docena de archivos y ninguno se queja si te
   dejas uno: el oro se vuelve NaN o sale un modelo vacío, sin un solo error
   en consola. Esto cruza todas las tablas. */

const read = (path) => readFileSync(join(ROOT, path), 'utf8');

test('cada máquina del taller está completa en todas las tablas', () => {
  const missing = [];
  for (const machine of machDef) {
    const type = machine.type;
    if (!(type in CFG.mach)) missing.push(`CFG.mach.${type} (config.js) — sin precio, el oro se vuelve NaN`);
    if (!(type in MACHINE_RADIUS)) missing.push(`MACHINE_RADIUS.${type} (config.js) — se podría atravesar`);
    if (!(type in MACHINE_INFO)) missing.push(`MACHINE_INFO.${type} (definitions.js) — ficha vacía al apuntarla`);
    if (!(type in MACHINE_NAMES)) missing.push(`MACHINE_NAMES.${type} (definitions.js) — avisos sin nombre`);
    for (const field of ['n', 'd', 'ico', 'place', 'hint']) {
      if (!machine[field]) missing.push(`machDef.${type}.${field} (definitions.js)`);
    }
  }
  assert.deepEqual(missing, [], `faltan entradas de máquina:\n  ${missing.join('\n  ')}`);
});

test('cada máquina tiene su modelo en makeMachineMesh', () => {
  const code = stripComments(read('src/world/machine-mesh.js'));
  const built = new Set(matchAll(code, /type\s*===\s*'([a-z]+)'/g));
  const missing = machDef.map((m) => m.type).filter((type) => !built.has(type));
  assert.deepEqual(missing, [], `máquinas sin modelo (saldría un grupo vacío):\n  ${missing.join('\n  ')}`);
});

/* El taller decide qué enseñar con la tabla de desbloqueo de game/desbloqueo.js;
   un tipo nuevo que se olvide ahí caería en la red por defecto sin que nadie lo
   advierta. Cada máquina tiene que estar nombrada (libre o con su requisito). */
test('la tabla de desbloqueo del taller nombra a todas las máquinas', () => {
  const code = stripComments(read('src/game/desbloqueo.js'));
  const named = new Set(matchAll(code, /'([a-z]+)'/g));
  const missing = machDef.map((m) => m.type).filter((type) => !named.has(type));
  assert.deepEqual(missing, [],
    `máquinas que el taller no sabe cuándo desbloquear:\n  ${missing.join('\n  ')}`);
});

/* Cada anillo de dureza necesita su nombre y su material, o el aviso de arar
   dice "undefined". */
test('los nombres de tierra cubren todos los niveles de dureza', () => {
  const code = read('src/config.js');
  const rings = (code.match(/HARD_RINGS\s*=\s*\[([^\]]*)\]/)[1].match(/,/g) || []).length + 1;
  assert.equal(SOIL_NAMES.length, rings + 1,
    `hay ${rings + 1} niveles de dureza y ${SOIL_NAMES.length} nombres en SOIL_NAMES`);
  const materials = (read('src/world/farm.js').match(/toonMaterial\(\{map:\s*soil/g) || []).length;
  assert.equal(materials, SOIL_NAMES.length, 'cada dureza necesita su material de suelo en farm.js');
});

/* La previsualización enseña el barrido manual, que es siempre 3×3: un número
   fijo menor se quedaría corto y engañaría al jugador en silencio. */
test('hay marcas de suelo para el barrido completo', () => {
  const formula = read('src/world/scenery.js').match(/MARK_COUNT\s*=\s*([^;]+);/);
  assert.ok(formula, 'no se encuentra MARK_COUNT en scenery.js');
  const count = Number.parseInt(formula[1], 10);
  assert.ok(Number.isInteger(count) && count >= 9,
    `el barrido manual cubre 3×3 cuadros; hoy hay ${count} marcas reservadas`);
});

test('el Rey tiene una carta para cada entrega', () => {
  assert.ok(KING_LETTERS.length >= 1, 'sin cartas no hay objetivo');
  assert.ok(KING_LETTERS.length <= CFG.quotas.length,
    'sobran cartas: las que pasan del número de entregas no se leen nunca');
});
