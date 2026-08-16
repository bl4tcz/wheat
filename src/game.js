import * as THREE from 'three';
import { Assets } from './assets.js';
import { initAudio, updateAudio, setMachineSound, stopMachineSound, sfx, toggleMute } from './audio.js';
import { STYLE } from './style/settings.js';
import { PALETTE } from './style/palette.js';
import { createPixelRenderer } from './render/pixel-renderer.js';
import { createPostStack } from './render/post-stack.js';
import { pixelSize } from './render/pixel-size.js';
import { toonMaterial } from './materials/toon-material.js';
import { nightSkyTexture } from './sky/night-sky.js';
import { createStarField } from './sky/star-field.js';
import { buildNightRig } from './lighting/night-rig.js';
import { createTorch } from './lighting/torch.js';
import { createBurstPool } from './vfx/burst-pool.js';
import { puffTexture } from './vfx/puff-texture.js';
import { createHomestead } from './world/homestead.js';
import { createFarmFence } from './world/fence.js';
import { createRoad } from './world/road.js';
import { createVillage } from './world/village.js';
import { createCastle } from './world/castle.js';
import { createTerrain } from './world/terrain.js';
import { rivetedPlate, masonry, planks, shingles } from './art/material-art.js';
import { grassGround, dirtGround, tilledGround } from './art/ground-art.js';
import { createTreeField } from './world/tree-field.js';
import { createRockField } from './world/rock-field.js';
import { createWind } from './world/wind.js';
import { createGrassField } from './world/grass-field.js';
import { createFlowerField } from './world/flower-field.js';
import { crossQuadGeometry } from './world/cross-quad.js';
import { wheatCanvas } from './art/plant-art.js';
import { spriteTexture } from './art/sprite-texture.js';
import { createLogField } from './world/log-field.js';
import { createLake } from './world/lake.js';
import { createAnimalHerd } from './world/animal-herd.js';
import { createMoon } from './sky/moon.js';
import { createShootingStars } from './sky/shooting-stars.js';
import { createFireflySwarm } from './vfx/firefly-swarm.js';
import { createTutorial } from './ui/tutorial.js';
import { createCritters } from './world/critters.js';
import { createObstacles } from './world/obstacles.js';
import { exposeHarness } from './harness.js';
import { makeRng } from './world/rng.js';

function lucideAll(){/* iconos incrustados como SVG en línea; no requieren procesamiento */}
const ICONS={
  hand:'<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  sprout:'<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  shovel:'<path d="M2 22v-5l5-5 5 5-5 5z"/><path d="M9.5 14.5 16 8"/><path d="m17 2 5 5-.5.5a3.53 3.53 0 0 1-5 0 3.53 3.53 0 0 1 0-5z"/>',
  'trash-2':'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  crown:'<path d="M11.6 3.3a.5.5 0 0 1 .8 0l3 4.9a1 1 0 0 0 1.5.3l3.3-2.8a.5.5 0 0 1 .8.5l-2 8.3a1 1 0 0 1-1 .7H5.8a1 1 0 0 1-1-.7l-2-8.3a.5.5 0 0 1 .8-.5l3.3 2.8a1 1 0 0 0 1.5-.3z"/><path d="M5 21h14"/>',
  wheat:'<path d="M2 22 16 8"/><path d="M3.5 12.5 5 11l1.5 1.5a3.5 3.5 0 0 1 0 4.9L5 19l-1.5-1.5a3.5 3.5 0 0 1 0-4.9Z"/><path d="M7.5 8.5 9 7l1.5 1.5a3.5 3.5 0 0 1 0 4.9L9 15l-1.5-1.5a3.5 3.5 0 0 1 0-4.9Z"/><path d="M11.5 4.5 13 3l1.5 1.5a3.5 3.5 0 0 1 0 4.9L13 11l-1.5-1.5a3.5 3.5 0 0 1 0-4.9Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="m5 5 2 2"/><path d="m17 17 2 2"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="m5 19 2-2"/><path d="m17 7 2-2"/>',
  croissant:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="13" cy="15" r="1"/>',
  droplet:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  'shopping-cart':'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6l1.6-7.4H5.1"/>',
  square:'<rect width="18" height="18" x="3" y="3" rx="2"/>',
  pickaxe:'<path d="M14.5 12.5 6.6 20.4a1 1 0 1 1-3-3l7.9-7.9"/><path d="M15.7 4.3a12.5 12.5 0 0 0-10.2-1.4 1 1 0 0 0 .1 1.8 22 22 0 0 1 6.3 3.4"/><path d="M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z"/><path d="M19.7 8.3a12.5 12.5 0 0 1 1.3 10.2 1 1 0 0 1-1.7-.1 22 22 0 0 0-3.4-6.3"/>',
  hourglass:'<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22"/><path d="M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2"/>',
  footprints:'<path d="M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0Z"/>',
  gauge:'<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  coins:'<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>'
};
/* El oro siempre se nombra con su icono, en el HUD y en cualquier mensaje. */
const coinTag=v=>svgIcon('coins')+' '+v;
function svgIcon(name){return `<svg class="lu" viewBox="0 0 24 24">${ICONS[name]||''}</svg>`;}
/* =====================================================================
   EL LEGADO DEL VIEJO — v3. Todo tuneable aquí arriba.
   ===================================================================== */
