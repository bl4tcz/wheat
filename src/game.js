import * as THREE from 'three';
import { initAudio, updateAudio, setMachineSound, stopMachineSound, sfx } from './audio.js';
import { CFG, FARM_HALF, WALK_LIMIT, SPAWN, LAKES, TERRAIN, PLAYER_RADIUS } from './config.js';
import { STYLE } from './style/settings.js';
import { PALETTE } from './style/palette.js';
import { createPixelRenderer } from './render/pixel-renderer.js';
import { createPostStack } from './render/post-stack.js';
import { pixelSize } from './render/pixel-size.js';
import { nightSkyTexture } from './sky/night-sky.js';
import { createStarField } from './sky/star-field.js';
import { createMoon } from './sky/moon.js';
import { createShootingStars } from './sky/shooting-stars.js';
import { buildNightRig } from './lighting/night-rig.js';
import { createBurstPool } from './vfx/burst-pool.js';
import { createSmokeField } from './vfx/smoke.js';
import { createTerrain } from './world/terrain.js';
import { grassGround } from './art/ground-art.js';
import { createWind } from './world/wind.js';
import { createObstacles } from './world/obstacles.js';
import { createFarm, worldXZ, worldXYZ } from './world/farm.js';
import { createScenery, createGroundMarks, terrainFlatness } from './world/scenery.js';
import { createClouds } from './sky/clouds.js';
import { createBelts } from './world/belt.js';
import { makeMachineMesh } from './world/machine-mesh.js';
import { createMachines } from './game/machines.js';
import { createAiming } from './game/aiming.js';
import { MACHINE_NAMES, SOIL_NAMES, STORIES } from './game/definitions.js';
import { growTime, tickLen, playerSpeed, sweepRadius, harvestYield, canTill, tillCost, sellValue } from './game/rates.js';
import { buildViewmodel } from './view/viewmodel.js';
import { svgIcon, coinTag } from './ui/icons.js';
import { flash, floatMoney } from './ui/hud.js';
import { createStatus } from './ui/status.js';
import { createPanels } from './ui/panels.js';
import { exposeHarness } from './harness.js';

/* =====================================================================
   EL LEGADO DEL VIEJO — bucle y jugabilidad.
   Los números de partida están en config.js, los visuales en style/, y cada
   sistema (granja, máquinas, paisaje, HUD) en su módulo.
   ===================================================================== */

let scene,camera,renderer,composer,burst,wind,terrain,village,herd,critters;
let farm,machines,smoke,belts,marks,vm,aiming,status,panels,torches=[];
const ambience=[];                         // todo lo que sólo necesita el reloj
const obstacles=createObstacles();       // nada se atraviesa: casa, pozo, máquinas
const groundY=(x,z)=>terrain.heightAt(x,z);
let ghost=null;
let coins=0,shownCoins=0;
const stock={wheat:0,flour:0,bread:0};   // depósito común: todas las máquinas sacan y dejan aquí
let ageLeft=CFG.ageSeconds,playing=false,ended=false,kingTool=false,giftShown=false;
let placing=null,placeRot=0;
const holdDel={down:false,machine:null,t:0};
const up={scythe:0,sweep:0,abono:0,boots:0,cart:0,millgear:0,oven:0,steam:0,tool:0};
let acc=0,quotaIdx=-1,quota=null,quotaTimer=0,quotaProg=0;
const keys={};
let yaw=0,pitch=0,working=false,cool=0,bob=0,swingT=0,anyMachineWorking=false;
let aimTarget=null,aimMachine=null;

