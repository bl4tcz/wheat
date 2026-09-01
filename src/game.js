import * as THREE from 'three';
import { initAudio, updateAudio, setMachineSound, sfx } from './audio.js';
import { CFG, FARM_HALF, WALK_LIMIT, SPAWN, LAKES, TERRAIN, PLAYER_RADIUS, CARRETA_INICIAL, MERCADO, VENTA_MAPA } from './config.js';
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
import { createMercado } from './world/mercado-mesh.js';
import { createDuendes } from './world/duendes.js';
import { createWind } from './world/wind.js';
import { createObstacles } from './world/obstacles.js';
import { createFarm } from './world/farm.js';
import { createScenery, createGroundMarks, terrainFlatness } from './world/scenery.js';
import { createClouds } from './sky/clouds.js';
import { createMachines, PIEZAS_CINTA } from './game/machines.js';
import { createVenta } from './game/venta.js';
import { createAcarreo } from './game/acarreo.js';
import { createAiming } from './game/aiming.js';
import { createTrabajo } from './game/trabajo.js';
import { createColocar } from './game/colocar.js';
import { STORIES } from './game/definitions.js';
import { growTime, tickLen, playerSpeed, cargaValue, avanceCuota } from './game/rates.js';
import { buildViewmodel } from './view/viewmodel.js';
import { createViewAnimator } from './view/animator.js';
import { svgIcon, coinTag } from './ui/icons.js';
import { flash, floatMoney } from './ui/hud.js';
import { createStatus } from './ui/status.js';
import { createPanels } from './ui/panels.js';
import { exposeHarness } from './harness.js';
import { createHarnessDebug } from './harness-debug.js';
import { createAutoguardado } from './game/autoguardado.js';

/* =====================================================================
   EL LEGADO DEL VIEJO — bucle y jugabilidad.
   Los números de partida están en config.js, los visuales en style/, y cada
   sistema (granja, máquinas, paisaje, HUD) en su módulo.
   ===================================================================== */

let scene,camera,renderer,composer,burst,wind,terrain,village,herd,critters;
let farm,machines,smoke,marks,vm,vmAnim,aiming,trabajo,colocar,status,panels,torches=[],mercado,venta,duendes,guardado;
const ambience=[];                         // todo lo que sólo necesita el reloj
const obstacles=createObstacles();       // nada se atraviesa: casa, pozo, máquinas
const groundY=(x,z)=>terrain.heightAt(x,z);
let coins=0,shownCoins=0,lineaShown=false,onboarding=false;
const manos=createAcarreo();             // no hay depósito: lo que no viaja en cinta se lleva encima
let playing=false,kingTool=false,giftShown=false;
/* La pausa congela al jugador, no a la granja (historia 26): simulando se
   enciende con el primer clic en la portada y ya no se apaga. Antes de ese
   clic el mundo espera: una partida restaurada arranca como quedó. */
let simulando=false;
const holdDel={down:false,machine:null,t:0};
let acc=0,quotaIdx=-1,quota=null,quotaProg=0;
const keys={};
let yaw=0,pitch=0,working=false,cool=0,anyMachineWorking=false;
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
  burst=createBurstPool(scene);
  const scenery=createScenery(scene,{wind,groundY,obstacles,smoke});
  ({village,herd,critters,torches}=scenery);ambience.push(...scenery.ambience);
  machines=createMachines({scene,farm,obstacles,smoke,burst,camera});
  // la carreta de la familia: sin un punto de venta inicial no hay primer oro
  machines.place('carreta',farm.tileAt(CARRETA_INICIAL.i,CARRETA_INICIAL.j),CARRETA_INICIAL.rot);
