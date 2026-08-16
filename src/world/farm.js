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
   de la distancia al centro: cuanto más lejos, más cuesta arar. */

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

  const tiles=[];
  const geoTile=new THREE.BoxGeometry(CFG.tile*0.98,0.24,CFG.tile*0.98);
  for(let i=0;i<CFG.grid;i++)for(let j=0;j<CFG.grid;j++){const[x,z]=worldXZ(i,j);
    const d=Math.max(Math.abs(i-MID),Math.abs(j-MID)),pre=d<=1;
    const hardness=d<=HARD_RINGS[0]?0:d<=HARD_RINGS[1]?1:d<=HARD_RINGS[2]?2:3;
    const mesh=new THREE.Mesh(geoTile,pre?matTilled:matSoil[hardness]);
    mesh.position.set(x,0,z);mesh.receiveShadow=true;scene.add(mesh);
    const wheat=new THREE.Mesh(clumpGeo,matWheatGreen);wheat.position.set(x,0.12,z);wheat.visible=false;scene.add(wheat);
    const t={i,j,hardness,state:pre?'tilled':'untreated',mesh,wheat,grow:0};mesh.userData.tile=t;tiles.push(t);}

  const setGrow=(t,g)=>{const s=0.2+g*0.85;t.wheat.scale.set(0.7+0.3*g,s,0.7+0.3*g);};

  return {
    tiles,
    tileAt:(i,j)=>tiles.find(t=>t.i===i&&t.j===j),
    setGrow,
    setState(t,s){t.state=s;
      if(s==='untreated'){t.mesh.material=matSoil[t.hardness];t.wheat.visible=false;}
      else if(s==='tilled'){t.mesh.material=matTilled;t.wheat.visible=false;}
      else if(s==='growing'){t.grow=0;t.wheat.visible=true;t.wheat.material=matWheatGreen;setGrow(t,0.12);}
      else if(s==='ripe'){t.wheat.visible=true;t.wheat.material=matWheatRipe;setGrow(t,1);}},
  };
}