/* =========================== INIT =========================== */
function init(){
  scene=new THREE.Scene();scene.fog=new THREE.Fog(PALETTE.night,STYLE.night.fogNear,STYLE.night.fogFar);
  camera=new THREE.PerspectiveCamera(STYLE.render.fov,innerWidth/innerHeight,STYLE.render.near,STYLE.render.far);
  camera.rotation.order='YXZ';camera.position.set(SPAWN.x,CFG.eye,SPAWN.z);
  yaw=SPAWN.yaw;camera.rotation.y=yaw;scene.add(camera);
  renderer=createPixelRenderer();document.body.appendChild(renderer.domElement);
  wind=createWind();
  const rig=buildNightRig(scene);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(220,24,16),
    new THREE.MeshBasicMaterial({map:nightSkyTexture(),side:THREE.BackSide,fog:false})));
  const stars=createStarField();scene.add(stars.points);
  ambience.push(stars,createMoon(scene,rig.moon),createShootingStars(scene),createClouds(scene));
  // el terreno no recibe sombra a propósito: queda fuera del área del mapa de
  // sombra y sólo produciría artefactos
  terrain=createTerrain(scene,{...TERRAIN,flatness:terrainFlatness,carve:LAKES,
    map:grassGround(100),color:PALETTE.moss});
  farm=createFarm(scene,wind);
  smoke=createSmokeField(scene);
  belts=createBelts(scene,worldXZ);
  burst=createBurstPool(scene);
  const scenery=createScenery(scene,{wind,groundY,obstacles,smoke});
  ({village,herd,critters,torches}=scenery);ambience.push(...scenery.ambience);
  machines=createMachines({scene,farm,obstacles,smoke,belts,burst});
  marks=createGroundMarks(scene);
  vm=buildViewmodel(camera);
  aiming=createAiming({camera,farm,machines,critters,marks,vm});
  composer=createPostStack(renderer,scene,camera);
  status=createStatus();
  panels=createPanels({pause:pauseForPanel,resume:lockPlay,onTutorialEnd:finishTutorial,
    onPickMachine:startPlacing});
  addEvents();buildShops();
  document.getElementById('seal').innerHTML=svgIcon('crown');
  document.getElementById('loading').style.display='none';panels.showGate(false);
  /* Los atajos de prueba sólo existen si se piden con ?harness=1: la partida
     que juega la gente no lleva ni ventana de diagnóstico ni trampas. */
  if(location.search.includes('harness'))exposeHarness({renderer,scene,
    state:()=>({playing,ended,tutorialOpen:panels.open.tutorial,catalogOpen:panels.open.catalog,
      letterOpen:panels.open.letter,coins,ageLeft,machines:machines.list.length,
      placing,aimingTile:Boolean(aimTarget),aimingMachine:Boolean(aimMachine),
      aimingState:aimTarget?aimTarget.state:null}),
    debug:{addCoins(n){coins+=n;buildShops();},
      /* Deja al viejo mirando una parcela blanda sin arar, que es donde
         empieza todo lo interesante: caminar hasta ahí a mano haría la
         prueba dependiente de la velocidad del paso. */
      focusFarm(){camera.position.set(0,CFG.eye,9.4);yaw=0;pitch=-0.55;
        camera.rotation.set(pitch,yaw,0);}}});
  requestAnimationFrame(loop);
}