const CFG={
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

/* --- geometría del mundo derivada de la parcela --- */
const MID=(CFG.grid-1)/2;                      // índice del centro de la granja
const FARM_HALF=(CFG.grid/2)*CFG.tile+0.6;     // media anchura de la valla
const HARD_RINGS=[Math.round(MID*0.34),Math.round(MID*0.56),Math.round(MID*0.78)];
const ROAD_HALF=3, VILLAGE_Z=-34, CASTLE_Z=-82;
const HOUSE_POS={x:-(FARM_HALF+6),z:8,rotY:Math.PI/2};   // pegada a la granja, mirando a ella
const WALK_LIMIT=FARM_HALF+9;                            // hasta dónde llega el jugador
/* Arranque: la casa a la izquierda, la granja delante y el camino al reino a
   la derecha, todo en el primer encuadre. */
const SPAWN={x:-8,z:FARM_HALF-2.5,yaw:0.55};

const LAKES=[{x:-58,z:-14,radius:11,depth:1.9},{x:52,z:26,radius:9,depth:1.6}];
const TERRAIN={size:400,segments:200,amplitude:1.7,farAmplitude:8,farStart:58};

let scene,camera,renderer,composer,raycaster,hi,burst,village,wind;
let ambience=[],herd,terrain,critters;   // ambience: todo lo que sólo necesita el reloj (agua, cielo, bichos)
const CRITTER_REACH=26;         // los bichos se nombran de lejos: sólo es una etiqueta
/* Nada atraviesa la casa, el pozo ni una máquina: ni el jugador ni los bichos. */
const obstacles=createObstacles();
const PLAYER_RADIUS=0.42, ANIMAL_RADIUS=0.35;
const MACHINE_RADIUS={harvester:1.05,mill:1.25,bakery:1.15};
const groundY=(x,z)=>terrain.heightAt(x,z);
let tiles=[],machines=[],machineMeshes=[],smokePools=[],belts=[],clouds,covQuads=[],torches=[];
let clumpGeoG,matWheatG,matWheatR,matTilled,matSoil;
let vm={},ghost=null;
let coins=0,shownCoins=0,stock={wheat:0,flour:0,bread:0};
let ageLeft=CFG.ageSeconds,playing=false,ended=false,kingTool=false,giftShown=false;
let placing=null,placeRot=0,holdDel={down:false,machine:null,t:0},up={scythe:0,sweep:0,abono:0,boots:0,cart:0,millgear:0,oven:0,steam:0,tool:0};
let acc=0,quotaIdx=-1,quota=null,quotaTimer=0,quotaProg=0;
let yaw=0,pitch=0,keys={},working=false,cool=0,bob=0,swingT=0,anyMachineWorking=false;

/* ---- texturas del suelo ---- */
/* Las texturas de suelo van en gris: el color lo pone el tinte del material,
   que es lo que permite reutilizar el mismo dibujo para cuatro durezas. */
const makeTilledTex=()=>tilledGround(1);
const makeUntilledTex=()=>dirtGround(1);
const makeGrassTex=()=>grassGround(100);

/* ---- trigo ---- */
const WHEAT_QUAD=[1.75,1.4];   // ancho, alto de los planos cruzados
function wheatMaterial(ripe){return wind.apply(toonMaterial({
  map:spriteTexture(wheatCanvas(ripe)),alphaTest:0.5,side:THREE.DoubleSide,
  emissive:ripe?PALETTE.wheatRipe:PALETTE.wheatGreen,emissiveIntensity:ripe?0.32:0.08}),0.12);}

/* =========================== INIT =========================== */
function init(){
  scene=new THREE.Scene();scene.fog=new THREE.Fog(PALETTE.night,STYLE.night.fogNear,STYLE.night.fogFar);
  camera=new THREE.PerspectiveCamera(STYLE.render.fov,innerWidth/innerHeight,STYLE.render.near,STYLE.render.far);
  camera.rotation.order='YXZ';camera.position.set(SPAWN.x,CFG.eye,SPAWN.z);
  yaw=SPAWN.yaw;camera.rotation.y=yaw;scene.add(camera);
  renderer=createPixelRenderer();document.body.appendChild(renderer.domElement);
  wind=createWind();
  const rig=buildNightRig(scene);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(220,24,16),new THREE.MeshBasicMaterial({map:nightSkyTexture(),side:THREE.BackSide,fog:false})));
  const stars=createStarField();scene.add(stars.points);
  ambience.push(stars,createMoon(scene,rig.moon),createShootingStars(scene));
  clouds=[];const ct=puffTexture('#232a4a');
  for(let i=0;i<6;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,fog:false,opacity:.7,transparent:true,depthWrite:false}));const sz=20+Math.random()*26;
    s.scale.set(sz*1.6,sz,1);s.position.set(-90+Math.random()*180,42+Math.random()*28,-40-Math.random()*60);scene.add(s);clouds.push(s);}
  // el terreno no recibe sombra a propósito: queda fuera del área del mapa de
  // sombra y sólo produciría artefactos
  terrain=createTerrain(scene,{...TERRAIN,flatness:terrainFlatness,carve:LAKES,
    map:makeGrassTex(),color:PALETTE.moss});
  buildFarm();buildGrass();buildHomestead();buildScenery();buildCart();buildTorches();
  burst=createBurstPool(scene);
  // quads de cobertura (preview)
  for(let i=0;i<9;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(CFG.tile*0.9,CFG.tile*0.9),
    new THREE.MeshBasicMaterial({color:PALETTE.preview,transparent:true,opacity:.26,depthWrite:false,fog:false}));
    q.rotation.x=-Math.PI/2;q.position.y=0.15;q.visible=false;scene.add(q);covQuads.push(q);}
  hi=new THREE.Mesh(new THREE.PlaneGeometry(CFG.tile*0.98,CFG.tile*0.98),new THREE.MeshBasicMaterial({color:PALETTE.coin,transparent:true,opacity:.30,depthWrite:false,fog:false}));
  hi.rotation.x=-Math.PI/2;hi.position.y=0.13;hi.visible=false;scene.add(hi);
  buildViewmodel();composer=createPostStack(renderer,scene,camera);tutorial=createTutorial(finishTutorial);
  raycaster=new THREE.Raycaster();addEvents();buildShops();lucideAll();
  document.getElementById('seal').innerHTML=svgIcon('crown');
  document.getElementById('loading').style.display='none';showGate(false);
  exposeHarness({renderer,scene,state:()=>({playing,ended,tutorialOpen,catalogOpen,letterOpen,coins,ageLeft})});
  requestAnimationFrame(loop);
}

/* Anillo de antorchas sobre la valla: las únicas luces cálidas fijas. */
function buildTorches(){
  for(let i=0;i<STYLE.torch.count;i++){const a=(i/STYLE.torch.count)*Math.PI*2+Math.PI/4;
    const k=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
    torches.push(createTorch(scene,Math.cos(a)/k*FARM_HALF,Math.sin(a)/k*FARM_HALF,i*1.7));}}

/* ---- farm ---- */
function worldXZ(i,j){return [(i-MID)*CFG.tile,(j-MID)*CFG.tile];}
function worldXYZ(i,j,y){const[x,z]=worldXZ(i,j);return [x,y,z];}
function buildFarm(){
  matTilled=toonMaterial({map:makeTilledTex(),color:PALETTE.tilled});
  const soil=makeUntilledTex();
  matSoil=[ toonMaterial({map:soil,color:PALETTE.soilSoft}),               // 0 blanda
    toonMaterial({map:soil,color:PALETTE.soilFirm}),                       // 1 dura
    toonMaterial({map:soil,color:PALETTE.soilStony}),                      // 2 muy dura
    toonMaterial({map:soil,color:PALETTE.soilRock}) ];                     // 3 extremadamente dura
  clumpGeoG=crossQuadGeometry(...WHEAT_QUAD);
  matWheatG=wheatMaterial(false);matWheatR=wheatMaterial(true);
  const geoTile=new THREE.BoxGeometry(CFG.tile*0.98,0.24,CFG.tile*0.98);
  for(let i=0;i<CFG.grid;i++)for(let j=0;j<CFG.grid;j++){const[x,z]=worldXZ(i,j);
    const d=Math.max(Math.abs(i-MID),Math.abs(j-MID)),pre=d<=1;
    const hardness=d<=HARD_RINGS[0]?0:d<=HARD_RINGS[1]?1:d<=HARD_RINGS[2]?2:3;
    const mesh=new THREE.Mesh(geoTile,pre?matTilled:matSoil[hardness]);
    mesh.position.set(x,0,z);mesh.receiveShadow=true;scene.add(mesh);
    const wheat=new THREE.Mesh(clumpGeoG,matWheatG);wheat.position.set(x,0.12,z);wheat.visible=false;scene.add(wheat);
    const t={i,j,hardness,state:pre?'tilled':'untreated',mesh,wheat,grow:0};mesh.userData.tile=t;tiles.push(t);}
}
function tileAt(i,j){return tiles.find(t=>t.i===i&&t.j===j);}
function setState(t,s){t.state=s;
  if(s==='untreated'){t.mesh.material=matSoil[t.hardness];t.wheat.visible=false;}
  else if(s==='tilled'){t.mesh.material=matTilled;t.wheat.visible=false;}
  else if(s==='growing'){t.grow=0;t.wheat.visible=true;t.wheat.material=matWheatG;setGrow(t,0.12);}
  else if(s==='ripe'){t.wheat.visible=true;t.wheat.material=matWheatR;setGrow(t,1);}}
function setGrow(t,g){const s=0.2+g*0.85;t.wheat.scale.set(0.7+0.3*g,s,0.7+0.3*g);}

function buildGrass(){createGrassField(scene,wind,{count:2400,spread:180,seed:73,blocked:wildBlocked,groundY});}

function buildHomestead(){const home=createHomestead(scene,HOUSE_POS);
  smokePools.push(makeSmoke(home.chimney.x,home.chimney.y,home.chimney.z,0.9,()=>true));
  obstacles.addAll(home.solids,'homestead');
  createFarmFence(scene,FARM_HALF,1.9,ROAD_HALF);}

/* Zonas donde no debe crecer vegetación ni caer piedras: la granja, el patio
   de la casa, el camino real y la franja de aldea + castillo. */
function sceneryBlocked(x,z){
  if(Math.abs(x)<FARM_HALF+4&&z>-FARM_HALF-6&&z<FARM_HALF+8)return true;
  if(Math.hypot(x-HOUSE_POS.x,z-HOUSE_POS.z)<15)return true;
  if(Math.abs(x)<ROAD_HALF+3&&z<0)return true;
  return z<VILLAGE_Z+8&&Math.abs(x)<30;}

/* El prado también está vetado donde hay un lago: nada crece sobre el agua. */
function overWater(x,z){return LAKES.some(l=>Math.hypot(x-l.x,z-l.z)<l.radius+1.5);}
function wildBlocked(x,z){return sceneryBlocked(x,z)||overWater(x,z);}

/* Cuánto se aplana el terreno en cada punto (0 = relieve libre, 1 = llano).
   Granja, patio, camino y aldea van llanos; el relieve crece hacia fuera con
   transiciones suaves para que no aparezca ningún escalón. */