/* La aldea vende lo que la granja produce sola: tres puestos del mercado,
     los duendes que cargan en los muelles de las carretas móviles y la regla
     que mueve y cobra. Lo que se vende en mano no pasa por aquí. */
  mercado=createMercado(scene,{mercado:MERCADO,groundY,obstacles});
  venta=createVenta({mercado:MERCADO,mapa:VENTA_MAPA,banda:CFG.ventaBanda,count:CFG.duendes,velocidad:CFG.duendeSpeed});
  duendes=createDuendes(scene,{venta,groundY,obstacles,camera});
  marks=createGroundMarks(scene);
  vm=buildViewmodel(camera);vmAnim=createViewAnimator(vm);
  aiming=createAiming({camera,scene,farm,machines,critters,marks,vm,mercado});
  trabajo=createTrabajo({farm,machines,manos,burst});
  colocar=createColocar({scene,machines,aiming,burst,onColocada:(type)=>{
    if(type==='harvester'&&machines.count('harvester')===1)
      panels.openStory(STORIES.firstHarvester.t,STORIES.firstHarvester.b);
    buildShops();}});
  composer=createPostStack(renderer,scene,camera);
  status=createStatus();
  panels=createPanels({pause:pauseForPanel,resume:lockPlay,onOnboardingEnd:endOnboarding,
    onPickMachine:(type)=>colocar.start(type),
    // resetear: apagar el guardado (o pagehide re-guardaría al recargar), borrar
    // y recargar arranca una partida nueva limpia
    onReset:()=>{guardado.apagar();guardado.borrar();location.reload();}});
  addEvents();buildShops();
  /* La partida guardada, si la hay, se restaura antes del primer cuadro: la
     foto y su restauración viven en game/guardado.js; el reloj y localStorage
     en game/autoguardado.js. leer/escribir son el puente con las variables de
     este módulo (oro, cuota, mirada). */
  guardado=createAutoguardado({farm,machines,venta,manos,
    leer:()=>({coins,quotaIdx,quotaProg,quotaActiva:Boolean(quota),kingTool,giftShown,lineaShown,tutorialDone,
      x:camera.position.x,z:camera.position.z,yaw,pitch}),
    escribir:(p)=>{coins=p.coins;shownCoins=p.coins;quotaIdx=p.quotaIdx;quotaProg=p.quotaProg;
      kingTool=p.kingTool;giftShown=p.giftShown;lineaShown=p.lineaShown;tutorialDone=p.tutorialDone;
      if(p.quotaActiva){quota=CFG.quotas[quotaIdx];status.quotaStarted(quotaIdx);}
      camera.position.set(p.x,CFG.eye,p.z);yaw=p.yaw;pitch=p.pitch;camera.rotation.set(pitch,yaw,0);
      buildShops();}});
  guardado.cargar();
  document.getElementById('seal').innerHTML=svgIcon('crown');
  document.getElementById('loading').style.display='none';panels.showGate(false);
  /* Los atajos de prueba sólo existen si se piden con ?harness=1: la partida
     que juega la gente no lleva ni ventana de diagnóstico ni trampas. */
  if(location.search.includes('harness'))exposeHarness({renderer,scene,
    state:()=>({playing,welcomeOpen:panels.open.welcome,catalogOpen:panels.open.catalog,
      letterOpen:panels.open.letter,coins,machines:machines.list.length,
      placing:colocar.estado().placing,aimingTile:Boolean(aimTarget),aimingMachine:Boolean(aimMachine),
      aimingState:aimTarget?aimTarget.state:null,aimingType:aimMachine?aimMachine.type:null,
      manos:manos.total(),pila:machines.pilas.list().reduce((a,p)=>a+p.n,0),
      deposito:machines.list.reduce((a,m)=>a+(m.type==='harvester'?(m.deposito||0):0),0)}),
    debug:createHarnessDebug({farm,machines,venta,scene,camera,vm,guardado,
      sumaOro:(n)=>{coins+=n;buildShops();},setVista:(y,p)=>{yaw=y;pitch=p;}})});
  requestAnimationFrame(loop);
}

/* =========================== LOOP =========================== */
function loop(now){const dt=Math.min(0.05,(now-(loop.last||now))/1000);loop.last=now;
  const clock=now/1000;
  if(playing){movePlayer(dt);
    cool-=dt;if(working&&cool<=0&&aimTarget&&!colocar.activa()){doWork();cool=CFG.actCooldown;}
    const spd=(keys['w']||keys['a']||keys['s']||keys['d'])?1:0;
    camera.position.y=CFG.eye+vmAnim.update(dt,clock,spd);
    ({target:aimTarget,machine:aimMachine}=aiming.update({...colocar.estado(),coins,kingTool,manos}));
    colocar.apuntar(aimTarget);   // el trazo en cadena sigue a la mira
    updateHoldDelete(dt);
    // la guía de bienvenida avanza sola mirando el estado (historia 38)
    if(onboarding)panels.coachUpdate({sown:farm.tiles.some((t)=>t.state==='growing'||t.state==='ripe'),carrying:manos.total()>0,coins,harvester:machines.count('harvester')>0,automated:lineaShown});}
  /* La granja no se para con el juego en pausa (historia 26): los menús
     congelan al jugador (bloque de arriba), no la simulación. */
  if(simulando){
    // el balanceo del trigo lo hace el shader de viento, no la CPU
    for(const t of farm.tiles)if(t.state==='growing'){t.grow+=dt;farm.setGrow(t,Math.min(1,t.grow/growTime));
      if(t.grow>=growTime)farm.setState(t,'ripe');}
    machines.animate(dt,clock);
    acc+=dt;while(acc>=tickLen){acc-=tickLen;machineTick();}
    /* La venta de la cinta la cobran los duendes al llegar a la aldea; la de
       la mano ya se pagó al clic. Una cosa no pisa a la otra. */
    const vendido=venta.avanza(machines.list,dt);
    if(Object.keys(vendido).length)entregar(vendido,cargaValue(vendido));
    duendes.update(dt,clock,camera);
    setMachineSound(anyMachineWorking);guardado.update(dt);}
  smoke.update(dt);burst.update(dt);
  wind.update(clock);
  for(const tc of torches)tc.update(clock);
  for(const a of ambience)a.update(clock,dt);
  village.update(clock);herd.update(dt,clock,camera);critters.update(dt,clock,camera);
  if(Math.abs(shownCoins-coins)>0.5)shownCoins+=(coins-shownCoins)*Math.min(1,dt*6);else shownCoins=coins;
  updateAudio(dt);syncHUD();composer.render();requestAnimationFrame(loop);}