/* =========================== LOOP =========================== */
function loop(now){const dt=Math.min(0.05,(now-(loop.last||now))/1000);loop.last=now;
  const clock=now/1000;
  if(playing&&!ended){movePlayer(dt);
    // el balanceo del trigo lo hace el shader de viento, no la CPU
    for(const t of farm.tiles)if(t.state==='growing'){t.grow+=dt;farm.setGrow(t,Math.min(1,t.grow/growTime(up)));
      if(t.grow>=growTime(up))farm.setState(t,'ripe');}
    cool-=dt;if(working&&cool<=0&&aimTarget&&!placing){doWork();cool=CFG.actCooldown;}
    if(swingT>0){swingT-=dt;vm.arm.rotation.x=-Math.sin((1-swingT/0.28)*Math.PI)*1.25;}
    else vm.arm.rotation.x+=(0-vm.arm.rotation.x)*0.2;
    const spd=(keys['w']||keys['a']||keys['s']||keys['d'])?1:0;bob+=dt*STYLE.view.bobSpeed*spd;
    const wave=Math.sin(bob)*spd;
    // quieto no significa congelado: el viejo respira y la mano sube y baja
    const breath=Math.sin(clock*STYLE.view.breathSpeed)*(1-spd);
    vm.root.position.y=-0.54+wave*STYLE.view.bobAmount+breath*STYLE.view.breathAmount;
    vm.root.position.x=0.32+Math.cos(bob*0.5)*STYLE.view.swayAmount*spd;
    vm.root.rotation.z=breath*STYLE.view.breathTilt;
    camera.position.y=CFG.eye+wave*STYLE.view.cameraBob+breath*STYLE.view.breathAmount*0.5;
    machines.animate(dt,clock);
    acc+=dt;while(acc>=tickLen(up)){acc-=tickLen(up);machineTick();}
    ageLeft-=dt;if(ageLeft<=0){ageLeft=0;endGame();}
    if(quota){quotaTimer-=dt;if(quotaTimer<=0)resolveQuota(false);}
    ({target:aimTarget,machine:aimMachine}=aiming.update({placing,ghost,placeRot,up,coins,kingTool}));
    setMachineSound(anyMachineWorking);updateHoldDelete(dt);}
  smoke.update(dt);belts.update(dt,machines.list);burst.update(dt);
  wind.update(clock);
  for(const tc of torches)tc.update(clock);
  for(const a of ambience)a.update(clock,dt);
  village.update(clock);herd.update(dt,clock,camera);critters.update(dt,clock,camera);
  if(Math.abs(shownCoins-coins)>0.5)shownCoins+=(coins-shownCoins)*Math.min(1,dt*6);else shownCoins=coins;
  updateAudio(dt);syncHUD();composer.render();requestAnimationFrame(loop);}

/* =========================== ECONOMÍA =========================== */
function machineTick(){anyMachineWorking=machines.tick(stock,up);sellAll();}
/* Lo producido se vende solo: el jugador no tiene que llevar nada a ningún
   lado. El trigo crudo es además lo único que cuenta para la entrega al Rey. */
function sellAll(){const wheat=stock.wheat,gain=sellValue(stock,up);
  if(gain>0){coins+=gain;floatMoney(gain);}
  if(quota&&wheat>0){quotaProg+=wheat;status.quotaHit(wheat);if(quotaProg>=quota.need)resolveQuota(true);}
  stock.wheat=0;stock.flour=0;stock.bread=0;}

/* ---- entregas al Rey ---- */
function nextQuota(){quotaIdx++;
  if(quotaIdx>=CFG.quotas.length){quota=null;panels.closeLetter();status.quotaEnded();return;}
  quota=CFG.quotas[quotaIdx];quotaTimer=quota.time;quotaProg=0;
  status.quotaStarted(quotaIdx);panels.openLetter(quota,quotaIdx);}
function resolveQuota(met){
  if(met){coins+=quota.pay;floatMoney(quota.pay);flash("¡Entrega cumplida! "+coinTag("+"+quota.pay));sfx('fanfare');
    // cada entrega cumplida paga una mejora a elegir; si toca relato, va después
    if(quota.gift&&!giftShown){giftShown=true;panels.queueChoiceAfterStory();setTimeout(showGift,800);}
    else setTimeout(()=>panels.offerUpgrades(up,kingTool),900);}
  else{flash("Se acabó el tiempo… el Rey no está contento.");sfx('low');}
  quota=null;status.quotaEnded();panels.closeLetter();setTimeout(nextQuota,3200);}
function showGift(){kingTool=true;buildShops();panels.openStory(STORIES.gift.t,STORIES.gift.b);}

/* =========================== JUGADOR / TRABAJO =========================== */
function movePlayer(dt){const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();
  const r=new THREE.Vector3().crossVectors(f,camera.up).normalize(),mv=new THREE.Vector3();
  if(keys['w'])mv.add(f);if(keys['s'])mv.sub(f);if(keys['d'])mv.add(r);if(keys['a'])mv.sub(r);
  if(mv.lengthSq()>0){mv.normalize().multiplyScalar(playerSpeed(up)*dt);camera.position.add(mv);
    camera.position.x=Math.max(-WALK_LIMIT,Math.min(WALK_LIMIT,camera.position.x));
    camera.position.z=Math.max(-FARM_HALF-4,Math.min(WALK_LIMIT,camera.position.z));
    obstacles.push(camera.position,PLAYER_RADIUS);}}

