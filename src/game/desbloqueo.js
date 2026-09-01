/* Qué máquinas enseña el taller, según lo que el jugador ya tiene puesto. La
   cadena mantiene el juego legible: cada rama se abre con la máquina de la que
   saca su material, así el taller no abruma de golpe.

   La cinta y el repartidor están libres desde el inicio (historia 38): son las
   piezas de encaminamiento que el tutorial guiado necesita sueltas para montar
   la primera línea. El granero sigue esperando al molino: no hace falta para
   esa primera automatización. */

/* Las que se ven desde el primer día: la cosechadora y la carreta arrancan la
   partida, la pastelería es la meta a la vista, y cinta y repartidor mueven el
   material desde el primer paso. */
const SIEMPRE = new Set(['harvester', 'carreta', 'pasteleria', 'cinta', 'repartidor']);

/* Cada máquina de rama aparece cuando ya existe aquella de la que come. Todas
   están nombradas a propósito (bakery incluida): un tipo nuevo que se olvide
   aquí lo caza tests/definitions-contract.test.mjs. */
const REQUISITO = {
  'mill': 'harvester', 'bakery': 'mill', 'granero': 'mill', 'gallinero': 'bakery', 'establo': 'bakery',
  'huerto': 'pasteleria', 'confiteria': 'huerto', 'quesera': 'establo', 'mesa': 'pasteleria',
};

/* `count(tipo)` devuelve cuántas de ese tipo hay puestas. El `|| 'mill'` es sólo
   una red por si algún tipo se colara sin requisito: el contrato exige que no
   pase. */
export function unlocked(type, count) {
  if (SIEMPRE.has(type)) return true;
  const req = REQUISITO[type] || 'mill';
  return count(req) > 0;
}
