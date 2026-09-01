/* =====================================================================
   Textos y definiciones del juego, todos juntos.

   En la interfaz no se usan palabras raras: el jugador no tiene por qué saber
   qué es una "siega" ni una "trilladora". Se dice recoger, sembrar, arar y
   cosechadora. Si escribes aquí, escribe como se habla.
   ===================================================================== */

/* Cada máquina explica qué hace y dónde va: quien entra sin saber nada tiene
   que poder decidir sólo con leer la ficha. */
export const machDef=[
  {type:'harvester',n:"Cosechadora a vapor",ico:"wheat",
   d:"recoge el trigo maduro y vuelve a sembrar ella sola; lo que junta lo guarda dentro hasta que una cinta lo saque por su salida",
   place:"sobre un terreno arado · trabaja ese y los 8 de alrededor",
   hint:"Mira un terreno arado y haz clic para ponerla"},
  {type:'cinta',n:"Cinta",ico:"arrow-right",
   d:"mueve lo que le eches hacia donde apunta su flecha; junta varias y el trigo viaja solo",
   place:"clic tras clic vas trazando la línea — se orienta sola siguiendo tu mira · la rueda la gira a mano",
   hint:"Haz clic para poner la primera y sigue clicando: el trazo te sigue. Clic derecho para soltarla"},
  {type:'repartidor',n:"Repartidor",ico:"arrow-right",
   d:"lo que le llega por detrás lo va sacando por sus dos lados y por delante, uno a uno",
   place:"en mitad de una línea · reparte entre tres caminos",
   hint:"Gíralo con la rueda: entra por detrás, sale por los lados y por delante"},
  {type:'gallinero',n:"Gallinero",ico:"egg",
   d:"gallinas que comen trigo y ponen huevos, a su ritmo tranquilo; para más huevos, más gallineros",
   place:"en un cuadro libre · el trigo entra a mano o por cinta por cualquiera de sus tres lados; otra cinta se lleva los huevos",
   hint:"Gíralo con la rueda y ponlo en un cuadro libre"},
  {type:'establo',n:"Establo",ico:"milk",
   d:"una vaca que come trigo y da leche, sin prisa; para más leche, más establos",
   place:"en un cuadro libre · como el gallinero: trigo por cualquiera de sus tres lados, leche por su salida",
   hint:"Gíralo con la rueda y ponlo en un cuadro libre"},
  {type:'granero',n:"Granero",ico:"square",
   d:"guarda lo que le llega por su entrada y lo va sacando por su salida; un parón corto ya no para toda la línea",
   place:"en mitad de una línea · gíralo con la rueda como las máquinas",
   hint:"Gíralo con la rueda y ponlo donde la línea se atasque"},
  {type:'carreta',n:"Carreta de venta",ico:"shopping-cart",
   d:"lo que le llega por cinta lo cargan los duendes y lo llevan al puesto del mercado de su producto; lo que entregues en mano se vende al momento; empiezas con una",
   place:"donde quieras de la granja · acércale cintas y los duendes llevarán lo que llegue a la aldea",
   hint:"Mira un cuadro libre y haz clic para ponerla"},
  {type:'mill',n:"Molino",ico:"cog",
   d:"saca el trigo de la cinta de su entrada y empuja harina, que vale el triple, por la de su salida; una cosechadora da para 3 molinos",
   place:"en mitad de una línea · gíralo con la rueda para elegir por dónde entra y por dónde sale",
   hint:"Gíralo con la rueda y córtale el paso a una cinta de trigo"},
  {type:'bakery',n:"Panadería",ico:"croissant",
   d:"saca harina de la cinta de su entrada y empuja pan, que es lo que más oro deja; un molino da para 2 panaderías",
   place:"en mitad de una línea de harina · gírala con la rueda como el molino",
   hint:"Gírala con la rueda y ponla donde le llegue harina"},
  {type:'pasteleria',n:"Pastelería",ico:"cake",
   d:"junta pan, leche y huevo — por cualquiera de sus tres bocas — y hornea tartas, lo más valioso de la granja",
   place:"donde converjan tres líneas · da igual qué boca: pan, leche y huevo entran por cualquiera, y la tarta sale por delante",
   hint:"Gírala con la rueda y hazle llegar pan, leche y huevo"},
  {type:'huerto',n:"Huerto a vapor",ico:"sprout",
   d:"como la cosechadora, pero de fruta: recoge la fruta madura y vuelve a plantar ella sola; lo que junta lo guarda dentro hasta que una cinta lo saque",
   place:"sobre un terreno arado · trabaja ese y los 8 de alrededor",
   hint:"Mira un terreno arado y haz clic para ponerlo"},
  {type:'confiteria',n:"Confitería",ico:"droplet",
   d:"saca fruta de la cinta de su entrada y empuja mermelada, que vale mucho más, por la de su salida",
   place:"en mitad de una línea de fruta · gírala con la rueda como el molino",
   hint:"Gírala con la rueda y córtale el paso a una cinta de fruta"},
  {type:'quesera',n:"Quesera",ico:"gauge",
   d:"prensa la leche de la cinta de su entrada y empuja queso por la de su salida; una quesera a tope pide dos establos",
   place:"en mitad de una línea de leche · gírala con la rueda como el molino",
   hint:"Gírala con la rueda y ponla donde le llegue leche"},
  {type:'mesa',n:"Mesa del Rey",ico:"crown",
   d:"junta tarta, queso y mermelada — por cualquiera de sus tres bocas — y sirve festines, lo más valioso del reino",
   place:"donde converjan tres líneas · da igual qué boca: tarta, queso y mermelada entran por cualquiera, y el festín sale por delante",
   hint:"Gírala con la rueda y hazle llegar tarta, queso y mermelada"},
];

