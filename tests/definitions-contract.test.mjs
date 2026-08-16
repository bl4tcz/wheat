import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CFG, MACHINE_RADIUS } from '../src/config.js';
import { machDef, upDef, MACHINE_INFO, MACHINE_NAMES, SOIL_NAMES, KING_LETTERS } from '../src/game/definitions.js';
/* stripComments y no stripNoise: aquí se buscan literales dentro de comillas. */
import { ROOT, matchAll, stripComments } from './helpers/project.mjs';

/* Añadir una máquina o una mejora toca media docena de archivos y ninguno se
   queja si te dejas uno: el oro se vuelve NaN o sale un modelo vacío, sin un
   solo error en consola. Esto cruza todas las tablas. */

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

/* El taller decide qué enseñar con una cadena de desbloqueo escrita a mano;
   un tipo nuevo cae en el último caso sin que nadie lo advierta. */
test('la cadena de desbloqueo del taller nombra a todas las máquinas', () => {
  const code = stripComments(read('src/ui/panels.js'));
  const named = new Set(matchAll(code, /type\s*===\s*'([a-z]+)'/g));
  const missing = machDef.map((m) => m.type).filter((type) => !named.has(type)).slice(0, -1);
  assert.deepEqual(missing, [],
    `máquinas que el taller no sabe cuándo desbloquear:\n  ${missing.join('\n  ')}`);
});

/* upDef y el objeto de niveles de game.js son la misma lista escrita dos
   veces: una clave suelta convierte todas las tarifas en NaN. */
test('cada mejora tiene su nivel inicial en game.js', () => {
  const code = stripComments(read('src/game.js'));
  const declared = code.match(/\bup\s*=\s*\{([^}]*)\}/);
  assert.ok(declared, 'no se encuentra el objeto de niveles de mejora en game.js');
  const levels = new Set(matchAll(declared[1], /([A-Za-z0-9_]+)\s*:/g));
  const missing = Object.keys(upDef).filter((key) => !levels.has(key));
  const extra = [...levels].filter((key) => !(key in upDef));
  assert.deepEqual(missing, [], `mejoras sin nivel inicial (dan NaN al subirlas):\n  ${missing.join('\n  ')}`);
  assert.deepEqual(extra, [], `niveles de mejoras que ya no existen:\n  ${extra.join('\n  ')}`);
});

test('cada mejora se puede enseñar en la elección', () => {
  const missing = [];
  for (const [key, def] of Object.entries(upDef)) {
    for (const field of ['n', 'd', 'ico']) if (!def[field]) missing.push(`upDef.${key}.${field}`);
    if (def.max !== undefined && def.max < 1) missing.push(`upDef.${key}.max debe ser al menos 1`);
  }
  assert.deepEqual(missing, [], `mejoras incompletas:\n  ${missing.join('\n  ')}`);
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

/* La previsualización sólo puede enseñar tantos cuadros como quads reserve;
   si se queda corta, trunca en silencio y engaña al jugador. */
test('hay marcas de suelo para el barrido más grande', () => {
  const formula = read('src/world/scenery.js').match(/MARK_COUNT\s*=\s*([^;]+);/);
  assert.ok(formula, 'no se encuentra MARK_COUNT en scenery.js');
  assert.match(formula[1], /upDef\.sweep\.max/,
    `las marcas deben salir del alcance máximo del barrido (hoy ${(2 * (1 + upDef.sweep.max) + 1) ** 2} cuadros), `
    + 'no de un número fijo que se queda corto al subir la mejora');
});

test('el Rey tiene una carta para cada entrega', () => {
  assert.ok(KING_LETTERS.length >= 1, 'sin cartas no hay objetivo');
  assert.ok(KING_LETTERS.length <= CFG.quotas.length,
    'sobran cartas: las que pasan del número de entregas no se leen nunca');
});
