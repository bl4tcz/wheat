/* Textos de la guía de bienvenida (historia 38). La guía es reactiva: cada
   paso se cumple con un gesto real del jugador y la tira avanza sola. El orden
   y las condiciones de avance viven en src/ui/coach.js; aquí sólo el texto.
   Si renombras un id del HUD que la guía usa, hay una prueba que lo vigila. */

/* La bienvenida, en pausa, antes de empezar a jugar. */
export const WELCOME = {
  title: 'Bienvenido, viejo',
  text: 'Esta es tu granja. Vamos a montar tu primera línea que trabaja sola, paso a paso: sembrar, recoger, vender y dejar que una máquina y una cinta hagan el resto. Puedes saltarte la guía cuando quieras.',
};

/* Un paso por gesto, en el orden en que se aprenden. El texto dice qué hacer;
   coach.js decide cuándo está cumplido. */
export const COACH_STEPS = [
  { id: 'sembrar', text: 'Mira la tierra ya arada del centro y mantén el clic izquierdo para sembrar trigo.' },
  { id: 'recoger', text: 'Espera a que el trigo se dore y mantén el clic para recogerlo: lo llevas encima.' },
  { id: 'vender', text: 'Acércate a la carreta y haz clic para vender. Repite sembrar, recoger y vender hasta juntar oro para tu primera máquina.' },
  { id: 'cosechadora', text: 'Pulsa E, compra la Cosechadora a vapor y ponla sobre la tierra arada del centro: recogerá el trigo ella sola.' },
  { id: 'cinta', text: 'Pulsa E, compra una Cinta y ponla clic a clic desde la salida de la cosechadora hasta la carreta. Gírala con la rueda. ¡El trigo viajará solo!' },
];

/* El cierre de la guía, cuando el trigo llega solo a la carreta. */
export const COACH_DONE = {
  title: '¡Tu granja ya trabaja sola!',
  text: 'El trigo llega solo a la carreta. A partir de aquí, tú mandas.',
};
