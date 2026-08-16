import * as THREE from 'three';
import { Assets } from '../assets.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { rivetedPlate, masonry, planks, shingles } from '../art/material-art.js';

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

export function makeMachineMesh(type){const _a=Assets.model(type);if(_a){const c=_a.clone();c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;pixelateMaterial(o.material);}});return c;}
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
