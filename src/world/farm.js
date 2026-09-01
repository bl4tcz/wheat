import * as THREE from 'three';
import { CFG, MID, HARD_RINGS } from '../config.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { tilledGround, dirtGround } from '../art/ground-art.js';
import { crossQuadGeometry } from './cross-quad.js';
import { wheatCanvas } from '../art/plant-art.js';
import { spriteTexture } from '../art/sprite-texture.js';

/* La granja: una rejilla de parcelas con su estado (sin tocar, arada,
   creciendo, madura) y la mata de trigo encima. Los anillos de dureza salen
   de la distancia al centro: cuanto más lejos, más cuesta arar.

   El suelo se dibuja instanciado —una InstancedMesh por material (arada + las
   cuatro durezas)— para que su coste en draw calls sea constante y la granja
   pueda crecer sin acercarse al techo (historia 36). La mata de trigo sigue
   siendo una malla por cuadro: sólo se dibuja cuando crece o madura. */

const WHEAT_QUAD=[1.75,1.4];   // ancho, alto de los planos cruzados

/* Coordenadas del mundo a partir del índice de parcela. */
export function worldXZ(i,j){return [(i-MID)*CFG.tile,(j-MID)*CFG.tile];}
export function worldXYZ(i,j,y){const[x,z]=worldXZ(i,j);return [x,y,z];}

/* El trigo se balancea con el viento del vertex shader, no desde la CPU. */
function wheatMaterial(wind,ripe){return wind.apply(toonMaterial({
  map:spriteTexture(wheatCanvas(ripe)),alphaTest:0.5,side:THREE.DoubleSide,
  emissive:ripe?PALETTE.wheatRipe:PALETTE.wheatGreen,emissiveIntensity:ripe?0.32:0.08}),0.12);}

export function createFarm(scene,wind){
  /* Las texturas de suelo van en gris: el color lo pone el tinte del material,
     que es lo que permite reutilizar el mismo dibujo para cuatro durezas. */
  const matTilled=toonMaterial({map:tilledGround(1),color:PALETTE.tilled});
  const soil=dirtGround(1);
  const matSoil=[ toonMaterial({map:soil,color:PALETTE.soilSoft}),             // 0 blanda
    toonMaterial({map:soil,color:PALETTE.soilFirm}),                           // 1 dura
    toonMaterial({map:soil,color:PALETTE.soilStony}),                          // 2 muy dura
    toonMaterial({map:soil,color:PALETTE.soilRock}) ];                         // 3 extremadamente dura
  const clumpGeo=crossQuadGeometry(...WHEAT_QUAD);
  const matWheatGreen=wheatMaterial(wind,false),matWheatRipe=wheatMaterial(wind,true);

  /* Una InstancedMesh por material; cada cuadro ocupa el índice i*grid+j en la
     malla de su estado (arada o su dureza) y está oculto en las demás. Ocultar
     = escala mínima y muy por debajo del suelo, para que el rayo de apuntado
     sólo encuentre el cuadro en la malla que se ve. */
  const N=CFG.grid*CFG.grid;
  const geoTile=new THREE.BoxGeometry(CFG.tile*0.98,0.24,CFG.tile*0.98);
  const tilledInst=new THREE.InstancedMesh(geoTile,matTilled,N);
  const soilInst=matSoil.map((m)=>new THREE.InstancedMesh(geoTile,m,N));
  const allInst=[tilledInst,...soilInst];
  for(const inst of allInst){inst.receiveShadow=true;inst.userData.esTile=true;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(inst);}

  const dummy=new THREE.Object3D();
  const HIDE=new THREE.Matrix4().makeScale(1e-4,1e-4,1e-4).setPosition(0,-9999,0);
  for(const inst of allInst)for(let k=0;k<N;k++)inst.setMatrixAt(k,HIDE);

  const idx=(i,j)=>i*CFG.grid+j;
  /* Muestra el cuadro en la malla de su estado y lo oculta en la otra en la que
     podría estar (arada ⇄ su dureza): la dureza no cambia nunca. */
  function pintar(t){
    const k=idx(t.i,t.j);const[x,z]=worldXZ(t.i,t.j);
    const suelo=t.state==='untreated'?soilInst[t.hardness]:tilledInst;
    const otra=suelo===tilledInst?soilInst[t.hardness]:tilledInst;
    otra.setMatrixAt(k,HIDE);otra.instanceMatrix.needsUpdate=true;
    dummy.position.set(x,0,z);dummy.scale.set(1,1,1);dummy.quaternion.set(0,0,0,1);dummy.updateMatrix();
    suelo.setMatrixAt(k,dummy.matrix);suelo.instanceMatrix.needsUpdate=true;
  }

  const tiles=new Array(N);
  for(let i=0;i<CFG.grid;i++)for(let j=0;j<CFG.grid;j++){const[x,z]=worldXZ(i,j);
    const d=Math.max(Math.abs(i-MID),Math.abs(j-MID)),pre=d<=1;
    const hardness=d<=HARD_RINGS[0]?0:d<=HARD_RINGS[1]?1:d<=HARD_RINGS[2]?2:3;
    const wheat=new THREE.Mesh(clumpGeo,matWheatGreen);wheat.position.set(x,0.12,z);wheat.visible=false;scene.add(wheat);
    const t={i,j,hardness,state:pre?'tilled':'untreated',wheat,grow:0};
    tiles[idx(i,j)]=t;pintar(t);}

  const setGrow=(t,g)=>{const s=0.2+g*0.85;t.wheat.scale.set(0.7+0.3*g,s,0.7+0.3*g);};
  const enRango=(i,j)=>i>=0&&i<CFG.grid&&j>=0&&j<CFG.grid;

  return {
    tiles,
    pickMeshes:allInst,
    tileAt:(i,j)=>(enRango(i,j)?tiles[idx(i,j)]:undefined),
    /* La parcela bajo un impacto del rayo: el suelo instanciado la identifica
       por su instanceId (índice i*grid+j), el mismo en las cinco mallas. */
    tileFromHit:(hit)=>(hit.object.userData.esTile?tiles[hit.instanceId]:null),
    setGrow,
    setState(t,s){t.state=s;
      if(s==='untreated'){t.wheat.visible=false;pintar(t);}
      else if(s==='tilled'){t.wheat.visible=false;pintar(t);}
      else if(s==='growing'){t.grow=0;t.wheat.visible=true;t.wheat.material=matWheatGreen;setGrow(t,0.12);pintar(t);}
      else if(s==='ripe'){t.wheat.visible=true;t.wheat.material=matWheatRipe;setGrow(t,1);pintar(t);}},
  };
}