/* Ficha que sale al apuntar a una máquina ya puesta. */
export const MACHINE_INFO={
  harvester:{n:"Cosechadora a vapor",
    d:"Recoge el trigo maduro de su cuadro y de los 8 de alrededor, y vuelve a sembrar. Lo que junta lo guarda dentro: ponle una cinta en su salida para que lo saque. Con el guardado lleno y sin cinta que lo recoja, se para hasta que le liberes la salida."},
  cinta:{n:"Cinta",
    d:"Mueve lo que lleve encima hacia su flecha, un cuadro por vuelta. Con el clic le echas lo que cargues o recoges lo que traiga."},
  repartidor:{n:"Repartidor",
    d:"Come por detrás y saca por sus dos lados y por delante, alternando. Con uno tapado, salta al siguiente libre."},
  pasteleria:{n:"Pastelería",
    d:"Come pan, leche y huevo por sus tres bocas — da igual cuál. Con los tres dentro hornea una tarta y la empuja por delante."},
  gallinero:{n:"Gallinero",
    d:"Las gallinas comen trigo del comedero — se lo echas tú o lo traen las cintas por cualquiera de sus tres lados — y ponen huevos que salen por su salida. Sin trigo, quietas; con los huevos sin recoger, dejan de poner."},
  establo:{n:"Establo",
    d:"La vaca come trigo del comedero — a mano o por cinta por cualquiera de sus tres lados — y su leche sale por la salida. Sin trigo no hay leche; con los cubos sin recoger, deja de dar."},
  granero:{n:"Granero",
    d:"Guarda de todo, mezclado, y lo saca en el orden en que llegó. Lleno, la cinta de su entrada se para; también puedes guardar y sacar con la mano."},
  carreta:{n:"Carreta de venta",
    d:"Lo que le llega por cinta espera en el muelle: los duendes lo cargan y lo llevan al puesto del mercado de su producto — trigo, harina o tortas — y allí se cobra. Lo que entregues con un clic se vende al momento. Lo que el Rey pida cuenta para su entrega."},
  mill:{n:"Molino de vapor",
    d:"Come trigo por su entrada y empuja harina por su salida. De una cosechadora salen 3 molinos. Si se atasca, mira la cinta de después; si no tiene material, la de antes."},
  bakery:{n:"Panadería",
    d:"Come harina por su entrada y empuja pan por su salida. De un molino salen 2 panaderías. Si se atasca, mira la cinta de después; si no tiene material, la de antes."},
  huerto:{n:"Huerto a vapor",
    d:"Recoge la fruta madura de su cuadro y de los 8 de alrededor, y vuelve a plantar. Lo que junta lo guarda dentro: ponle una cinta en su salida para que lo saque. Guardado lleno y sin cinta, se para hasta que le liberes la salida."},
  confiteria:{n:"Confitería",
    d:"Come fruta por su entrada y empuja mermelada por su salida. Si se atasca, mira la cinta de después; si no tiene material, la de antes."},
  quesera:{n:"Quesera",
    d:"Come leche por su entrada y empuja queso por su salida. Va más lenta que la leche que recibe: una quesera a tope pide dos establos. Si se atasca, mira la cinta de después; si no tiene material, la de antes."},
  mesa:{n:"Mesa del Rey",
    d:"Come tarta, queso y mermelada por sus tres bocas — da igual cuál. Con los tres dentro sirve un festín y lo empuja por delante."},
};

/* Nombre corto de cada máquina, para los avisos. */
export const MACHINE_NAMES={harvester:'cosechadora',mill:'molino',bakery:'panadería',cinta:'cinta',carreta:'carreta',repartidor:'repartidor',granero:'granero',gallinero:'gallinero',establo:'establo',pasteleria:'pastelería',huerto:'huerto',confiteria:'confitería',quesera:'quesera',mesa:'mesa del Rey'};