const fade=(v,a,b)=>1-THREE.MathUtils.smoothstep(v,a,b);
function terrainFlatness(x,z){
  const cheb=Math.max(Math.abs(x),Math.abs(z));
  const farm=fade(cheb,FARM_HALF+6,FARM_HALF+18);
  const yard=fade(Math.hypot(x-HOUSE_POS.x,z-HOUSE_POS.z),13,25);
  const road=fade(Math.abs(x),ROAD_HALF+3,ROAD_HALF+14)*fade(z,-6,12);
  const town=fade(Math.abs(x),42,58)*fade(z,VILLAGE_Z+6,VILLAGE_Z+24);
  return Math.min(1,Math.max(farm,yard,road,town));}

function buildScenery(){
  createRoad(scene,{width:ROAD_HALF*2,fromZ:-FARM_HALF+1,toZ:CASTLE_Z+10,seed:7});
  village=createVillage(scene,{z:VILLAGE_Z,houses:12,roadHalf:ROAD_HALF,seed:21,groundY});
  createCastle(scene,{z:CASTLE_Z,gateHalf:ROAD_HALF+1.5});
  for(const l of LAKES)ambience.push(createLake(scene,{...l,y:groundY(l.x,l.z)+l.depth*0.55}));
  // el bosque empieza más allá del alcance del jugador: nunca se choca con él
  createTreeField(scene,wind,{count:320,minR:WALK_LIMIT+3,maxR:150,seed:3,blocked:wildBlocked,groundY});
  createRockField(scene,{pebbles:190,boulders:20,minR:FARM_HALF+3,maxR:130,seed:11,blocked:wildBlocked,groundY});
  createFlowerField(scene,wind,{count:380,minR:FARM_HALF+2,maxR:80,seed:31,blocked:wildBlocked,groundY});
  createLogField(scene,{logs:24,stumps:16,minR:WALK_LIMIT+2,maxR:100,seed:41,blocked:wildBlocked,groundY});
  ambience.push(createFireflySwarm(scene,{count:STYLE.fireflies.count,minR:FARM_HALF+4,maxR:70,blocked:wildBlocked,groundY}));
  // el ganado pasta lejos del vallado: de cerca un sprite plano canta mucho
  herd=createAnimalHerd(scene,{minR:WALK_LIMIT+7,maxR:62,seed:53,blocked:wildBlocked,groundY,
    obstacles,radius:ANIMAL_RADIUS});
  critters=createCritters(scene,{chaseX:HOUSE_POS.x+1.5,chaseZ:HOUSE_POS.z+12,chaseRadius:6,
    houseX:HOUSE_POS.x+4,houseZ:HOUSE_POS.z-2,groundY,rng:makeRng(97),obstacles});}
function makeSmoke(x,y,z,rate,cond){const t=puffTexture('#8f98b8'),arr=[];
  for(let i=0;i<6;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,opacity:0,depthWrite:false}));s.scale.set(.6,.6,1);s.position.set(x,y,z);scene.add(s);arr.push({s,t:Math.random()});}
  return {x,y,z,rate,cond,arr};}
function updateSmoke(dt){for(const pool of smokePools){const on=pool.cond();
  for(const p of pool.arr){if(on){p.t+=dt*0.5*pool.rate;if(p.t>1)p.t-=1;p.s.position.set(pool.x+Math.sin(p.t*6)*0.3,pool.y+p.t*2.4,pool.z);
      p.s.material.opacity=Math.max(0,0.4*Math.sin(p.t*Math.PI));p.s.scale.setScalar(0.55+p.t*0.9);}else p.s.material.opacity*=0.9;}}}
function buildCart(){const cart=makeCart();cart.position.set(ROAD_HALF+1.4,0,-FARM_HALF-4);cart.rotation.y=0.3;scene.add(cart);}
function makeCart(){const g=new THREE.Group(),wood=toonMaterial({color:PALETTE.woodCold});
  const body=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.2,1.7),wood);body.position.y=1;body.castShadow=true;g.add(body);
  for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,.7),toonMaterial({color:PALETTE.wheatRipe,emissive:PALETTE.wheatRipe,emissiveIntensity:0.25}));s.position.set(-.6+k*.6,1.85,0);s.rotation.y=k;s.castShadow=true;g.add(s);}
  for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.3,8),toonMaterial({color:PALETTE.woodDark}));w.rotation.z=Math.PI/2;w.position.set(sx,.55,0);g.add(w);}
  const pole=new THREE.Mesh(new THREE.BoxGeometry(.12,1.6,.12),toonMaterial({color:PALETTE.woodDark}));pole.position.set(1.5,2.1,0);g.add(pole);
  const flag=new THREE.Mesh(new THREE.BoxGeometry(.9,.55,.05),toonMaterial({color:PALETTE.danger}));flag.position.set(2,2.55,0);g.add(flag);return g;}

/* ---- máquinas ---- */
/* Los materiales de máquina se construyen una vez: makeMachineMesh se llama
   en cada colocación y en cada previsualización. */
let machineMats=null;
function machineMaterials(){if(machineMats)return machineMats;
  machineMats={
    brass:toonMaterial({map:rivetedPlate(2),color:PALETTE.brass,flatShading:true}),
    stone:toonMaterial({map:masonry(2),color:PALETTE.stone,flatShading:true}),
    wood:toonMaterial({map:planks(2),color:PALETTE.woodCold,flatShading:true}),
    roof:toonMaterial({map:shingles(2),color:PALETTE.roof,flatShading:true}),
    dark:toonMaterial({color:PALETTE.woodDark,flatShading:true}),
    metal:toonMaterial({map:rivetedPlate(1),color:PALETTE.metal,flatShading:true}),
    cloth:toonMaterial({color:PALETTE.flour}),
  };
  return machineMats;}
function makeMachineMesh(type){const _a=Assets.model(type);if(_a){const c=_a.clone();c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;pixelateMaterial(o.material);}});return c;}
  const g=new THREE.Group();
  const {brass,dark,wood,stone,metal,roof,cloth}=machineMaterials();
  const glow=c=>new THREE.MeshBasicMaterial({color:c});
  if(type==='harvester'){
    const chassis=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.5),dark);chassis.position.y=.3;chassis.castShadow=true;g.add(chassis);
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.25,.95,1.25),brass);b.position.y=1.0;b.castShadow=true;g.add(b);
    const boiler=new THREE.Mesh(new THREE.CylinderGeometry(.44,.5,1.15,8),brass);boiler.position.set(-.32,1.85,0);boiler.castShadow=true;g.add(boiler);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.16,8),dark);band.position.set(-.32,1.85,0);g.add(band);
    const chim=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,.85,6),dark);chim.position.set(-.32,2.85,0);chim.castShadow=true;g.add(chim);
    const fire=new THREE.Mesh(new THREE.BoxGeometry(.46,.34,.1),glow(PALETTE.ember));fire.position.set(.24,.85,.64);g.add(fire);
    for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,8),dark);w.rotation.z=Math.PI/2;w.position.set(sx*.72,.3,0);g.add(w);}
    const arm=new THREE.Group();arm.position.set(0,.58,0);
    for(let k=0;k<3;k++){const blade=new THREE.Mesh(new THREE.BoxGeometry(1.9,.1,.18),metal);const p=new THREE.Group();p.rotation.y=k*Math.PI*2/3;p.add(blade);arm.add(p);}
    g.add(arm);g.userData.spin=arm;g.userData.spinAxis='y';}
  else if(type==='mill'){
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.25,.4,8),dark);base.position.y=.2;base.castShadow=true;g.add(base);
    const b=new THREE.Mesh(new THREE.CylinderGeometry(.82,1.05,2.2,8),stone);b.position.y=1.5;b.castShadow=true;g.add(b);
    const win=new THREE.Mesh(new THREE.BoxGeometry(.4,.5,.1),glow(PALETTE.window));win.position.set(0,1.6,1.0);g.add(win);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(1.08,.9,8),roof);cap.position.y=3.05;cap.castShadow=true;g.add(cap);
    const bl=new THREE.Group();bl.position.set(0,2.2,1.0);
    for(let k=0;k<4;k++){const sail=new THREE.Mesh(new THREE.BoxGeometry(.18,1.9,.08),wood);sail.position.y=1.0;
      const canvas=new THREE.Mesh(new THREE.BoxGeometry(.55,1.5,.03),cloth);canvas.position.set(.32,1.0,0);
      const p=new THREE.Group();p.rotation.z=k*Math.PI/2;p.add(sail);p.add(canvas);bl.add(p);}
    g.add(bl);g.userData.spin=bl;g.userData.spinAxis='z';}
  else if(type==='bakery'){
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.7,1.5,1.7),stone);b.position.y=.95;b.castShadow=true;g.add(b);
    const beam=new THREE.Mesh(new THREE.BoxGeometry(1.8,.18,1.8),wood);beam.position.y=1.78;g.add(beam);
    for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(2.1,.28,1.25),roof);r.position.set(0,2.15,s*.52);r.rotation.x=s*.62;r.castShadow=true;g.add(r);}
    const ch=new THREE.Mesh(new THREE.CylinderGeometry(.2,.26,1.1,6),stone);ch.position.set(.6,2.8,0);ch.castShadow=true;g.add(ch);
    const arch=new THREE.Mesh(new THREE.BoxGeometry(.95,.95,.12),dark);arch.position.set(0,.8,.86);g.add(arch);
    const door=new THREE.Mesh(new THREE.BoxGeometry(.72,.72,.1),glow(PALETTE.oven));door.position.set(0,.8,.9);g.add(door);}
  return g;}