/* =========================== ECONOMÍA =========================== */
function machineTick(){const r=machines.tick();anyMachineWorking=r.working;
  // la primera pieza que espera en el muelle de una carreta es el momento del rework
  if(!lineaShown&&machines.list.some((m)=>m.type==='carreta'&&m.colaVenta.length>0)){
    lineaShown=true;panels.openStory(STORIES.primeraLinea.t,STORIES.primeraLinea.b);}}
/* Todo lo vendido pasa por aquí: oro, aviso y avance de la cuota del Rey —
   que sólo cuenta el producto que el Rey pidió esta vez. */
function entregar(carga,gain){coins+=gain;floatMoney(gain);
  const hit=avanceCuota(carga,quota);
  if(hit>0){quotaProg+=hit;status.quotaHit(hit);if(quotaProg>=quota.need)resolveQuota();}}
/* Entregar en mano: el clic sobre la carreta vacía lo que llevas encima. */
function entregarManos(){const carga=manos.takeAll(),gain=cargaValue(carga);
  if(!gain){flash("No llevas nada que entregar",.7);sfx('low');return;}
  entregar(carga,gain);}
/* ---- entregas al Rey ---- */
function nextQuota(){quotaIdx++;
  // sin más cuotas no llega otra carta: llega la felicitación y el juego libre
  if(quotaIdx>=CFG.quotas.length){quota=null;panels.closeLetter();status.quotaEnded();panels.openFinal();return;}
  quota=CFG.quotas[quotaIdx];quotaProg=0;
  status.quotaStarted(quotaIdx);panels.openLetter(quota,quotaIdx);}
function resolveQuota(){
  coins+=quota.pay;floatMoney(quota.pay);flash("¡Entrega cumplida! "+coinTag("+"+quota.pay));sfx('fanfare');
  // el regalo de la herramienta es la única concesión: se narra y abre el campo entero
  if(quota.gift&&!giftShown){giftShown=true;setTimeout(showGift,800);}
  quota=null;status.quotaEnded();panels.closeLetter();setTimeout(nextQuota,3200);}
function showGift(){kingTool=true;buildShops();panels.openStory(STORIES.gift.t,STORIES.gift.b);}

/* =========================== JUGADOR / TRABAJO =========================== */
function movePlayer(dt){const f=new THREE.Vector3();camera.getWorldDirection(f);f.y=0;f.normalize();
  const r=new THREE.Vector3().crossVectors(f,camera.up).normalize(),mv=new THREE.Vector3();
  if(keys['w'])mv.add(f);if(keys['s'])mv.sub(f);if(keys['d'])mv.add(r);if(keys['a'])mv.sub(r);
  if(mv.lengthSq()>0){mv.normalize().multiplyScalar(playerSpeed*dt);camera.position.add(mv);
    camera.position.x=Math.max(-WALK_LIMIT,Math.min(WALK_LIMIT,camera.position.x));
    camera.position.z=Math.max(-FARM_HALF-4,Math.min(WALK_LIMIT,camera.position.z));
    obstacles.push(camera.position,PLAYER_RADIUS);}}

/* Un clic trabaja el cuadro apuntado; las reglas del gesto están en
   game/trabajo.js y devuelven el oro que cambió (arar cuesta). */
function doWork(){const t=aimTarget;if(!t)return;vmAnim.swing();
  coins+=trabajo.doWork(t,{kingTool,coins});}

