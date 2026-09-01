import { PIEZAS_CINTA } from './cintas.js';
import { RECETAS, CROP, CONVERGENCIA } from './produccion.js';
import { VIVOS } from './vivos.js';

/* Saca todo lo que un registro retiene (cinta u obrador) y lo devuelve como
   lista de clases: quien quita la pieza se queda con su contenido. Vive fuera
   de machines.js para que la fábrica no pase del techo de 300 líneas. */
export function vaciar(rec, cinta) {
  const dentro = [];
  if (PIEZAS_CINTA.has(rec.type)) {
    const item = cinta.take(rec.i, rec.j);
    if (item) dentro.push(item.kind);
  }
  const receta = RECETAS[rec.type];
  if (receta) {
    for (; rec.dentro > 0; rec.dentro--) dentro.push(receta.come);
    for (; rec.fuera > 0; rec.fuera--) dentro.push(receta.hace);
  }
  if (rec.type === 'granero') dentro.push(...rec.cola.splice(0));
  const conv = CONVERGENCIA[rec.type];
  if (conv) {
    for (const kind of Object.keys(rec.tiene)) { for (; rec.tiene[kind] > 0; rec.tiene[kind]--) dentro.push(kind); }
    for (; rec.fuera > 0; rec.fuera--) dentro.push(conv.hace);
  }
  if (VIVOS.has(rec.type)) {
    for (; rec.comedero > 0; rec.comedero--) dentro.push('trigo');
    for (; rec.nido > 0; rec.nido--) dentro.push(rec.type === 'gallinero' ? 'huevo' : 'leche');
  }
  if (CROP[rec.type]) {
    for (; rec.deposito > 0; rec.deposito--) dentro.push(CROP[rec.type]);
  }
  if (rec.type === 'carreta') dentro.push(...rec.colaVenta.splice(0));
  return dentro;
}