/* Assets GLTF externos: se les fuerza el filtrado Nearest y se les quitan
   los mapas de relieve para que no rompan el estilo del resto. */
function pixelateMaterial(mat){if(!mat)return;if(Array.isArray(mat)){mat.forEach(pixelateMaterial);return;}
  if(mat.map){mat.map.magFilter=THREE.NearestFilter;mat.map.minFilter=THREE.NearestMipmapNearestFilter;mat.map.anisotropy=1;mat.map.needsUpdate=true;}
  mat.normalMap=null;mat.roughnessMap=null;mat.metalnessMap=null;mat.needsUpdate=true;}
function placeMachine(type,t){const m=makeMachineMesh(type);const[x,z]=worldXZ(t.i,t.j);m.position.set(x,0,z);scene.add(m);
  const rec={type,i:t.i,j:t.j,mesh:m,working:false,smoke:null};machines.push(rec);
  obstacles.add(x,z,MACHINE_RADIUS[type],rec);
  m.traverse(o=>{if(o.isMesh){o.userData.machine=rec;machineMeshes.push(o);}});
  if(type==='bakery'){rec.smoke=makeSmoke(x+.55,3.3,z,1.4,()=>rec.working);smokePools.push(rec.smoke);
    addForgeLight(rec,PALETTE.oven,0.8,0.9);
    const mill=orthoMill(t.i,t.j);if(mill)belts.push(makeBelt(mill,rec));}
  if(type==='harvester'){rec.smoke=makeSmoke(x-.3,2.5,z,1.1,()=>rec.working);smokePools.push(rec.smoke);
    addForgeLight(rec,PALETTE.ember,0.6,0.8);}
  return rec;}
let forgeLights=0;
/* Luz cálida saturada del horno/caldera, dentro del presupuesto de luces. */
function addForgeLight(rec,color,y,z){if(forgeLights>=STYLE.limits.machineLights)return;
  forgeLights++;const l=new THREE.PointLight(color,STYLE.forge.idle,STYLE.forge.distance,STYLE.torch.decay);
  l.position.set(0,y,z);rec.mesh.add(l);rec.light=l;}
function machineAt(i,j){return machines.find(m=>m.i===i&&m.j===j);}
function orthoMill(i,j){for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=machineAt(i+di,j+dj);if(m&&m.type==='mill')return m;}return null;}
function removeMachine(rec){
  scene.remove(rec.mesh);if(rec.light)forgeLights--;obstacles.remove(rec);
  burst.spawn(...worldXYZ(rec.i,rec.j,1),'ember',1.4);
  machineMeshes=machineMeshes.filter(o=>o.userData.machine!==rec);
  machines=machines.filter(m=>m!==rec);
  if(rec.smoke){smokePools=smokePools.filter(p=>p!==rec.smoke);rec.smoke.arr.forEach(o=>scene.remove(o.s));}
  belts=belts.filter(bt=>{if(bt.mill===rec||bt.bakery===rec){scene.remove(bt.group);bt.items.forEach(it=>scene.remove(it.mesh));return false;}return true;});
  const back=Math.round(CFG.mach[rec.type]*CFG.refund);coins+=back;floatMoney(back);sfx('coin');flash("Máquina desarmada · recuperas "+coinTag(back),1.2);
  buildShops();
}
/* cinta molino→panadería */
function makeBelt(mill,bakery){const[ax,az]=worldXZ(mill.i,mill.j),[bx,bz]=worldXZ(bakery.i,bakery.j);
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
  const g=new THREE.Group();g.position.set((ax+bx)/2,0.22,(az+bz)/2);g.rotation.y=ang;
  const base=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.12,len),toonMaterial({color:PALETTE.woodDark}));g.add(base);
  const top=new THREE.Mesh(new THREE.BoxGeometry(0.44,0.03,len),toonMaterial({color:PALETTE.woodCold}));top.position.y=0.06;g.add(top);
  for(const s of[-1,1]){const roll=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.5,6),toonMaterial({color:PALETTE.brass}));roll.rotation.x=Math.PI/2;roll.position.set(0,0.06,s*len/2);g.add(roll);}
  scene.add(g);
  const items=[];for(let k=0;k<4;k++){const it=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.16,0.16),toonMaterial({color:PALETTE.flour,emissive:PALETTE.flour,emissiveIntensity:0.3}));it.visible=false;scene.add(it);items.push({mesh:it,p:k/4});}
  return {mill,bakery,group:g,items,ax,az,dx,dz};}
function updateBelts(dt){for(const b of belts){const on=b.bakery.working&&machines.includes(b.mill);
  for(const it of b.items){if(on){it.p+=dt*0.5;if(it.p>1)it.p-=1;it.mesh.position.set(b.ax+b.dx*it.p,0.4,b.az+b.dz*it.p);it.mesh.visible=true;}else it.mesh.visible=false;}}}

/* ---- viewmodel ---- */
/* Viewmodel grueso y de silueta robusta, anclado al tercio inferior derecho.
   Con FOV 100 todo se ve más pequeño: por eso el conjunto va escalado.
   Va en albedo puro (unlit): pegado a la cámara, cualquier antorcha cercana
   lo reventaría a blanco, y así además queda siempre legible. */
function buildViewmodel(){const skin=new THREE.MeshBasicMaterial({color:PALETTE.vmSkin}),cloth=new THREE.MeshBasicMaterial({color:PALETTE.vmCloth}),
    wood=new THREE.MeshBasicMaterial({color:PALETTE.vmWood}),metal=new THREE.MeshBasicMaterial({color:PALETTE.vmMetal});
  const root=new THREE.Group();camera.add(root);root.position.set(0.32,-0.54,-0.86);root.scale.setScalar(0.70);vm.root=root;
  const arm=new THREE.Group();arm.position.set(0.20,-0.10,0.16);root.add(arm);vm.arm=arm;
  const fore=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.13,0.44),cloth);fore.position.set(-0.04,0,0.18);arm.add(fore);
  const hand=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.14,0.16),skin);hand.position.set(-0.04,0,-0.14);arm.add(hand);vm.tools={};
  const scythe=new THREE.Group();scythe.rotation.z=-0.16;const sh=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.1),wood);sh.position.z=-.45;scythe.add(sh);
  const bl=new THREE.Mesh(new THREE.BoxGeometry(.78,.09,.20),metal);bl.position.set(-.32,-.04,-.94);bl.rotation.y=.5;scythe.add(bl);
  const tip=new THREE.Mesh(new THREE.BoxGeometry(.26,.09,.14),metal);tip.position.set(-.68,-.04,-.76);tip.rotation.y=.95;scythe.add(tip);
  hand.add(scythe);vm.tools.scythe=scythe;
  const hoe=new THREE.Group();const hh=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.9),wood);hh.position.z=-.34;hoe.add(hh);
  const hb=new THREE.Mesh(new THREE.BoxGeometry(.30,.07,.22),metal);hb.position.set(0,-.07,-.74);hb.rotation.x=.5;hoe.add(hb);hand.add(hoe);vm.tools.hoe=hoe;
  const pouch=new THREE.Mesh(new THREE.BoxGeometry(.26,.24,.22),new THREE.MeshBasicMaterial({color:PALETTE.brass}));pouch.position.set(0,-.03,-.18);hand.add(pouch);vm.tools.pouch=pouch;
  setTool('scythe');}