/* Quitar cuesta mantener el clic derecho: así no se desarma nada sin querer. */
function updateHoldDelete(dt){const bar=document.getElementById('holdbar');
  if(holdDel.down&&holdDel.machine&&aimMachine===holdDel.machine){holdDel.t+=dt;
    bar.classList.add('show');bar.firstElementChild.style.width=(Math.min(1,holdDel.t/0.45)*100)+'%';
    if(holdDel.t>=0.45){
      trabajo.recuperar(holdDel.machine);   // lo retenido vuelve antes de desarmar
      const back=machines.remove(holdDel.machine);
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
    if(e.key==='e'){if(!panels.blocking())panels.toggleCatalog(shopState());}
    if(e.key==='Escape')colocar.cancel();});
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
  addEventListener('mousemove',e=>{if(document.pointerLockElement!==renderer.domElement)return;
    yaw-=e.movementX*0.0022;pitch-=e.movementY*0.0022;pitch=Math.max(-1.2,Math.min(1.2,pitch));
    camera.rotation.y=yaw;camera.rotation.x=pitch;});
  renderer.domElement.addEventListener('mousedown',e=>{
    if(document.pointerLockElement!==renderer.domElement)return;e.preventDefault();
    if(e.button===2){ // clic derecho: soltar la herramienta, desarmar máquina o arrancar trigo
      if(colocar.activa()){colocar.cancel();return;}
      if(aimMachine){holdDel.down=true;holdDel.machine=aimMachine;holdDel.t=0;return;}
      if(aimTarget)trabajo.arrancar(aimTarget);return;}
    if(e.button===1){ // clic central: comprar otra igual, aunque ya estés colocando otra
      const m=aimMachine||aiming.machineUnderCrosshair();
      if(m)colocar.repetir(m,coins);return;}
    if(colocar.activa()){coins-=colocar.poner(coins);return;}
    // sobre una pieza de cinta el izquierdo echa o recoge; sobre la carreta, entrega
    if(aimMachine){if(PIEZAS_CINTA.has(aimMachine.type))trabajo.cinta(aimMachine);
      else if(aimMachine.type==='carreta')entregarManos();
      else if(aimMachine.type==='granero')trabajo.granero(aimMachine);
      else if(aimMachine.type==='gallinero'||aimMachine.type==='establo')trabajo.vivo(aimMachine);
      return;}
    working=true;cool=0;});
  addEventListener('mouseup',e=>{if(e.button===0)working=false;if(e.button===2)holdDel.down=false;});
  renderer.domElement.addEventListener('wheel',e=>{
    if(document.pointerLockElement!==renderer.domElement||!colocar.activa())return;e.preventDefault();
    colocar.girar(e.deltaY>0?1:-1);},{passive:false});
  renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement===renderer.domElement){beginPlay();return;}
    working=false;
    if(!panels.anyOpen()){playing=false;panels.showGate(true);}});
  panels.bindButtons({onGateClick:lockPlay,shopState});}

/* =========================== PARTIDA =========================== */
let tutorialDone=false;
const shopState=()=>({coins,count:machines.count});
const buildShops=()=>panels.buildShop(shopState());
const pauseForPanel=()=>{playing=false;working=false;document.exitPointerLock();};

/* Fin del onboarding: la guía se cumplió (trigo solo en la carreta) o se saltó.
   Sólo entonces llega la primera carta del Rey (historia 38). El !quota de
   dentro evita que dos temporizadores pisen la cadena. */
function endOnboarding(){onboarding=false;tutorialDone=true;
  if(!quota&&quotaIdx<CFG.quotas.length)setTimeout(()=>{if(playing&&!quota)nextQuota();},1500);}
function beginPlay(){playing=true;simulando=true;panels.hideGate();initAudio();
  if(!tutorialDone&&!onboarding){onboarding=true;panels.startOnboarding();return;}
  /* Sin cuota en marcha (partida nueva, o restaurada entre una entrega
     cumplida y la carta siguiente), la próxima carta llega sola. Durante el
     onboarding no: la carta espera a que la guía termine. */
  if(!onboarding&&!quota&&quotaIdx<CFG.quotas.length)setTimeout(()=>{if(playing&&!quota)nextQuota();},6000);}
/* Si el navegador no concede pointer lock (webviews, iframes), se juega igual
   sin el ratón capturado en vez de quedarse bloqueado en la portada. */
function lockPlay(){
  try{const req=renderer.domElement.requestPointerLock();if(req&&req.catch)req.catch(beginPlay);}
  catch(e){beginPlay();}}

function syncHUD(){status.sync({shownCoins,coins,hasHarvester:machines.count('harvester')>0,
  quota,quotaProg,manos:manos.total(),manosMax:manos.limit,
  graneros:machines.contenido(),hasGranero:machines.count('granero')>0});}

export function startGame(){ init(); }
