/* =====================================================================
   Textos y definiciones del juego, todos juntos.

   En la interfaz no se usan palabras raras: el jugador no tiene por qué saber
   qué es una "siega" ni una "trilladora". Se dice recoger, sembrar, arar y
   cosechadora. Si escribes aquí, escribe como se habla.
   ===================================================================== */

/* Mejoras. No se compran: el Rey las concede al cumplir una entrega y el
   jugador elige entre dos al azar. Por eso no llevan precio. */
export const upDef={
  scythe:{n:"Cuchilla afilada",d:"cada recogida, tuya o de las máquinas, da +1 de trigo",ico:"wheat"},
  sweep:{n:"Brazo largo",d:"recoges y siembras más cuadros de un solo clic",ico:"hand",max:2},
  abono:{n:"Buen abono",d:"el trigo crece 30% más rápido",ico:"droplet"},
  boots:{n:"Botas de cuero",d:"caminas más rápido por la granja",ico:"footprints",max:3},
  cart:{n:"Carretas grandes",d:"30% más de oro cada vez que vendes",ico:"shopping-cart"},
  millgear:{n:"Molino reforzado",d:"cada molino muele +1 de trigo por vuelta",ico:"cog"},
  oven:{n:"Horno grande",d:"cada panadería hornea +1 de pan por vuelta",ico:"croissant"},
  steam:{n:"Más vapor",d:"todas las máquinas trabajan 20% más rápido",ico:"gauge"},
  tool:{n:"Herramienta reforzada",d:"puedes arar un nivel más de tierra dura",ico:"pickaxe",max:2,needTool:true},
};

/* Cada máquina explica qué hace y dónde va: quien entra sin saber nada tiene
   que poder decidir sólo con leer la ficha. */
export const machDef=[
  {type:'harvester',n:"Cosechadora a vapor",ico:"wheat",
   d:"recoge el trigo maduro y vuelve a sembrar ella sola, sin que tengas que pasar",
   place:"sobre un terreno arado · trabaja ese y los 8 de alrededor",
   hint:"Mira un terreno arado y haz clic para ponerla"},
  {type:'mill',n:"Molino",ico:"cog",
   d:"agarra el trigo del depósito y lo vuelve harina, que vale el triple",
   place:"en cualquier terreno arado libre · no hay que conectarlo a nada",
   hint:"Ponlo donde quieras dentro de la granja"},
  {type:'bakery',n:"Panadería",ico:"croissant",
   d:"hornea la harina y la vuelve pan, que es lo que más oro deja",
   place:"pegada a un molino, en el cuadro de al lado",
   hint:"Busca un cuadro justo al lado de un molino"},
];

/* Ficha que sale al apuntar a una máquina ya puesta. */
export const MACHINE_INFO={
  harvester:{n:"Cosechadora a vapor",
    d:"Recoge el trigo maduro de su cuadro y de los 8 de alrededor, y vuelve a sembrar. Todo va al depósito."},
  mill:{n:"Molino de vapor",
    d:"Agarra el trigo del depósito y lo vuelve harina. No hay que conectarla a nada."},
  bakery:{n:"Panadería",
    d:"Vuelve la harina en pan. Saca del depósito; la cinta se lo trae del molino de al lado."},
};

/* Nombre corto de cada máquina, para los avisos. */
export const MACHINE_NAMES={harvester:'cosechadora',mill:'molino',bakery:'panadería'};

/* Rampa de dureza del terreno, en el orden de PALETTE.soil*. */
export const SOIL_NAMES=["tierra blanda","tierra dura","tierra muy dura","tierra extremadamente dura"];

export const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];

/* El Rey se va poniendo más desagradable en cada entrega. */
export const KING_LETTERS=[
  "El reino tiene hambre, viejo. Mándame trigo — crudo, no tus panes de lujo.",
  "Otra vez, y más. Mi gente come como caballos.",
  "Última vez que te lo pido bonito: cumple, o vas a ver lo que les pasa a los que no.",
  "Nada mal para un campesino. No te acostumbres a mi paciencia.",
  "El reino entero depende de un viejo. Qué cosas.",
];

export const STORIES={
  gift:{t:"Un regalo con sangre",
    b:"El mensajero del Rey llega pálido: “Colgaron al granjero de la colina por no cumplir sus entregas.” Antes de irse te deja una herramienta de hierro en las manos. “El Rey premia al que produce. Con esto vas a poder arar la tierra dura — y si la refuerzas, hasta la más pedregosa. Úsala… o el próximo eres tú.”"},
  firstHarvester:{t:"Vapor y descanso",
    b:"Pusiste tu primera cosechadora. Trabaja sola: recoge el trigo de su cuadro y de los 8 de alrededor, vuelve a sembrar y lo deja todo en el depósito. Los molinos y las panaderías sacan de ese mismo depósito — no hay que conectar nada. La panadería, eso sí, va pegada a un molino."},
};