function setTool(name){for(const k in vm.tools)vm.tools[k].visible=(k===name);vm.cur=name;}

/* =========================== LOOP =========================== */
function loop(now){const dt=Math.min(0.05,(now-(loop.last||now))/1000);loop.last=now;
  if(clouds)for(const c of clouds){c.position.x+=dt*0.6;if(c.position.x>95)c.position.x=-95;}
  if(playing&&!ended){movePlayer(dt);const t=now/1000;
    // el balanceo del trigo lo hace el shader de viento, no la CPU
    for(const tl of tiles)if(tl.state==='growing'){tl.grow+=dt;setGrow(tl,Math.min(1,tl.grow/growTime()));if(tl.grow>=growTime())setState(tl,'ripe');}
    cool-=dt;if(working&&cool<=0&&aimTarget&&!placing){doWork();cool=CFG.actCooldown;}
    if(swingT>0){swingT-=dt;vm.arm.rotation.x=-Math.sin((1-swingT/0.28)*Math.PI)*1.25;}else vm.arm.rotation.x+=(0-vm.arm.rotation.x)*0.2;
    const spd=(keys['w']||keys['a']||keys['s']||keys['d'])?1:0;bob+=dt*STYLE.view.bobSpeed*spd;const wave=Math.sin(bob)*spd;
    // quieto no significa congelado: el viejo respira y la mano sube y baja
    const breath=Math.sin(t*STYLE.view.breathSpeed)*(1-spd);
    vm.root.position.y=-0.54+wave*STYLE.view.bobAmount+breath*STYLE.view.breathAmount;
    vm.root.position.x=0.32+Math.cos(bob*0.5)*STYLE.view.swayAmount*spd;
    vm.root.rotation.z=breath*STYLE.view.breathTilt;
    camera.position.y=CFG.eye+wave*STYLE.view.cameraBob+breath*STYLE.view.breathAmount*0.5;
    for(const m of machines){if(m.mesh.userData.spin&&m.working)m.mesh.userData.spin.rotation[m.mesh.userData.spinAxis]+=dt*(m.type==='harvester'?4:2.2);
      if(m.light)m.light.intensity=m.working?STYLE.forge.intensity*(1+Math.sin(t*14+m.i)*0.15):STYLE.forge.idle;}
    acc+=dt;while(acc>=tickLen()){acc-=tickLen();machineTick();}
    ageLeft-=dt;if(ageLeft<=0){ageLeft=0;endGame();}
    if(quota){quotaTimer-=dt;if(quotaTimer<=0)resolveQuota(false);}
    aim();setMachineSound(anyMachineWorking);updateHoldDelete(dt);}
  updateSmoke(dt);updateBelts(dt);burst.update(dt);
  const clock=now/1000;wind.update(clock);
  for(const tc of torches)tc.update(clock);
  for(const a of ambience)a.update(clock,dt);
  village.update(clock);herd.update(dt,clock,camera);critters.update(dt,clock,camera);
  if(Math.abs(shownCoins-coins)>0.5)shownCoins+=(coins-shownCoins)*Math.min(1,dt*6);else shownCoins=coins;
  updateAudio(dt);syncHUD();composer.render();requestAnimationFrame(loop);}
function growTime(){return CFG.growTime/(1+0.30*up.abono);}
function tickLen(){return CFG.tick/Math.pow(1.20,up.steam);}
function playerSpeed(){return CFG.speed*(1+0.2*up.boots);}
function millRate(){return CFG.millRate+up.millgear;}
function bakeRate(){return CFG.bakeRate+up.oven;}
/* Rendimiento de la máquina apuntada. La trilladora está limitada por lo que
   tarda el trigo en madurar; molino y panadería dan su capacidad máxima. */
function machineRate(m){
  if(m.type==='harvester'){let n=0;
    for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const t=tileAt(m.i+di,m.j+dj);
      if(t&&!(machineAt(t.i,t.j)&&!(di===0&&dj===0)))n++;}
    return {n:Math.round(n*(1+up.scythe)*60/growTime()),unit:"trigo/min"};}
  if(m.type==='mill')return {n:Math.round(millRate()*60/tickLen()),unit:"harina/min máx"};
  return {n:Math.round(bakeRate()*60/tickLen()),unit:"pan/min máx"};}
function sweepR(){return 1+up.sweep;}                 // radio del barrido manual
function tillLevel(){return 1+up.tool;}               // dureza máx que rotura la herramienta (tras el regalo)
function canTill(t){return kingTool?(t.hardness<=tillLevel()):(t.hardness===0);}
function tillCost(t){return kingTool?0:CFG.treatCost;}

function machineTick(){anyMachineWorking=false;
  for(const m of machines){m.working=false;
    if(m.type==='harvester'){for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
      const t=tileAt(m.i+di,m.j+dj);if(!t||(machineAt(t.i,t.j)&&!(di===0&&dj===0)))continue;
      if(t.state==='ripe'){stock.wheat+=1+up.scythe;setState(t,'growing');m.working=true;}
      else if(t.state==='tilled'){setState(t,'growing');m.working=true;}}}}
  const mills=machines.filter(m=>m.type==='mill'),bakes=machines.filter(m=>m.type==='bakery');
  let toF=Math.min(stock.wheat,mills.length*millRate());stock.wheat-=toF;stock.flour+=toF;if(toF>0)mills.forEach(m=>m.working=true);
  let toB=Math.min(stock.flour,bakes.length*bakeRate());stock.flour-=toB;stock.bread+=toB;if(toB>0)bakes.forEach(m=>m.working=true);
  for(const m of machines)if(m.working)anyMachineWorking=true;
  sellAll();}
function sellAll(){const w=stock.wheat;let gain=Math.round((stock.wheat*CFG.price.wheat+stock.flour*CFG.price.flour+stock.bread*CFG.price.bread)*(1+0.30*up.cart));
  if(gain>0){coins+=gain;floatMoney(gain);}
  if(quota&&w>0){quotaProg+=w;bossHit(w);if(quotaProg>=quota.need)resolveQuota(true);}
  stock.wheat=0;stock.flour=0;stock.bread=0;}

/* ---- cuotas ---- */
function nextQuota(){quotaIdx++;if(quotaIdx>=CFG.quotas.length){quota=null;letterOpen=false;letter.classList.remove('show');boss.classList.remove('show');return;}
  quota=CFG.quotas[quotaIdx];quotaTimer=quota.time;quotaProg=0;ltT.textContent="Carta del Rey";
  bossT.textContent="ENTREGA AL REY "+(ROMAN[quotaIdx]||quotaIdx+1);
  boss.classList.remove('critical');boss.classList.add('show');
  ltGoal.innerHTML="Entrega "+quota.need+" de trigo en "+quota.time+"s · te paga "+coinTag(quota.pay);
  ltB.textContent=["El reino tiene hambre, viejo. Mándame trigo — crudo, no tus panes de lujo.","Otra vez, y más. Mi gente come como caballos.","Última vez que te lo pido bonito: cumple, o vas a ver lo que les pasa a los que no.","Nada mal para un campesino. No te acostumbres a mi paciencia.","El reino entero depende de un viejo. Qué cosas."][Math.min(quotaIdx,4)];
  openLetter();}
/* La carta para el juego y hay que cerrarla: es donde te dan el objetivo.
   Si hay otro panel abierto espera su turno — nunca se pisan dos modales. */
function openLetter(){
  if(catalogOpen||storyOpen||choiceOpen||tutorialOpen){setTimeout(openLetter,1200);return;}
  letterOpen=true;playing=false;working=false;document.exitPointerLock();
  letter.classList.add('show');sfx('letter');}
function resolveQuota(met){if(met){coins+=quota.pay;floatMoney(quota.pay);flash("¡Entrega cumplida! "+coinTag("+"+quota.pay));sfx('fanfare');
    // cada cuota cumplida paga una mejora a elegir; si toca relato, va después
    if(quota.gift&&!giftShown){giftShown=true;pendingChoice=true;setTimeout(showGift,800);}
    else setTimeout(offerUpgrades,900);}else{flash("Se acabó el tiempo… el Rey no está contento.");sfx('low');}
  quota=null;boss.classList.remove('show','critical');letterOpen=false;letter.classList.remove('show');setTimeout(nextQuota,3200);}
