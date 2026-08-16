const EPSILON = 0.0001;

/* Sólidos del mundo como círculos en planta. Un edificio se describe con dos
   o tres círculos solapados en vez de una caja orientada: para una granja
   basta, y el empuje sale en una resta y una raíz por sólido. */
export function createObstacles() {
  const solids = [];
  return {
    add(x, z, radius, owner) {
      const solid = { x, z, r: radius, owner };
      solids.push(solid);
      return solid;
    },
    addAll(list, owner) {
      for (const s of list) this.add(s.x, s.z, s.r, owner);
    },
    remove(owner) {
      for (let i = solids.length - 1; i >= 0; i--) if (solids[i].owner === owner) solids.splice(i, 1);
    },
    /* Saca al que se haya metido dentro por el camino más corto. */
    push(position, radius) {
      for (const solid of solids) {
        const dx = position.x - solid.x;
        const dz = position.z - solid.z;
        const min = solid.r + radius;
        const squared = dx * dx + dz * dz;
        if (squared >= min * min) continue;
        const distance = Math.sqrt(squared) || EPSILON;
        position.x = solid.x + (dx / distance) * min;
        position.z = solid.z + (dz / distance) * min;
      }
    },
    blocks(x, z, radius) {
      return solids.some((s) => {
        const dx = x - s.x;
        const dz = z - s.z;
        const min = s.r + radius;
        return dx * dx + dz * dz < min * min;
      });
    },
  };
}
