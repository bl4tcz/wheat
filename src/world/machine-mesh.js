import * as THREE from 'three';
import { Assets } from '../assets.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { rivetedPlate, masonry, planks, shingles } from '../art/material-art.js';
import { makeCintaMesh, makeRepartidorMesh } from './cinta-mesh.js';
import { makeCorralMesh } from './corral-mesh.js';
import { makeBakeryMesh } from './bakery-mesh.js';
import { makePasteleriaMesh } from './pasteleria-mesh.js';
import { makeMesaMesh } from './mesa-mesh.js';

/* Las tres máquinas de vapor, montadas con cajas y cilindros. La parte que
   gira se deja en userData.spin para que el bucle la mueva sólo cuando la
   máquina está trabajando. */

/* Los materiales se construyen una sola vez: makeMachineMesh se llama en cada
   colocación y en cada previsualización. */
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

/* Assets GLTF externos: se les fuerza el filtrado Nearest y se les quitan
   los mapas de relieve para que no rompan el estilo del resto. */
function pixelateMaterial(mat){if(!mat)return;if(Array.isArray(mat)){mat.forEach(pixelateMaterial);return;}
  if(mat.map){mat.map.magFilter=THREE.NearestFilter;mat.map.minFilter=THREE.NearestMipmapNearestFilter;mat.map.anisotropy=1;mat.map.needsUpdate=true;}
  mat.normalMap=null;mat.roughnessMap=null;mat.metalnessMap=null;mat.needsUpdate=true;}