/* Golpe visual cada vez que entra trigo en la cuota. */
function bossHit(n){boss.classList.remove('hit');void boss.offsetWidth;boss.classList.add('hit');floatText(bossNum,'+'+n);}
function showGift(){kingTool=true;buildShops();
  openStory("Un regalo con sangre","El mensajero del Rey llega pálido: “Colgaron al granjero de la colina por no cumplir sus entregas.” Antes de irse te deja una herramienta de hierro en las manos. “El Rey premia al que produce. Con esto vas a poder arar la tierra dura — y si la refuerzas, hasta la más pedregosa. Úsala… o el próximo eres tú.”");}

/* =========================== JUGADOR / TRABAJO =========================== */
function movePlayer(dt){const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();
  const r=new THREE.Vector3().crossVectors(f,camera.up).normalize(),mv=new THREE.Vector3();
  if(keys['w'])mv.add(f);if(keys['s'])mv.sub(f);if(keys['d'])mv.add(r);if(keys['a'])mv.sub(r);
  if(mv.lengthSq()>0){mv.normalize().multiplyScalar(playerSpeed()*dt);camera.position.add(mv);
    camera.position.x=Math.max(-WALK_LIMIT,Math.min(WALK_LIMIT,camera.position.x));
    camera.position.z=Math.max(-FARM_HALF-4,Math.min(WALK_LIMIT,camera.position.z));
    obstacles.push(camera.position,PLAYER_RADIUS);}}

let aimTarget=null,aimMachine=null;
function coverageFor(type,t){if(type==='harvester'){const a=[];for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const n=tileAt(t.i+di,t.j+dj);if(n)a.push({i:n.i,j:n.j,c:PALETTE.preview});}return a;}
  if(type==='bakery'){const a=[];for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=machineAt(t.i+di,t.j+dj);if(m&&m.type==='mill')a.push({i:t.i+di,j:t.j+dj,c:PALETTE.oven});}return a;}
  return [];}
function showCoverage(list){let k=0;for(;k<list.length&&k<covQuads.length;k++){const q=covQuads[k];const[x,z]=worldXZ(list[k].i,list[k].j);q.position.set(x,0.15,z);q.material.color.setHex(list[k].c);q.visible=true;}
  for(;k<covQuads.length;k++)covQuads[k].visible=false;}
function hideCoverage(){for(const q of covQuads)q.visible=false;}
function canPlace(type,t){if(machineAt(t.i,t.j))return false;
  if(type==='bakery')return !!orthoMill(t.i,t.j); // recibe input; no necesita tierra arada debajo
  return (t.state==='tilled'||t.state==='growing'||t.state==='ripe');}

function aim(){raycaster.setFromCamera({x:0,y:0},camera);
  const hits=raycaster.intersectObjects(tiles.map(t=>t.mesh).concat(machineMeshes));
  const hit=hits.find(h=>h.distance<=CFG.reach);aimTarget=null;aimMachine=null;
  const insEl=document.getElementById('inspect');
  if(placing){const th=hits.find(h=>h.distance<=CFG.reach&&h.object.userData.tile);
    if(th){const t=th.object.userData.tile,[x,z]=worldXZ(t.i,t.j);ghost.position.set(x,0,z);ghost.rotation.y=placeRot;ghost.visible=true;const ok=canPlace(placing,t);
      ghost.traverse(o=>{if(o.isMesh)o.material.color.setHex(ok?PALETTE.place:PALETTE.reject);});
      showCoverage(coverageFor(placing,t));
      setPrompt(ok?"Clic: poner aquí · rueda: girar · clic derecho: cancelar":(placing==='bakery'?"La panadería tiene que ir pegada a un molino":"Sólo cabe en tierra arada y libre"));
    }else{ghost.visible=false;hideCoverage();setPrompt("Busca dónde ponerla · rueda: girar");}
    hi.visible=false;insEl.classList.remove('show');setCursor(null);document.getElementById('tool').className='mono';return;}
  hideCoverage();
  // los bichos con nombre ganan si están más cerca que la parcela apuntada
  const critterHit=raycaster.intersectObjects(critters.meshes).find(h=>h.distance<=CRITTER_REACH);
  if(critterHit&&(!hit||critterHit.distance<hit.distance)){
    hi.visible=false;insEl.classList.remove('show');
    setPrompt(critterHit.object.userData.critter,'name');setCursor('hand','gold');
    document.getElementById('tool').className='mono';return;}
  if(hit&&hit.object.userData.machine){aimMachine=hit.object.userData.machine;hi.visible=false;setPrompt("Mantén clic derecho: desarmar y recuperar "+coinTag(Math.round(CFG.mach[aimMachine.type]*CFG.refund))+"   ·   clic de rueda: comprar otra igual");
    setCursor('trash-2','red');document.getElementById('tool').className='mono';
    insName.textContent={harvester:"Cosechadora a vapor",mill:"Molino de vapor",bakery:"Panadería"}[aimMachine.type];
    insDesc.textContent={harvester:"Recoge el trigo maduro de su cuadro y de los 8 de alrededor, y vuelve a sembrar. Todo va al depósito.",
      mill:"Agarra el trigo del depósito y lo vuelve harina. No hay que conectarla a nada.",
      bakery:"Vuelve la harina en pan. Saca del depósito; la cinta se lo trae del molino de al lado."}[aimMachine.type];
    const rate=machineRate(aimMachine);
    document.getElementById('insRate').textContent=rate.n;document.getElementById('insUnit').textContent=rate.unit;
    const st=document.getElementById('insSt');st.textContent=aimMachine.working?"Trabajando…":"En espera";st.className="st "+(aimMachine.working?"work":"idle");
    insEl.classList.add('show');return;}
  insEl.classList.remove('show');
  if(hit&&hit.object.userData.tile){aimTarget=hit.object.userData.tile;const[x,z]=worldXZ(aimTarget.i,aimTarget.j);hi.position.set(x,0.13,z);hi.visible=true;
    const p=promptFor(aimTarget);setPrompt(p);
    const act=aimTarget.state; // cursor + tool + coverage de siega
    if(act==='ripe'){setCursor('hand','gold');setTool('scythe');toolPill('hand','Segar');
      showCoverage(sweepCoverage(aimTarget,'ripe'));}
    else if(act==='tilled'){setCursor('sprout','gold');setTool('pouch');toolPill('sprout','Sembrar');showCoverage(sweepCoverage(aimTarget,'tilled'));}
    else if(act==='untreated'){const ok=canTill(aimTarget)&&coins>=tillCost(aimTarget);setCursor('shovel',ok?'gold':'grey');setTool('hoe');toolPill('shovel','Arar');hideCoverage();}
    else{setCursor('hourglass','grey');document.getElementById('tool').className='mono';hideCoverage();}
  }else{hi.visible=false;setPrompt("");setCursor(null);document.getElementById('tool').className='mono';}}
function sweepCoverage(t,state){const a=[],R=sweepR();for(let di=-R;di<=R;di++)for(let dj=-R;dj<=R;dj++){const n=tileAt(t.i+di,t.j+dj);if(n&&n.state===state&&!machineAt(n.i,n.j))a.push({i:n.i,j:n.j,c:state==='ripe'?PALETTE.previewWarm:PALETTE.preview});}return a;}
function toolPill(icon,word){const e=document.getElementById('tool');e.className='mono show';e.innerHTML=svgIcon(icon)+' '+word;}

let curCursor='__init__';
function setCursor(name,color){const key=(name||'')+'|'+(color||'');if(key===curCursor)return;curCursor=key;const el=document.getElementById('crosshair');
  el.classList.remove('gold','red','grey');if(!name){el.classList.add('dot');el.innerHTML='';}else{el.classList.remove('dot');if(color)el.classList.add(color);el.innerHTML=svgIcon(name);}}
const SOIL_NAMES=["tierra blanda","tierra dura","tierra muy dura","tierra extremadamente dura"];
function promptFor(t){if(machineAt(t.i,t.j))return"";
  if(t.state==='ripe')return"Mantén clic: recoger el trigo";
  if(t.state==='tilled')return"Mantén clic: sembrar trigo";
  if(t.state==='growing')return"Creciendo… espera a que esté dorado";
  if(t.state!=='untreated')return"";
  const name=SOIL_NAMES[t.hardness];
  if(!canTill(t))return name+" — te hace falta una herramienta mejor";
  const cost=tillCost(t);
  return"Clic: arar "+name+(cost?" · "+coinTag(cost):" · gratis");}
