import { OBSERVATORY_STARS } from '../../data/celestialCatalog';
import { CONSTELLATION_GROUPS } from '../../data/deepSkyCatalog';

export interface ConstellationCentroid {
  name: string;
  position: [number, number, number];
}

export const CONSTELLATION_CENTROIDS: ConstellationCentroid[] = (() => {
  const byId = new Map(OBSERVATORY_STARS.map((s) => [s.id, s]));
  const out: ConstellationCentroid[] = [];
  for (const group of CONSTELLATION_GROUPS) {
    if (group.edges.length < 2) continue;
    let sx = 0;
    let sy = 0;
    let sz = 0;
    let count = 0;
    for (const id of group.starIds) {
      const star = byId.get(id);
      if (!star) continue;
      sx += star.position[0];
      sy += star.position[1];
      sz += star.position[2];
      count += 1;
    }
    if (count > 0) {
      out.push({ name: group.name, position: [sx / count, sy / count + 4, sz / count] });
    }
  }
  return out;
})();
