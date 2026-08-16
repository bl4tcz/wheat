import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';
import { CFG, FARM_HALF, ROAD_HALF, VILLAGE_Z, CASTLE_Z, HOUSE_POS, WALK_LIMIT, LAKES, ANIMAL_RADIUS } from '../config.js';
import { toonMaterial } from '../materials/toon-material.js';
import { createHomestead } from './homestead.js';
import { createFarmFence } from './fence.js';
import { createRoad } from './road.js';
import { createVillage } from './village.js';
import { createCastle } from './castle.js';
import { createTreeField } from './tree-field.js';
import { createRockField } from './rock-field.js';
import { createGrassField } from './grass-field.js';
import { createFlowerField } from './flower-field.js';
import { createLogField } from './log-field.js';
import { createLake } from './lake.js';
import { createAnimalHerd } from './animal-herd.js';
import { createCritters } from './critters.js';
import { createFireflySwarm } from '../vfx/firefly-swarm.js';
import { createTorch } from '../lighting/torch.js';
import { upDef } from '../game/definitions.js';
import { makeRng } from './rng.js';

/* Todo lo que rodea la granja y no se juega: casa, valla, camino, aldea,
   castillo, bosque, piedras, flores, troncos, lagos, ganado y bichos. */

/* Zonas donde no debe crecer vegetación ni caer piedras: la granja, el patio
   de la casa, el camino real y la franja de aldea + castillo. */
function sceneryBlocked(x,z){
  if(Math.abs(x)<FARM_HALF+4&&z>-FARM_HALF-6&&z<FARM_HALF+8)return true;
  if(Math.hypot(x-HOUSE_POS.x,z-HOUSE_POS.z)<15)return true;
  if(Math.abs(x)<ROAD_HALF+3&&z<0)return true;
  return z<VILLAGE_Z+8&&Math.abs(x)<30;}

/* El prado también está vetado donde hay un lago: nada crece sobre el agua. */
function overWater(x,z){return LAKES.some(l=>Math.hypot(x-l.x,z-l.z)<l.radius+1.5);}
export function wildBlocked(x,z){return sceneryBlocked(x,z)||overWater(x,z);}

/* Cuánto se aplana el terreno en cada punto (0 = relieve libre, 1 = llano).
   Granja, patio, camino y aldea van llanos; el relieve crece hacia fuera con
   transiciones suaves para que no aparezca ningún escalón. */
const fade=(v,a,b)=>1-THREE.MathUtils.smoothstep(v,a,b);
export function terrainFlatness(x,z){
  const cheb=Math.max(Math.abs(x),Math.abs(z));
  const farm=fade(cheb,FARM_HALF+6,FARM_HALF+18);
  const yard=fade(Math.hypot(x-HOUSE_POS.x,z-HOUSE_POS.z),13,25);
  const road=fade(Math.abs(x),ROAD_HALF+3,ROAD_HALF+14)*fade(z,-6,12);
  const town=fade(Math.abs(x),42,58)*fade(z,VILLAGE_Z+6,VILLAGE_Z+24);
  return Math.min(1,Math.max(farm,yard,road,town));}

/* Carreta del Rey aparcada junto al camino: el recordatorio de a quién le
   debes las entregas. */
function buildCart(scene){const g=new THREE.Group(),wood=toonMaterial({color:PALETTE.woodCold});
  const body=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.2,1.7),wood);body.position.y=1;body.castShadow=true;g.add(body);
  for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,.7),toonMaterial({color:PALETTE.wheatRipe,emissive:PALETTE.wheatRipe,emissiveIntensity:0.25}));s.position.set(-.6+k*.6,1.85,0);s.rotation.y=k;s.castShadow=true;g.add(s);}
  for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.3,8),toonMaterial({color:PALETTE.woodDark}));w.rotation.z=Math.PI/2;w.position.set(sx,.55,0);g.add(w);}
  const pole=new THREE.Mesh(new THREE.BoxGeometry(.12,1.6,.12),toonMaterial({color:PALETTE.woodDark}));pole.position.set(1.5,2.1,0);g.add(pole);
  const flag=new THREE.Mesh(new THREE.BoxGeometry(.9,.55,.05),toonMaterial({color:PALETTE.danger}));flag.position.set(2,2.55,0);g.add(flag);
  g.position.set(ROAD_HALF+1.4,0,-FARM_HALF-4);g.rotation.y=0.3;scene.add(g);}