function setPrompt(s,extra){const e=document.getElementById('prompt');e.innerHTML=s;
  e.className='mono'+(s?' show':'')+(extra?' '+extra:'');}

function doWork(){const t=aimTarget;if(!t)return;swingT=0.28;
  if(t.state==='ripe'){let got=0,R=sweepR();for(let di=-R;di<=R;di++)for(let dj=-R;dj<=R;dj++){const n=tileAt(t.i+di,t.j+dj);if(n&&n.state==='ripe'&&!machineAt(n.i,n.j)){stock.wheat+=1+up.scythe;setState(n,'tilled');got+=1+up.scythe;
      burst.spawn(...worldXYZ(n.i,n.j,0.8),'reap');}}
    if(got){sfx('reap');flash("+"+got+" trigo",.5);}}
  else if(t.state==='tilled'){let n=0,R=sweepR();for(let di=-R;di<=R;di++)for(let dj=-R;dj<=R;dj++){const c=tileAt(t.i+di,t.j+dj);if(c&&c.state==='tilled'&&!machineAt(c.i,c.j)){setState(c,'growing');n++;
      burst.spawn(...worldXYZ(c.i,c.j,0.4),'till',0.7);}}if(n)sfx('plant');}
  else if(t.state==='untreated'){
    if(!canTill(t)){flash(SOIL_NAMES[t.hardness]+" — te hace falta una herramienta mejor",1.1);sfx('low');return;}
    const cost=tillCost(t);
    if(coins>=cost){coins-=cost;setState(t,'tilled');sfx('till');burst.spawn(...worldXYZ(t.i,t.j,0.45),'till',1.2);}else{flash("No te alcanza el oro",.6);sfx('low');}}}

function startPlacing(type){placing=type;buildGhost(type);ghost.rotation.y=placeRot;}
function machineUnderCrosshair(){raycaster.setFromCamera({x:0,y:0},camera);const hits=raycaster.intersectObjects(machineMeshes);const h=hits.find(x=>x.distance<=CFG.reach);return h?h.object.userData.machine:null;}
function updateHoldDelete(dt){const bar=document.getElementById('holdbar');
  if(holdDel.down&&holdDel.machine&&aimMachine===holdDel.machine){holdDel.t+=dt;const k=Math.min(1,holdDel.t/0.45);
    bar.classList.add('show');bar.firstElementChild.style.width=(k*100)+'%';
    if(holdDel.t>=0.45){removeMachine(holdDel.machine);holdDel.down=false;holdDel.machine=null;bar.classList.remove('show');}}
  else{if(holdDel.down&&aimMachine!==holdDel.machine){holdDel.down=false;holdDel.machine=null;}bar.classList.remove('show');bar.firstElementChild.style.width='0%';}}
function buildGhost(type){if(ghost)scene.remove(ghost);ghost=makeMachineMesh(type);
  ghost.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.5;o.castShadow=false;o.userData.machine=undefined;}});ghost.visible=false;scene.add(ghost);}
function tryPlace(){raycaster.setFromCamera({x:0,y:0},camera);const hits=raycaster.intersectObjects(tiles.map(t=>t.mesh));const h=hits.find(x=>x.distance<=CFG.reach);if(!h)return;
  const t=h.object.userData.tile;if(!canPlace(placing,t)){flash(placing==='bakery'?"La panadería va pegada a un molino":"Aquí no se puede",.8);sfx('low');return;}
  const cost=CFG.mach[placing];if(coins<cost){flash("No te alcanza el oro",.7);sfx('low');return;}
  coins-=cost;const rec=placeMachine(placing,t);rec.mesh.rotation.y=placeRot;sfx('build');
  burst.spawn(...worldXYZ(t.i,t.j,1),'ember',1.5);
  if(placing==='harvester'&&machines.filter(m=>m.type==='harvester').length===1)
    openStory("Vapor y descanso","Pusiste tu primera cosechadora. Trabaja sola: recoge el trigo de su cuadro y de los 8 de alrededor, vuelve a sembrar y lo deja todo en el depósito. Los molinos y las panaderías sacan de ese mismo depósito — no hay que conectar nada. La panadería, eso sí, va pegada a un molino.");
  placing=null;ghost.visible=false;hideCoverage();buildShops();}

/* =========================== EVENTOS =========================== */
function addEvents(){addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    const{w,h}=pixelSize();renderer.setSize(w,h,false);composer.setSize(w,h);});
  addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
    if(e.key==='Tab'){e.preventDefault();if(!choiceOpen&&!storyOpen&&!tutorialOpen&&!letterOpen)toggleCatalog();}
    if(e.key==='Escape'){placing=null;ghost&&(ghost.visible=false);hideCoverage();}});
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
  addEventListener('mousemove',e=>{if(document.pointerLockElement!==renderer.domElement)return;yaw-=e.movementX*0.0022;pitch-=e.movementY*0.0022;pitch=Math.max(-1.2,Math.min(1.2,pitch));camera.rotation.y=yaw;camera.rotation.x=pitch;});
  renderer.domElement.addEventListener('mousedown',e=>{if(document.pointerLockElement!==renderer.domElement)return;e.preventDefault();
    if(e.button===2){ // clic derecho: cancelar preview; si no, mantener sobre una máquina para quitarla
      if(placing){placing=null;ghost&&(ghost.visible=false);hideCoverage();return;}
      if(aimMachine){holdDel.down=true;holdDel.machine=aimMachine;holdDel.t=0;}return;}
    if(e.button===1){ // clic central: comprar/duplicar; cambia la selección aunque ya estés colocando otra
      const m=aimMachine||machineUnderCrosshair();
      if(m){const ty=m.type,nm={harvester:'cosechadora',mill:'molino',bakery:'panadería'}[ty];startPlacing(ty);
        if(coins<CFG.mach[ty])flash("Te falta para la "+nm+" · "+coinTag(CFG.mach[ty]),1.4);else flash("Coloca la nueva "+nm,1.1);sfx('open');}return;}
    if(placing){tryPlace();return;}
    if(aimMachine)return; // sobre una máquina, el izquierdo no hace nada (quitar = clic derecho mantenido)
    working=true;cool=0;});
  addEventListener('mouseup',e=>{if(e.button===0)working=false;if(e.button===2)holdDel.down=false;});
  renderer.domElement.addEventListener('wheel',e=>{if(document.pointerLockElement!==renderer.domElement||!placing)return;e.preventDefault();
    placeRot+=(e.deltaY>0?1:-1)*Math.PI/2;if(ghost)ghost.rotation.y=placeRot;},{passive:false});
  renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===renderer.domElement;
    if(locked)beginPlay();
    else{working=false;if(!catalogOpen&&!storyOpen&&!choiceOpen&&!tutorialOpen&&!letterOpen&&!ended){playing=false;showGate(true);}}});
  gate.addEventListener('click',lockPlay);
  document.getElementById('catBtn').addEventListener('click',()=>toggleCatalog());
  document.getElementById('catClose').addEventListener('click',()=>toggleCatalog());
  document.getElementById('ltClose').addEventListener('click',()=>{letterOpen=false;letter.classList.remove('show');lockPlay();});
  document.getElementById('stClose').addEventListener('click',()=>{storyOpen=false;story.classList.remove('show');
    if(pendingChoice){pendingChoice=false;offerUpgrades();}else lockPlay();});
  document.getElementById('muteBtn').addEventListener('click',ev=>{ev.stopPropagation();toggleMute();});}
/* Recorrido de bienvenida: enmarca cada parte del HUD y explica para qué es.
   Sólo la primera vez, y con el juego en pausa. */