/* Un clic trabaja el cuadro apuntado y todos los de su alrededor que estén
   igual: es lo que mejora el "Brazo largo". */
function doWork(){const t=aimTarget;if(!t)return;swingT=0.28;const R=sweepRadius(up);
  if(t.state==='ripe'){let got=0;
    for(let di=-R;di<=R;di++)for(let dj=-R;dj<=R;dj++){const n=farm.tileAt(t.i+di,t.j+dj);
      if(!n||n.state!=='ripe'||machines.at(n.i,n.j))continue;
      stock.wheat+=harvestYield(up);got+=harvestYield(up);farm.setState(n,'tilled');
      burst.spawn(...worldXYZ(n.i,n.j,0.8),'reap');}
    if(got){sfx('reap');flash("+"+got+" trigo",.5);}return;}
  if(t.state==='tilled'){let n=0;
    for(let di=-R;di<=R;di++)for(let dj=-R;dj<=R;dj++){const c=farm.tileAt(t.i+di,t.j+dj);
      if(!c||c.state!=='tilled'||machines.at(c.i,c.j))continue;
      farm.setState(c,'growing');n++;burst.spawn(...worldXYZ(c.i,c.j,0.4),'till',0.7);}
    if(n)sfx('plant');return;}
  if(t.state==='untreated'){
    if(!canTill(t,up,kingTool)){flash(SOIL_NAMES[t.hardness]+" — te hace falta una herramienta mejor",1.1);sfx('low');return;}
    const cost=tillCost(kingTool);
    if(coins<cost){flash("No te alcanza el oro",.6);sfx('low');return;}
    coins-=cost;farm.setState(t,'tilled');sfx('till');burst.spawn(...worldXYZ(t.i,t.j,0.45),'till',1.2);}}

/* ---- colocar y quitar máquinas ---- */
function startPlacing(type){placing=type;buildGhost(type);ghost.rotation.y=placeRot;}
function buildGhost(type){if(ghost)scene.remove(ghost);ghost=makeMachineMesh(type);
  ghost.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.5;
    o.castShadow=false;o.userData.machine=undefined;}});
  ghost.visible=false;scene.add(ghost);}
function tryPlace(){const t=aiming.tileUnderCrosshair();
  if(!t)return;
  if(!machines.canPlace(placing,t)){
    flash(placing==='bakery'?"La panadería va pegada a un molino":"Aquí no se puede",.8);sfx('low');return;}
  const cost=CFG.mach[placing];
  if(coins<cost){flash("No te alcanza el oro",.7);sfx('low');return;}
  coins-=cost;machines.place(placing,t,placeRot);sfx('build');
  burst.spawn(...worldXYZ(t.i,t.j,1),'ember',1.5);
  if(placing==='harvester'&&machines.count('harvester')===1)
    panels.openStory(STORIES.firstHarvester.t,STORIES.firstHarvester.b);
  placing=null;ghost.visible=false;aiming.hideCoverage();buildShops();}
/* Quitar cuesta mantener el clic derecho: así no se desarma nada sin querer. */
function updateHoldDelete(dt){const bar=document.getElementById('holdbar');
  if(holdDel.down&&holdDel.machine&&aimMachine===holdDel.machine){holdDel.t+=dt;
    bar.classList.add('show');bar.firstElementChild.style.width=(Math.min(1,holdDel.t/0.45)*100)+'%';
    if(holdDel.t>=0.45){const back=machines.remove(holdDel.machine);
      coins+=back;floatMoney(back);flash("Máquina desarmada · recuperas "+coinTag(back),1.2);buildShops();
      holdDel.down=false;holdDel.machine=null;bar.classList.remove('show');}
    return;}
  if(holdDel.down&&aimMachine!==holdDel.machine){holdDel.down=false;holdDel.machine=null;}
  bar.classList.remove('show');bar.firstElementChild.style.width='0%';}