/* Rampa de dureza del terreno, en el orden de PALETTE.soil*. */
export const SOIL_NAMES=["tierra blanda","tierra dura","tierra muy dura","tierra extremadamente dura"];

export const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

/* El Rey se va poniendo más desagradable en cada entrega, y aprende a pedir:
   trigo crudo, harina, pan horneado, los caprichos de la corte — huevos,
   leche, tartas — y al fin las delicias del banquete: mermelada, queso y el
   festín que cierra la partida. */
export const KING_LETTERS=[
  "El reino tiene hambre, viejo. Mándame trigo — crudo, no tus panes de lujo.",
  "Otra vez trigo, y más. Mi gente come como caballos.",
  "Mis panaderos no dan abasto: ahora mándame harina, molida y lista. Cumple, o vas a ver lo que les pasa a los que no.",
  "Más harina. Los molinos de la corte son un chiste al lado de los tuyos. No te acostumbres a mi paciencia.",
  "Se acabaron los rodeos: pan horneado, directo a mi mesa. El reino entero depende de un viejo. Qué cosas.",
  "A la corte le dio por los desayunos finos: huevos frescos, viejo. Sí, leíste bien — ahora también crías gallinas para mí.",
  "La reina no toma el té sin leche recién ordeñada. Mándamela, que para eso tienes vacas. No me hagas mandar a nadie a mirar.",
  "Ahora tartas, viejo — las de verdad, con pan, leche y huevo. La corte descubrió el postre y ya no hay vuelta atrás.",
  "Más tartas, y el doble. En palacio se come dulce de la mañana a la noche. Que no falte ni una.",
  "Dicen que tu huerto da la mejor fruta del reino. Conviértela en mermelada y mándamela a cubos. La quiero espesa.",
  "El banquete necesita queso, y del bueno. Prensa la leche, viejo, que la mesa larga no se llena sola.",
  "Última carta, viejo. El banquete del siglo se sirve en mi mesa: quiero festines — tarta, queso y mermelada en un solo plato. Cumple esta y no te pido nada más. Palabra de Rey.",
];

/* Cómo se enseña cada producto que el Rey puede pedir: nombre llano y su
   muestra de color del HUD. */
export const QUOTA_KINDS={trigo:{n:'trigo',sw:'c-wheat'},harina:{n:'harina',sw:'c-flour'},pan:{n:'pan',sw:'c-bread'},
  huevo:{n:'huevos',sw:'c-egg'},leche:{n:'leche',sw:'c-milk'},tarta:{n:'tartas',sw:'c-cake'},
  mermelada:{n:'mermelada',sw:'c-jam'},queso:{n:'queso',sw:'c-cheese'},festin:{n:'festines',sw:'c-feast'}};

/* El cierre del juego: lo que dice la pantalla de ¡Felicidades! al cumplir
   la última entrega. Después de esto ya no llegan más cartas. */
export const FINAL={t:"¡Felicidades!",tag:"el legado está cumplido",
  b:"El último festín sale hacia palacio y el mensajero, por primera vez, sonríe: “El Rey está servido. Dice que ni la mesa del banquete del reino se sirve como la tuya.” Las cintas siguen cantando, las máquinas echan su humo y el viejo por fin se sienta a mirar su obra. El legado está cumplido. La granja es tuya: quédate todo lo que quieras."};

export const STORIES={
  gift:{t:"Un regalo con sangre",
    b:"El mensajero del Rey llega pálido: “Colgaron al granjero de la colina por no cumplir sus entregas.” Antes de irse te deja una herramienta de hierro en las manos. “El Rey premia al que produce. Con esto vas a poder arar toda la tierra, hasta la más pedregosa. Úsala… o el próximo eres tú.”"},
  firstHarvester:{t:"Vapor y descanso",
    b:"Pusiste tu primera cosechadora. Trabaja sola: recoge el trigo de su cuadro y de los 8 de alrededor, vuelve a sembrar y va guardando lo que junta dentro de sí — no tira nada al suelo. Ponle una cinta en su salida y el trigo saldrá solo hacia donde la lleves. Con el guardado lleno y sin cinta, se para y se le apaga el humo. Lo que recojas tú, llévalo a la carreta."},
  primeraLinea:{t:"La granja que trabaja sola",
    b:"Un trigo salió de la cosechadora, viajó por la cinta y llegó solo a la carreta. Ahí lo esperan los duendes: lo cargarán y lo llevarán al puesto del mercado, donde se cobra. Así crecen las granjas grandes: cintas que llevan, máquinas que trabajan y un viejo que mira. Conecta más campos y deja que el vapor haga el resto."},
};
