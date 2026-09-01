import test from 'node:test';
import assert from 'node:assert/strict';
import { createBeltEngine, dirFromRot } from '../src/game/cintas.js';
import { giroDe, acomodarCintas, ROT_DE_DIR } from '../src/game/acomodar.js';

/* Historia 14: la cinta muerta se acomoda sola hacia la boca de al lado.
   La regla es pura: gira sólo la cinta simple sin unión al frente, y nunca
   rompe una unión que ya existe. */

const atDe = (recs) => (i, j) => recs.find((r) => r.i === i && r.j === j) || null;

test('la cinta muerta gira hacia la boca de entrada del costado', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');   // muere: nada al frente
  const recs = [{ type: 'mill', i: 6, j: 5, in: [-1, 0] }];   // su boca es (5,5)
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), 'este');
  const giradas = acomodarCintas(atDe(recs), eng, 5, 5);
  assert.equal(eng.beltAt(5, 5).dir, 'este', 'el giro es de verdad, en el motor');
  assert.deepEqual(giradas, [{ i: 5, j: 5 }], 'devuelve quién giró, para refrescar su zona');
});

test('con continuación al frente no gira: la unión manda', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  eng.addBelt(5, 4, 'norte');   // la línea sigue
  const recs = [{ type: 'mill', i: 6, j: 5, in: [-1, 0] }];
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), null);
});

test('la que ya alimenta una boca de frente se queda como está', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'este');    // apunta al molino
  const recs = [{ type: 'mill', i: 6, j: 5, in: [-1, 0] },
    { type: 'carreta', i: 5, j: 6 }];   // otra boca al costado que no debe tentarla
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), null);
});

test('apuntando a la pared de una máquina, gira hacia la boca del costado', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  const recs = [
    { type: 'granero', i: 5, j: 4, in: [1, 0] },   // pared: su boca es (6,4)
    { type: 'mill', i: 6, j: 5, in: [-1, 0] },     // boca en (5,5)
  ];
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), 'este');
});

test('la carreta come por los cuatro lados y también atrae el giro', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  assert.equal(giroDe(atDe([{ type: 'carreta', i: 4, j: 5 }]), eng.beltAt, 5, 5), 'oeste');
});

test('la salida de una máquina no es boca: no atrae el giro', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  // el molino mira al oeste: come por (7,5) y saca por (5,5) — la cinta está en su salida
  const recs = [{ type: 'mill', i: 6, j: 5, in: [1, 0], out: [-1, 0] }];
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), null);
});

test('las entradas de la pastelería cuentan como bocas', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  const recs = [{ type: 'pasteleria', i: 6, j: 5, entradas: { pan: [0, 1], leche: [-1, 0], huevo: [0, -1] } }];
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), 'este', 'la boca de la leche está sobre la cinta');
});

test('el repartidor no gira nunca: sólo se acomodan las cintas simples', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte', 'repartidor');
  const recs = [{ type: 'carreta', i: 4, j: 5 }];
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), null);
});

test('con dos bocas vecinas gana siempre la misma: el orden es fijo', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  const recs = [
    { type: 'mill', i: 6, j: 5, in: [-1, 0] },   // al este
    { type: 'mill', i: 4, j: 5, in: [1, 0] },    // al oeste
  ];
  assert.equal(giroDe(atDe(recs), eng.beltAt, 5, 5), 'este', 'el orden este-oeste-sur-norte decide');
});

test('la malla gira a la misma dirección que el motor: ida y vuelta exacta', () => {
  for (const [dir, rot] of Object.entries(ROT_DE_DIR)) {
    assert.equal(dirFromRot(rot), dir, `girar la malla a ${rot} tiene que dejarla mirando al ${dir}`);
  }
});

test('tras el giro, la vecina que la alimenta la ve como codo', async () => {
  const { conexionesDe } = await import('../src/game/cintas.js');
  const eng = createBeltEngine(19);
  eng.addBelt(5, 4, 'sur');     // baja hacia (5,5)
  eng.addBelt(5, 5, 'sur');     // muere junto al molino
  const recs = [{ type: 'mill', i: 6, j: 5, in: [-1, 0] }];
  acomodarCintas(atDe(recs), eng, 6, 5);   // como al colocar el molino
  assert.equal(eng.beltAt(5, 5).dir, 'este');
  const c = conexionesDe(eng.beltAt, 5, 5);
  assert.equal(c.curva, true, 'recibe por su costado y dobla hacia la boca');
});
