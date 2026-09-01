/* =====================================================================
   Ajustes de juego. Aquí van los números que cambian la partida (precios,
   ritmos, tamaños del mundo); los que cambian cómo se ve están en
   src/style/settings.js.
   ===================================================================== */
export const CFG={
  grid:25,tile:2.2,eye:1.7,speed:7.4,reach:8,
  growTime:8,tick:1.2,
  price:{wheat:3,flour:9,bread:24,huevo:8,leche:10,tarta:60,
    fruta:5,mermelada:22,queso:34,festin:240},
  treatCost:15,
  manos:10,                   // cuántas unidades carga el jugador encima
  pila:20,                    // capacidad de una pila de trigo en el suelo (drops a mano)
  cosechadora:20,             // cuánto trigo guarda una cosechadora dentro sin atascarse
  huerto:20,                  // cuánta fruta guarda un huerto dentro, como la cosechadora
  carretaCola:20,             // muelle de la carreta móvil: cuánto espera a los duendes
  ventaBanda:5,               // cuántas unidades lleva cada duende por viaje
  duendes:6,                  // cuántos duendes reparten de la granja a la aldea
  duendeSpeed:3.5,            // paso del duende, en metros por segundo
  mach:{harvester:40,mill:90,bakery:260,cinta:10,carreta:50,repartidor:30,granero:60,gallinero:120,establo:160,pasteleria:400,
    huerto:40,confiteria:90,quesera:180,mesa:600},
  pasteleria:{cap:3},         // insumos y tartas que retiene por clase
  mesa:{cap:3},               // insumos y festines que retiene por clase, como la pastelería
  granero:50,                 // unidades que guarda cada granero
  /* Los vivos van en segundos de reloj: ninguna mejora los acelera. */
  vivo:{gallinero:{tiempo:30},establo:{tiempo:30}},
  comedero:10,nido:8,         // trigo que cabe en el comedero y productos sin recoger
  /* Ritmos por minuto de las transformadoras: la cadena eficiente es una
     cosechadora que da para 3 molinos y un molino que da para 2 panaderías,
     así que se acoplan en 60/20/10. El almacén interno (transformCap) es sólo
     amortiguación para atascos, no un ritmo. */
  millRate:20,bakeRate:10,pasteleriaRate:10,transformCap:3,actCooldown:0.34,
  /* Ritmos del segundo acto (historias 31–33). La confitería refina rápido la
     fruta; la quesera va más lenta que la leche que recibe (una quesera a tope
     pide dos establos); la mesa, el festín más lento, corona la cadena. */
  jamRate:8,cheeseRate:4,feastRate:5,
  autoguardado:10,            // segundos entre guardados automáticos de la partida
  refund:1.0,                 // 100% del precio al quitar una máquina
  /* Cada cuota dice qué producto pide: el Rey aprende a pedir. No hay plazo:
     la entrega queda activa hasta que se cumple, y entonces pasa la siguiente.
     La paga siempre supera lo que daría venderlo (hay contrato que lo vigila). */
  quotas:[{pide:'trigo',need:25,pay:100},{pide:'trigo',need:60,pay:220},
    {pide:'harina',need:40,pay:450,gift:true},{pide:'harina',need:90,pay:950},
    {pide:'pan',need:80,pay:2200},{pide:'huevo',need:40,pay:700},
    {pide:'leche',need:40,pay:900},{pide:'tarta',need:50,pay:6000},
    /* Segundo acto (historia 34): el Rey redobla la tarta y descubre las
       delicias — mermelada, queso — antes del banquete que cierra la partida.
       El orden respeta «no pide un producto más simple»; el festín es la
       entrega más dura de todas. */
    {pide:'tarta',need:70,pay:9000},{pide:'mermelada',need:40,pay:2500},
    {pide:'queso',need:40,pay:3600},{pide:'festin',need:80,pay:24000}]
};