/* =========================== EVENTOS =========================== */
function addEvents(){
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    const{w,h}=pixelSize();renderer.setSize(w,h,false);composer.setSize(w,h);});
  addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
    if(e.key==='Tab'){e.preventDefault();if(!panels.blocking())panels.toggleCatalog(shopState());}
    if(e.key==='Escape'){placing=null;ghost&&(ghost.visible=false);aiming.hideCoverage();}});
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
  addEventListener('mousemove',e=>{if(document.pointerLockElement!==renderer.domElement)return;
    yaw-=e.movementX*0.0022;pitch-=e.movementY*0.0022;pitch=Math.max(-1.2,Math.min(1.2,pitch));
    camera.rotation.y=yaw;camera.rotation.x=pitch;});
  renderer.domElement.addEventListener('mousedown',e=>{
    if(document.pointerLockElement!==renderer.domElement)return;e.preventDefault();
    if(e.button===2){ // clic derecho: cancelar preview; si no, mantener sobre una máquina para quitarla
      if(placing){placing=null;ghost&&(ghost.visible=false);aiming.hideCoverage();return;}
      if(aimMachine){holdDel.down=true;holdDel.machine=aimMachine;holdDel.t=0;}return;}
    if(e.button===1){ // clic central: comprar otra igual, aunque ya estés colocando otra
      const m=aimMachine||aiming.machineUnderCrosshair();
      if(m){startPlacing(m.type);
        if(coins<CFG.mach[m.type])flash("Te falta para la "+MACHINE_NAMES[m.type]+" · "+coinTag(CFG.mach[m.type]),1.4);
        else flash("Coloca la nueva "+MACHINE_NAMES[m.type],1.1);
        sfx('open');}return;}
    if(placing){tryPlace();return;}
    if(aimMachine)return; // sobre una máquina el izquierdo no hace nada (quitar = derecho mantenido)
    working=true;cool=0;});
  addEventListener('mouseup',e=>{if(e.button===0)working=false;if(e.button===2)holdDel.down=false;});
  renderer.domElement.addEventListener('wheel',e=>{
    if(document.pointerLockElement!==renderer.domElement||!placing)return;e.preventDefault();
    placeRot+=(e.deltaY>0?1:-1)*Math.PI/2;if(ghost)ghost.rotation.y=placeRot;},{passive:false});
  renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement===renderer.domElement){beginPlay();return;}
    working=false;
    if(!panels.anyOpen()&&!ended){playing=false;panels.showGate(true);}});
  panels.bindButtons({onGateClick:lockPlay,shopState,onChoiceAfterStory:()=>panels.offerUpgrades(up,kingTool)});}

/* =========================== PARTIDA =========================== */
let tutorialDone=false;
const shopState=()=>({coins,count:machines.count});
const buildShops=()=>panels.buildShop(shopState());
const pauseForPanel=()=>{playing=false;working=false;document.exitPointerLock();};

function finishTutorial(){lockPlay();setTimeout(()=>{if(playing&&!quota)nextQuota();},4000);}
function beginPlay(){playing=true;panels.hideGate();initAudio();
  if(!tutorialDone){tutorialDone=true;panels.runTutorial();return;}
  if(quotaIdx<0)setTimeout(()=>{if(playing&&!quota)nextQuota();},6000);}
/* Si el navegador no concede pointer lock (webviews, iframes), se juega igual
   sin el ratón capturado en vez de quedarse bloqueado en la portada. */
function lockPlay(){if(ended)return;
  try{const req=renderer.domElement.requestPointerLock();if(req&&req.catch)req.catch(beginPlay);}
  catch(e){beginPlay();}}

function syncHUD(){status.sync({shownCoins,coins,ageLeft,hasHarvester:machines.count('harvester')>0,
  quota,quotaProg,quotaTimer});}
function endGame(){ended=true;playing=false;document.exitPointerLock();stopMachineSound();
  status.showEnding(coins);}

export function startGame(){ init(); }
