import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';

/* Viewmodel grueso y de silueta robusta, anclado al tercio inferior derecho.
   Con FOV 95 todo se ve más pequeño: por eso el conjunto va escalado.
   Va en albedo puro (unlit): pegado a la cámara, cualquier antorcha cercana
   lo reventaría a blanco, y así además queda siempre legible. */
export function buildViewmodel(camera){
  const skin=new THREE.MeshBasicMaterial({color:PALETTE.vmSkin}),cloth=new THREE.MeshBasicMaterial({color:PALETTE.vmCloth}),
    wood=new THREE.MeshBasicMaterial({color:PALETTE.vmWood}),metal=new THREE.MeshBasicMaterial({color:PALETTE.vmMetal});
  const vm={tools:{}};
  const root=new THREE.Group();camera.add(root);root.position.set(0.32,-0.54,-0.86);root.scale.setScalar(0.70);vm.root=root;
  const arm=new THREE.Group();arm.position.set(0.20,-0.10,0.16);root.add(arm);vm.arm=arm;
  const fore=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.13,0.44),cloth);fore.position.set(-0.04,0,0.18);arm.add(fore);
  const hand=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.14,0.16),skin);hand.position.set(-0.04,0,-0.14);arm.add(hand);
  const scythe=new THREE.Group();scythe.rotation.z=-0.16;const sh=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.1),wood);sh.position.z=-.45;scythe.add(sh);
  const bl=new THREE.Mesh(new THREE.BoxGeometry(.78,.09,.20),metal);bl.position.set(-.32,-.04,-.94);bl.rotation.y=.5;scythe.add(bl);
  const tip=new THREE.Mesh(new THREE.BoxGeometry(.26,.09,.14),metal);tip.position.set(-.68,-.04,-.76);tip.rotation.y=.95;scythe.add(tip);
  hand.add(scythe);vm.tools.scythe=scythe;
  const hoe=new THREE.Group();const hh=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.9),wood);hh.position.z=-.34;hoe.add(hh);
  const hb=new THREE.Mesh(new THREE.BoxGeometry(.30,.07,.22),metal);hb.position.set(0,-.07,-.74);hb.rotation.x=.5;hoe.add(hb);hand.add(hoe);vm.tools.hoe=hoe;
  const pouch=new THREE.Mesh(new THREE.BoxGeometry(.26,.24,.22),new THREE.MeshBasicMaterial({color:PALETTE.brass}));pouch.position.set(0,-.03,-.18);hand.add(pouch);vm.tools.pouch=pouch;
  vm.setTool=name=>{for(const k in vm.tools)vm.tools[k].visible=(k===name);vm.cur=name;};
  vm.setTool('scythe');
  return vm;
}
