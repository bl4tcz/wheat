import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';

/* Cinta del molino a la panadería. Es decorativa: la harina viaja por el
   depósito común, no por aquí. Sólo se mueve cuando la panadería trabaja, que
   es la señal que el jugador necesita ver. */
const ITEMS = 4;

export function createBelts(scene, worldXZ) {
  let belts = [];

  return {
    add(mill, bakery) {
      const [ax, az] = worldXZ(mill.i, mill.j);
      const [bx, bz] = worldXZ(bakery.i, bakery.j);
      const dx = bx - ax, dz = bz - az;
      const length = Math.hypot(dx, dz);
      const group = new THREE.Group();
      group.position.set((ax + bx) / 2, 0.22, (az + bz) / 2);
      group.rotation.y = Math.atan2(dx, dz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, length), toonMaterial({ color: PALETTE.woodDark }));
      group.add(base);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, length), toonMaterial({ color: PALETTE.woodCold }));
      top.position.y = 0.06;
      group.add(top);
      for (const side of [-1, 1]) {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 6), toonMaterial({ color: PALETTE.brass }));
        roller.rotation.x = Math.PI / 2;
        roller.position.set(0, 0.06, side * length / 2);
        group.add(roller);
      }
      scene.add(group);

      const items = [];
      for (let k = 0; k < ITEMS; k++) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16),
          toonMaterial({ color: PALETTE.flour, emissive: PALETTE.flour, emissiveIntensity: 0.3 }));
        mesh.visible = false;
        scene.add(mesh);
        items.push({ mesh, p: k / ITEMS });
      }
      belts.push({ mill, bakery, group, items, ax, az, dx, dz });
    },

    /* Al desarmar una máquina se lleva por delante la cinta que la tocaba. */
    removeFor(machine) {
      belts = belts.filter((belt) => {
        if (belt.mill !== machine && belt.bakery !== machine) return true;
        scene.remove(belt.group);
        for (const item of belt.items) scene.remove(item.mesh);
        return false;
      });
    },

    update(dt, machines) {
      for (const belt of belts) {
        const on = belt.bakery.working && machines.includes(belt.mill);
        for (const item of belt.items) {
          if (!on) { item.mesh.visible = false; continue; }
          item.p += dt * 0.5;
          if (item.p > 1) item.p -= 1;
          item.mesh.position.set(belt.ax + belt.dx * item.p, 0.4, belt.az + belt.dz * item.p);
          item.mesh.visible = true;
        }
      }
    },
  };
}