const TUTORIAL=[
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
let tutorial=null,tutorialOpen=false,tutorialDone=false;
function runTutorial(){tutorialOpen=true;playing=false;working=false;document.exitPointerLock();tutorial.run(TUTORIAL);}
function finishTutorial(){tutorialOpen=false;lockPlay();
  setTimeout(()=>{if(playing&&!quota)nextQuota();},4000);}
function beginPlay(){playing=true;gate.classList.remove('show');initAudio();
  if(!tutorialDone){tutorialDone=true;runTutorial();return;}
  if(quotaIdx<0)setTimeout(()=>{if(playing&&!quota)nextQuota();},6000);}
/* Si el navegador no concede pointer lock (webviews, iframes), se juega igual
   sin el ratón capturado en vez de quedarse bloqueado en la portada. */
function lockPlay(){if(ended)return;
  try{const req=renderer.domElement.requestPointerLock();if(req&&req.catch)req.catch(beginPlay);}
  catch(e){beginPlay();}}
function showGate(p){gate.querySelector('h1').textContent=p?"En pausa":"El Legado del Viejo";document.getElementById('gateGo').textContent=p?"> Haz clic para volver":"> Haz clic para empezar";gate.classList.add('show');}

/* =========================== CATÁLOGO / UI =========================== */
let catalogOpen=false,storyOpen=false,choiceOpen=false,letterOpen=false,pendingChoice=false;
const gate=document.getElementById('gate'),catalog=document.getElementById('catalog'),story=document.getElementById('story'),letter=document.getElementById('letter');
const ltT=document.getElementById('ltT'),ltB=document.getElementById('ltB'),ltGoal=document.getElementById('ltGoal');
const insName=document.getElementById('insName'),insDesc=document.getElementById('insDesc');
const boss=document.getElementById('boss'),bossT=document.getElementById('bossT'),bossBar=document.getElementById('bossBar'),
      bossNum=document.getElementById('bossNum'),bossClock=document.getElementById('bossClock'),bossTime=document.getElementById('bossTime');
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
const CRITICAL_RATIO=0.25;
function toggleCatalog(){catalogOpen=!catalogOpen;if(catalogOpen){playing=false;working=false;document.exitPointerLock();catalog.classList.add('show');buildShops();sfx('open');}else{catalog.classList.remove('show');lockPlay();}}
function openStory(t,b){storyOpen=true;playing=false;working=false;document.exitPointerLock();document.getElementById('stT').textContent=t;document.getElementById('stB').textContent=b;story.classList.add('show');sfx('open');}

const machShop=document.getElementById('machShop');
/* Las mejoras ya no se compran: el Rey las concede al cumplir cada cuota y el
   jugador elige entre dos al azar. Por eso no llevan precio. */
const upDef={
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
const machDef=[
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
function buildShops(){machShop.innerHTML='';
  for(const it of machDef){const cost=CFG.mach[it.type];const un=it.type==='harvester'?true:it.type==='mill'?machines.some(m=>m.type==='harvester'):machines.some(m=>m.type==='mill');if(!un)continue;
    machShop.appendChild(item(it.ico,it.n,it.d,cost,coins>=cost,()=>{startPlacing(it.type);toggleCatalog();flash(it.hint,2);},
      it.type==='harvester'&&!machines.some(m=>m.type==='harvester'),it.place));}
  lucideAll();}

/* ---- elección de mejora ---- */
const choice=document.getElementById('choice'),choiceRow=document.getElementById('choiceRow');
function upgradeLevel(k){const d=upDef[k];return d.max!==undefined?(up[k]+1)+" / "+d.max:"nivel "+(up[k]+1);}
function availableUpgrades(){return Object.keys(upDef).filter(k=>{const d=upDef[k];
  if(d.needTool&&!kingTool)return false;                 // no se ofrece hasta tener la herramienta
  return d.max===undefined||up[k]<d.max;});}
function pickCard(k){const d=upDef[k],el=document.createElement('div');el.className='pick';
  el.innerHTML=`<span class="ico">${svgIcon(d.ico)}</span><b>${d.n}</b><small>${d.d}</small><span class="lvl">${upgradeLevel(k)}</span>`;
  el.addEventListener('mouseenter',()=>sfx('hover'));
  el.addEventListener('click',()=>{up[k]++;sfx('fanfare');choiceOpen=false;choice.classList.remove('show');
    flash("Mejora: "+d.n,1.8);lockPlay();});
  return el;}
function offerUpgrades(){const pool=availableUpgrades();
  if(!pool.length){lockPlay();return;}
  const picks=[];while(picks.length<2&&pool.length)picks.push(...pool.splice((Math.random()*pool.length)|0,1));
  choiceOpen=true;playing=false;working=false;document.exitPointerLock();
  choiceRow.innerHTML='';for(const k of picks)choiceRow.appendChild(pickCard(k));
  choice.classList.add('show');lucideAll();sfx('open');}
function item(ico,name,desc,price,ok,fn,glow,place){const el=document.createElement('div');el.className='item'+(glow?' glow':'');
  const where=place?`<small class="where">Dónde: ${place}</small>`:'';
  el.innerHTML=`<span class="ico">${svgIcon(ico)}</span><span class="nm"><b>${name}</b><small>${desc}</small>${where}</span><span class="pr">${coinTag(price)}</span>`;
  if(!ok)el.setAttribute('disabled','');else el.addEventListener('click',()=>{sfx('click');fn();});el.addEventListener('mouseenter',()=>{if(ok)sfx('hover');});return el;}

function floatText(anchor,text){const r=anchor.getBoundingClientRect();const el=document.createElement('div');el.className='floatn';
  el.innerHTML=text;el.style.left=(r.left+r.width/2)+'px';el.style.top=r.top+'px';document.body.appendChild(el);
  const start=performance.now();(function anim(t){const k=(t-start)/900;if(k>=1){el.remove();return;}el.style.transform=`translateY(${-30*k}px)`;el.style.opacity=(1-k);requestAnimationFrame(anim);})(start);}
function floatMoney(v){const chip=document.getElementById('chCoins');chip.classList.remove('pop');void chip.offsetWidth;chip.classList.add('pop');
  floatText(chip,coinTag('+'+v));sfx('coin');}
function flash(msg,secs){const f=document.getElementById('flash');f.innerHTML=msg;f.classList.add('show');clearTimeout(flash.t);flash.t=setTimeout(()=>f.classList.remove('show'),(secs||1.3)*1000);}
const tierName=c=>c<CFG.endings.hang.max?"La horca":c<CFG.endings.calm.max?"Vida tranquila":"Tu hijo, Rey";
let shownTier=null,urgeShown=false;
/* Subir de herencia es el hito largo de la partida: se anuncia en el centro,
   no en una esquina donde nadie lo vería. */
function celebrateTier(name){const el=document.getElementById('tierUp');
  document.getElementById('tierUpName').textContent=name;
  el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx('fanfare');}
function syncHUD(){document.getElementById('hCoins').textContent=Math.floor(shownCoins);
  document.querySelector('#agebar>i').style.width=Math.max(0,ageLeft/CFG.ageSeconds*100)+'%';
  const c=Math.floor(coins),tier=tierName(c);document.getElementById('tier').textContent="Herencia: "+tier;
  if(shownTier===null)shownTier=tier;else if(tier!==shownTier){shownTier=tier;celebrateTier(tier);}
  const needsFirst=!machines.some(m=>m.type==='harvester')&&coins>=CFG.mach.harvester;
  document.getElementById('catBtn').classList.toggle('urge',needsFirst);
  if(needsFirst&&!urgeShown){urgeShown=true;flash("Ya te alcanza para tu primera cosechadora · pulsa Tab",3.5);}
  if(!quota)return;
  bossBar.style.width=Math.min(100,quotaProg/quota.need*100)+"%";
  bossNum.textContent=quotaProg+" / "+quota.need+" trigo";
  const left=quotaTimer/quota.time;bossClock.textContent=Math.max(0,Math.ceil(quotaTimer))+"s";
  bossTime.style.width=Math.max(0,left*100)+"%";
  boss.classList.toggle('critical',left<CRITICAL_RATIO);}
function endGame(){ended=true;playing=false;document.exitPointerLock();stopMachineSound();const c=Math.floor(coins);
  const e=c<CFG.endings.hang.max?CFG.endings.hang:c<CFG.endings.calm.max?CFG.endings.calm:CFG.endings.king;
  document.getElementById('edT').textContent=e.t;document.getElementById('edB').textContent=e.b;document.getElementById('edN').innerHTML="Herencia final: "+coinTag(c);
  document.getElementById('end').classList.add('show');sfx(c<CFG.endings.hang.max?'low':'fanfare');}

export function startGame(){ init(); }
