/* Recorrido de bienvenida: enmarca cada parte del HUD y explica para qué es.
   Sólo la primera vez, y con el juego en pausa. El campo target es el id del
   elemento en index.html; si lo renombras, renómbralo también aquí (hay una
   prueba que lo vigila). */
export const TUTORIAL=[
  {target:'chCoins',title:"Tu oro",
   text:"Aquí ves cuánto oro tienes. Con oro compras máquinas y preparas tierra nueva. Lo que produces se vende solo: no tienes que llevarlo a ningún lado."},
  {target:'crosshair',title:"Trabajar la tierra",
   text:"Mira un cuadro de tierra y mantén el clic izquierdo. Según cómo esté, lo aras, siembras trigo o recoges el que ya está dorado. El dibujito del centro te dice qué va a pasar."},
  {target:'boss',title:"Las entregas al Rey",
   text:"Cada tanto el Rey te pide trigo. Aquí arriba ves cuánto llevas entregado y cuánto tiempo te queda. Si cumples te paga y te deja escoger una mejora; si no, se enoja."},
  {target:'agewrap',title:"Tu vida y tu herencia",
   text:"La barra son los años que te quedan: cuando se vacía, se acaba la partida. Debajo dice qué les vas a dejar a tus hijos, y mejora sola según juntas oro."},
  {target:'catBtn',title:"El taller",
   text:"Pulsa Tab para abrir el taller. Ahí compras máquinas que trabajan solas mientras tú descansas. Cada una te explica qué hace y dónde se pone."},
];