export function makeMachineMesh(type,seed){if(type==='cinta')return makeCintaMesh();
  if(type==='repartidor')return makeRepartidorMesh();
  if(type==='gallinero'||type==='establo')return makeCorralMesh(type,seed);
  const _a=Assets.model(type);if(_a){const c=_a.clone();c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;pixelateMaterial(o.material);}});return c;}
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
  else if(type==='granero'){
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.7,1.6),wood);b.position.y=1.05;b.castShadow=true;g.add(b);
    const zocalo=new THREE.Mesh(new THREE.BoxGeometry(1.8,.4,1.8),stone);zocalo.position.y=.2;g.add(zocalo);
    for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(2.0,.26,1.2),roof);r.position.set(0,2.25,s*.5);r.rotation.x=s*.6;r.castShadow=true;g.add(r);}
    /* el nivel de llenado: cuatro tramos que se encienden de abajo arriba */
    g.userData.tramos=[];
    for(let k=0;k<4;k++){const tramo=new THREE.Mesh(new THREE.BoxGeometry(.34,.3,.06),glow(PALETTE.wheatRipe));
      tramo.position.set(.55,.45+k*.36,.81);tramo.visible=false;g.add(tramo);g.userData.tramos.push(tramo);}}
  else if(type==='carreta'){
    const caja=new THREE.Mesh(new THREE.BoxGeometry(1.7,.55,1.15),wood);caja.position.y=.95;caja.castShadow=true;g.add(caja);
    for(const lado of[-1,1]){const tabla=new THREE.Mesh(new THREE.BoxGeometry(1.8,.3,.1),dark);tabla.position.set(0,1.3,lado*.58);g.add(tabla);
      const rueda=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.14,10),dark);rueda.rotation.x=Math.PI/2;rueda.position.set(.35,.5,lado*.66);rueda.castShadow=true;g.add(rueda);}
    const vara=new THREE.Mesh(new THREE.BoxGeometry(1.4,.09,.09),wood);vara.position.set(-1.2,.75,.3);vara.rotation.z=.18;g.add(vara);
    const vara2=vara.clone();vara2.position.z=-.3;g.add(vara2);
    // el cartel con la moneda: lo único que brilla, para encontrarla de noche
    const cartel=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.06),glow(PALETTE.coin));cartel.position.set(.6,1.75,0);g.add(cartel);
    const poste=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.9,6),dark);poste.position.set(.6,1.35,0);g.add(poste);}
  else if(type==='huerto'){
    // como la cosechadora, pero peina fruta: chasis, caldera, cesto de fruta
    const chassis=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,1.5),dark);chassis.position.y=.3;chassis.castShadow=true;g.add(chassis);
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.8,1.2),wood);b.position.y=.95;b.castShadow=true;g.add(b);
    const boiler=new THREE.Mesh(new THREE.CylinderGeometry(.4,.46,1.0,8),brass);boiler.position.set(-.36,1.7,0);boiler.castShadow=true;g.add(boiler);
    const chim=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,.8,6),dark);chim.position.set(-.36,2.5,0);g.add(chim);
    const fire=new THREE.Mesh(new THREE.BoxGeometry(.44,.3,.1),glow(PALETTE.ember));fire.position.set(.2,.8,.62);g.add(fire);
    const cesto=new THREE.Mesh(new THREE.CylinderGeometry(.4,.32,.4,8),wood);cesto.position.set(.45,1.55,.1);cesto.castShadow=true;g.add(cesto);
    // rojo de la fruta, el mismo que lleva sobre la cinta (índice 6 de cintaItems)
    for(let k=0;k<5;k++){const ang=k*Math.PI*2/5;const fr=new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),glow(PALETTE.cintaItems[6]));fr.position.set(.45+Math.cos(ang)*.16,1.78,.1+Math.sin(ang)*.16);g.add(fr);}
    const arm=new THREE.Group();arm.position.set(0,.58,0);
    for(let k=0;k<3;k++){const rake=new THREE.Mesh(new THREE.BoxGeometry(1.8,.1,.16),metal);const p=new THREE.Group();p.rotation.y=k*Math.PI*2/3;p.add(rake);arm.add(p);}
    g.add(arm);g.userData.spin=arm;g.userData.spinAxis='y';}
  else if(type==='confiteria'){
    // caldera de cobre con la mermelada burbujeando y un cucharón que remueve
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.0,1.15,.4,8),dark);base.position.y=.2;base.castShadow=true;g.add(base);
    const olla=new THREE.Mesh(new THREE.CylinderGeometry(.85,.7,1.0,10),brass);olla.position.y=1.0;olla.castShadow=true;g.add(olla);
    const dulce=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.08,10),glow(PALETTE.cintaItems[7]));dulce.position.y=1.52;g.add(dulce);
    const fuego=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.1),glow(PALETTE.ember));fuego.position.set(0,.5,.9);g.add(fuego);
    const chim=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.8,6),dark);chim.position.set(-.7,1.8,0);chim.castShadow=true;g.add(chim);
    const spoon=new THREE.Group();const palo=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,.06),wood);palo.position.y=.4;const pala=new THREE.Mesh(new THREE.BoxGeometry(.26,.1,.26),wood);spoon.add(palo);spoon.add(pala);spoon.position.set(.3,1.55,0);g.add(spoon);g.userData.spin=spoon;g.userData.spinAxis='y';}
  else if(type==='quesera'){
    // prensa de queso: cuba de madera, rueda emisiva y el volante que aprieta
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.3,.4,1.3),stone);base.position.y=.2;base.castShadow=true;g.add(base);
    const cuba=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,.7,10),wood);cuba.position.y=.75;cuba.castShadow=true;g.add(cuba);
    const rueda=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.3,12),glow(PALETTE.cintaItems[8]));rueda.position.y=1.1;g.add(rueda);
    for(const sx of[-1,1]){const poste=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.6,6),metal);poste.position.set(sx*.62,1.3,0);poste.castShadow=true;g.add(poste);}
    const barra=new THREE.Mesh(new THREE.BoxGeometry(1.5,.16,.24),dark);barra.position.y=2.05;g.add(barra);
    const husillo=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.7,6),metal);husillo.position.set(0,1.7,0);g.add(husillo);
    const volante=new THREE.Group();for(let k=0;k<4;k++){const radio=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.06),dark);const p=new THREE.Group();p.rotation.y=k*Math.PI/2;p.add(radio);volante.add(p);}volante.position.set(0,2.2,0);g.add(volante);g.userData.spin=volante;g.userData.spinAxis='y';}
  else if(type==='mesa'){
    return makeMesaMesh(seed);}
  else if(type==='pasteleria'){
    return makePasteleriaMesh(seed);}
  else if(type==='bakery'){
    return makeBakeryMesh(seed);}
  return g;}
