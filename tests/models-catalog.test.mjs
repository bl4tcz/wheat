import test from 'node:test';
import assert from 'node:assert/strict';
import { MODEL_GROUPS } from '../src/debug/models-catalog.js';
import { MACHINE_NAMES } from '../src/game/definitions.js';
import { KIND_LIST } from '../src/world/cinta-modelos.js';

/* El catálogo alimenta el visor de /dev/models: si un modelo pierde su nombre
   o su constructor, la pantalla se queda con un hueco que nadie nota hasta
   abrirla. Y si el catálogo se desincroniza de las máquinas o los productos
   reales del juego, el visor deja de ser un diagnóstico fiel. */

const modelos = () => MODEL_GROUPS.flatMap((group) => group.modelos);
const names = () => modelos().map((modelo) => modelo.nombre);

test('cada grupo y modelo del catálogo tiene nombre y constructor', () => {
  for (const group of MODEL_GROUPS) {
    assert.ok(group.nombre.length > 0, 'grupo sin nombre');
    for (const modelo of group.modelos) {
      assert.ok(modelo.nombre.length > 0, `${modelo.id} sin nombre`);
      assert.equal(typeof modelo.construir, 'function', `${modelo.id} sin constructor`);
    }
  }
});

test('el catálogo trae todas las máquinas y todos los productos del juego', () => {
  const ids = modelos().map((modelo) => modelo.id);
  for (const id of Object.keys(MACHINE_NAMES)) {
    assert.ok(ids.includes(id), `falta la máquina ${id}`);
  }
  for (const id of KIND_LIST) {
    assert.ok(ids.includes(id), `falta el producto ${id}`);
  }
});

test('los dos grupos no se mezclan: máquinas con máquinas, productos con productos', () => {
  const maquinas = MODEL_GROUPS.find((group) => group.nombre === 'Máquinas');
  const productos = MODEL_GROUPS.find((group) => group.nombre === 'Productos de cinta');
  assert.ok(maquinas && productos, 'faltan los dos grupos del catálogo');
  for (const modelo of maquinas.modelos) assert.ok(modelo.id in MACHINE_NAMES, `${modelo.id} no es máquina`);
  for (const modelo of productos.modelos) assert.ok(KIND_LIST.includes(modelo.id), `${modelo.id} no es producto`);
});

test('el catálogo trae los tres puestos del mercado, con sus nombres', () => {
  const puestos = MODEL_GROUPS.find((group) => group.nombre === 'Puestos del mercado');
  assert.ok(puestos, 'falta el grupo Puestos del mercado');
  const ids = puestos.modelos.map((modelo) => modelo.id).sort();
  assert.deepEqual(ids, ['puesto-harina', 'puesto-torta', 'puesto-trigo'],
    'los tres puestos, y sólo los tres');
  for (const modelo of puestos.modelos) {
    assert.ok(modelo.nombre.length > 0, `${modelo.id} sin nombre`);
    assert.equal(typeof modelo.construir, 'function', `${modelo.id} sin constructor`);
  }
});

test('los nombres del catálogo no se repiten', () => {
  const all = names();
  const duplicated = all.filter((nombre, i) => all.indexOf(nombre) !== i);
  assert.deepEqual(duplicated, [], `nombres repetidos: ${duplicated.join(', ')}`);
});