/* --- geometría del mundo, derivada de la parcela --- */
export const MID=(CFG.grid-1)/2;                      // índice del centro de la granja
export const FARM_HALF=(CFG.grid/2)*CFG.tile+0.6;     // media anchura de la valla
/* Cuánto se apartó al norte toda la aldea (plaza, mercado, casas, castillo,
   camino) porque la granja creció desde su 19×19 original: justo lo que se
   alargó su borde norte, de modo que las holguras quedan iguales que antes.
   Con grid 19 vale 0 y el mundo queda idéntico al de siempre (historia 36). */
export const VILLAGE_SHIFT=((CFG.grid-19)/2)*CFG.tile;
export const HARD_RINGS=[Math.round(MID*0.34),Math.round(MID*0.56),Math.round(MID*0.78)];
export const ROAD_HALF=3, VILLAGE_Z=-34-VILLAGE_SHIFT, CASTLE_Z=-82-VILLAGE_SHIFT;
export const HOUSE_POS={x:-(FARM_HALF+6),z:8,rotY:Math.PI/2};   // pegada a la granja, mirando a ella
export const WALK_LIMIT=FARM_HALF+9;                  // hasta dónde puede alejarse el jugador
export const SPAWN={x:-8,z:FARM_HALF-2.5,yaw:0.55};
export const LAKES=[{x:-58,z:-14,radius:11,depth:1.9},{x:52,z:26,radius:9,depth:1.6}];
export const TERRAIN={size:400,segments:200,amplitude:1.7,farAmplitude:8,farStart:58};

/* Alcance para leer el nombre de un bicho: más largo que el de trabajo, o no
   habría manera de descubrirlos. */
export const CRITTER_REACH=26;

/* Radios de colisión (círculos vistos desde arriba). */
export const PLAYER_RADIUS=0.42, ANIMAL_RADIUS=0.35, DUENDE_RADIUS=0.3;
/* La cinta no estorba: se camina por encima, como en la vida real. */
export const MACHINE_RADIUS={harvester:1.05,mill:1.25,bakery:1.15,cinta:0,carreta:1.1,repartidor:0,granero:1.15,gallinero:1.15,establo:1.15,pasteleria:1.2,
  huerto:1.05,confiteria:1.2,quesera:1.15,mesa:1.2};

/* La carreta de la familia: el punto de venta con el que empieza la partida.
   Sin ella no habría forma de ganar el primer oro; las demás se compran. */
/* Anclada al centro de la rejilla (MID) para caer en el mismo punto del mundo
   sea cual sea el tamaño de la granja. Cae justo dos cuadros al sur del centro
   arado (historia 38): así la primera automatización se monta con una sola
   cinta desde la salida de la cosechadora del centro, al alcance de lo que se
   gana a mano en el tutorial. */
export const CARRETA_INICIAL={i:MID,j:MID+2,rot:Math.PI/2};

/* Los tres puestos del mercado del pueblo, uno por producto agrupado.
   Forman una plaza empedrada a la entrada del pueblo: trigo y harina
   flanquean la boca mirando al centro de la plaza y tortas cierra al fondo
   dando la bienvenida al jugador que llega por el camino real. Cada boca
   anuncia su producto: la rotación dice hacia dónde se abre. Los duendes
   dejan ahí lo que la granja vende sola. */
/* La z de cada puesto se aparta al norte con la aldea (VILLAGE_SHIFT): así el
   punto de entrega y su malla siguen juntos y a la misma holgura de la granja. */
export const MERCADO={
  trigo:{x:-6.8,z:-27-VILLAGE_SHIFT,rot:-Math.PI/2,n:'de trigo',pide:'trigo'},
  harina:{x:6.8,z:-27-VILLAGE_SHIFT,rot:Math.PI/2,n:'de harina',pide:'harina'},
  torta:{x:0,z:-30-VILLAGE_SHIFT,rot:Math.PI,n:'de tortas',pide:'torta'},
};

/* Qué puesto del mercado recibe cada producto: el pan es pan de harina, y
   huevo, leche y tarta son la repostería. */
export const VENTA_MAPA={trigo:'trigo',harina:'harina',pan:'harina',huevo:'torta',leche:'torta',tarta:'torta',
  fruta:'torta',mermelada:'torta',queso:'torta',festin:'torta'};