/* Anillo de antorchas sobre la valla: las únicas luces cálidas fijas. */
function buildTorches(scene){const torches=[];
  for(let i=0;i<STYLE.torch.count;i++){const a=(i/STYLE.torch.count)*Math.PI*2+Math.PI/4;
    const k=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
    torches.push(createTorch(scene,Math.cos(a)/k*FARM_HALF,Math.sin(a)/k*FARM_HALF,i*1.7));}
  return torches;}

export function createScenery(scene,{wind,groundY,obstacles,smoke}){
  const ambience=[];

  createGrassField(scene,wind,{count:2400,spread:180,seed:73,blocked:wildBlocked,groundY});

  const home=createHomestead(scene,HOUSE_POS);
  smoke.add(home.chimney.x,home.chimney.y,home.chimney.z,0.9,()=>true);
  obstacles.addAll(home.solids,'homestead');
  createFarmFence(scene,FARM_HALF,1.9,ROAD_HALF);

  createRoad(scene,{width:ROAD_HALF*2,fromZ:-FARM_HALF+1,toZ:CASTLE_Z+10,seed:7});
  const village=createVillage(scene,{z:VILLAGE_Z,houses:12,roadHalf:ROAD_HALF,seed:21,groundY});
  createCastle(scene,{z:CASTLE_Z,gateHalf:ROAD_HALF+1.5});
  for(const l of LAKES)ambience.push(createLake(scene,{...l,y:groundY(l.x,l.z)+l.depth*0.55}));
  // el bosque empieza más allá del alcance del jugador: nunca se choca con él
  createTreeField(scene,wind,{count:320,minR:WALK_LIMIT+3,maxR:150,seed:3,blocked:wildBlocked,groundY});
  createRockField(scene,{pebbles:190,boulders:20,minR:FARM_HALF+3,maxR:130,seed:11,blocked:wildBlocked,groundY});
  createFlowerField(scene,wind,{count:380,minR:FARM_HALF+2,maxR:80,seed:31,blocked:wildBlocked,groundY});
  createLogField(scene,{logs:24,stumps:16,minR:WALK_LIMIT+2,maxR:100,seed:41,blocked:wildBlocked,groundY});
  ambience.push(createFireflySwarm(scene,{count:STYLE.fireflies.count,minR:FARM_HALF+4,maxR:70,blocked:wildBlocked,groundY}));
  // el ganado pasta lejos del vallado: de cerca un sprite plano canta mucho
  const herd=createAnimalHerd(scene,{minR:WALK_LIMIT+7,maxR:62,seed:53,blocked:wildBlocked,groundY,
    obstacles,radius:ANIMAL_RADIUS});
  const critters=createCritters(scene,{chaseX:HOUSE_POS.x+1.5,chaseZ:HOUSE_POS.z+12,chaseRadius:6,
    houseX:HOUSE_POS.x+4,houseZ:HOUSE_POS.z-2,groundY,rng:makeRng(97),obstacles});

  buildCart(scene);
  const torches=buildTorches(scene);

  return {village,herd,critters,torches,ambience};
}

/* Marcas de suelo: el cuadro apuntado y la previsualización de cobertura.
   Hacen falta tantas como cuadros pueda abarcar el barrido con "Brazo largo"
   al máximo (7x7 = 49); con menos, el jugador ve resaltados unos pocos de los
   que en realidad va a segar. */
const MARK_COUNT=(2*(1+(upDef.sweep.max||0))+1)**2;
export function createGroundMarks(scene){
  const quads=[];
  for(let i=0;i<MARK_COUNT;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(CFG.tile*0.9,CFG.tile*0.9),
    new THREE.MeshBasicMaterial({color:PALETTE.preview,transparent:true,opacity:.26,depthWrite:false,fog:false}));
    q.rotation.x=-Math.PI/2;q.position.y=0.15;q.visible=false;scene.add(q);quads.push(q);}
  const highlight=new THREE.Mesh(new THREE.PlaneGeometry(CFG.tile*0.98,CFG.tile*0.98),
    new THREE.MeshBasicMaterial({color:PALETTE.coin,transparent:true,opacity:.30,depthWrite:false,fog:false}));
  highlight.rotation.x=-Math.PI/2;highlight.position.y=0.13;highlight.visible=false;scene.add(highlight);
  return {quads,highlight};
}
