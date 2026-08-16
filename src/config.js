/* =====================================================================
   Ajustes de juego. Aquí van los números que cambian la partida (precios,
   ritmos, tamaños del mundo); los que cambian cómo se ve están en
   src/style/settings.js.
   ===================================================================== */
export const CFG={
  grid:19,tile:2.2,eye:1.7,speed:7.4,reach:8,
  growTime:12,tick:1.2,ageSeconds:1200,
  price:{wheat:3,flour:9,bread:24},
  treatCost:15,
  mach:{harvester:40,mill:90,bakery:260},
  millRate:3,bakeRate:2,actCooldown:0.34,
  refund:1.0,                 // 100% del precio al quitar una máquina
  quotas:[{need:25,time:90,pay:60},{need:55,time:90,pay:130},{need:100,time:100,pay:280,gift:true},{need:180,time:110,pay:560},{need:300,time:130,pay:1100}],
  endings:{hang:{max:600,t:"La horca",b:"No dejaste suficiente. El Rey expropió las tierras y colgó a tu familia en la plaza. Empieza de nuevo, viejo."},
    calm:{max:3000,t:"Una vida tranquila",b:"Tus hijos heredaron la granja y siguieron tu legado — sin lujos, pero sin miedo. El humo de tus máquinas les recuerda a ti cada mañana."},
    king:{max:1e12,t:"Tu hijo, el Rey",b:"Dejaste tanto que compraron tierras por todo el reino y pusieron a andar tus máquinas. El mayor fue coronado: el mejor Rey que la aldea recuerda."}}
};

/* --- geometría del mundo, derivada de la parcela --- */
export const MID=(CFG.grid-1)/2;                      // índice del centro de la granja
export const FARM_HALF=(CFG.grid/2)*CFG.tile+0.6;     // media anchura de la valla
export const HARD_RINGS=[Math.round(MID*0.34),Math.round(MID*0.56),Math.round(MID*0.78)];
export const ROAD_HALF=3, VILLAGE_Z=-34, CASTLE_Z=-82;
export const HOUSE_POS={x:-(FARM_HALF+6),z:8,rotY:Math.PI/2};   // pegada a la granja, mirando a ella
export const WALK_LIMIT=FARM_HALF+9;                  // hasta dónde puede alejarse el jugador
export const SPAWN={x:-8,z:FARM_HALF-2.5,yaw:0.55};
export const LAKES=[{x:-58,z:-14,radius:11,depth:1.9},{x:52,z:26,radius:9,depth:1.6}];
export const TERRAIN={size:400,segments:200,amplitude:1.7,farAmplitude:8,farStart:58};

/* Alcance para leer el nombre de un bicho: más largo que el de trabajo, o no
   habría manera de descubrirlos. */
export const CRITTER_REACH=26;

/* Radios de colisión (círculos vistos desde arriba). */
export const PLAYER_RADIUS=0.42, ANIMAL_RADIUS=0.35;
export const MACHINE_RADIUS={harvester:1.05,mill:1.25,bakery:1.15};
