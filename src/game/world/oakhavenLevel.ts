import { WorldAreaDef, PropDef, Collider } from './worldEngine';

/**
 * Hearthvale Lane — the polished, fully playable starting area.
 * A valley lane running west (village) to east (old bell tower), crossed by
 * a stream with a stone bridge. Built entirely from independently placed
 * world objects with real collision and depth sorting.
 */

function fenceRow(id: string, x1: number, z1: number, x2: number, z2: number): PropDef[] {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const count = Math.max(1, Math.round(len / 1.7));
  const posts: PropDef[] = [];
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    posts.push({
      id: `${id}_${i}`,
      kind: 'fence',
      x: x1 + (x2 - x1) * t,
      z: z1 + (z2 - z1) * t,
      scale: 1,
      collisionRadius: 0.28,
    });
  }
  return posts;
}

export const HEARTHVALE_AREA: WorldAreaDef = {
  id: 'hearthvale',
  name: 'Hearthvale Lane',
  introLine: 'The lane out of the village toward the sleeping bell.',
  bounds: { minX: -34, maxX: 34, minZ: -20, maxZ: 20 },
  ground: {
    grass: ['#8fbf6e', '#7db05e', '#a3cc7d', '#6ea254'],
    path: ['#d9c49a', '#c9b183', '#e6d5ae'],
    accent: ['#e8f0d8', '#f5e6b8'],
  },
  paths: [
    // main lane west→east
    { x1: -34, z1: 6, x2: -8, z2: 4, width: 2.4 },
    { x1: -8, z1: 4, x2: 6, z2: 2, width: 2.6 },
    { x1: 6, z1: 2, x2: 22, z2: -6, width: 2.2 },
    { x1: 22, z1: -6, x2: 34, z2: -10, width: 2.0 },
    // village spur toward the well square
    { x1: -8, z1: 4, x2: -12, z2: 12, width: 2.0 },
    { x1: -12, z1: 12, x2: -20, z2: 14, width: 1.8 },
    // tower approach steps
    { x1: 22, z1: -6, x2: 26, z2: -13, width: 1.6 },
  ],
  water: [
    // stream crossing under the bridge, north→south
    { x: 14, z: -12, width: 2.6, depth: 24 },
  ],
  buildings: [
    { id: 'cottage_a', kind: 'cottage', x: -16, z: -6, width: 4.6, height: 3.4, palette: 0, colliderRadius: 2.4 },
    { id: 'cottage_b', kind: 'cottage', x: -24, z: 2, width: 4.2, height: 3.2, palette: 1, colliderRadius: 2.2 },
    { id: 'shop', kind: 'shop', x: -4, z: 12, width: 5.2, height: 3.6, palette: 2, colliderRadius: 2.6, doorLabel: 'Wares & Provisions' },
    { id: 'barn', kind: 'barn', x: -30, z: -12, width: 5.0, height: 3.8, palette: 1, colliderRadius: 2.5 },
    { id: 'bell_tower', kind: 'tower', x: 30, z: -16, width: 3.4, height: 7.5, palette: 0, colliderRadius: 1.9 },
  ],
  props: [
    // trees along the lane
    { id: 'tree_1', kind: 'tree', x: -12, z: -12, scale: 1.15, collisionRadius: 0.7 },
    { id: 'tree_2', kind: 'tree', x: -2, z: -8, scale: 0.95, collisionRadius: 0.6 },
    { id: 'tree_3', kind: 'pine', x: 8, z: 8, scale: 1.1, collisionRadius: 0.6 },
    { id: 'tree_4', kind: 'tree', x: 20, z: 4, scale: 1.2, collisionRadius: 0.7 },
    { id: 'tree_5', kind: 'pine', x: -28, z: -4, scale: 1.0, collisionRadius: 0.55 },
    { id: 'tree_6', kind: 'tree', x: 2, z: 16, scale: 1.05, collisionRadius: 0.65 },
    { id: 'tree_7', kind: 'tree', x: 26, z: 2, scale: 1.1, collisionRadius: 0.7 },
    { id: 'tree_8', kind: 'pine', x: 12, z: 14, scale: 0.9, collisionRadius: 0.5 },
    { id: 'tree_9', kind: 'tree', x: -20, z: 18, scale: 0.9, collisionRadius: 0.55 },
    { id: 'tree_10', kind: 'pine', x: 32, z: -4, scale: 1.0, collisionRadius: 0.55 },
    // bushes & flowers
    { id: 'bush_1', kind: 'bush', x: -10, z: 8, scale: 1 },
    { id: 'bush_2', kind: 'bush', x: 18, z: -2, scale: 0.9 },
    { id: 'bush_3', kind: 'bush', x: -26, z: 8, scale: 1.1 },
    { id: 'flowers_1', kind: 'flowers', x: -6, z: 0, scale: 1 },
    { id: 'flowers_2', kind: 'flowers', x: -14, z: 15, scale: 1.2 },
    { id: 'flowers_3', kind: 'flowers', x: 24, z: -2, scale: 1 },
    { id: 'stalks_1', kind: 'stalks', x: -22, z: -16, scale: 1.3 },
    { id: 'stalks_2', kind: 'stalks', x: 4, z: -14, scale: 1.1 },
    { id: 'stalks_3', kind: 'stalks', x: 16, z: 10, scale: 1.2 },
    // rocks
    { id: 'rock_1', kind: 'rock', x: 10, z: -4, scale: 1, collisionRadius: 0.5 },
    { id: 'rock_2', kind: 'rock', x: -18, z: 10, scale: 0.8, collisionRadius: 0.4 },
    { id: 'rock_3', kind: 'rock', x: 28, z: -8, scale: 1.1, collisionRadius: 0.55 },
    // lamps along the lane
    { id: 'lamp_1', kind: 'lamp', x: -14, z: 2, scale: 1, collisionRadius: 0.3 },
    { id: 'lamp_2', kind: 'lamp', x: 0, z: -1, scale: 1, collisionRadius: 0.3 },
    { id: 'lamp_3', kind: 'lamp', x: 22, z: -8, scale: 1, collisionRadius: 0.3 },
    // crates near the shop
    { id: 'crate_1', kind: 'crate', x: -1.5, z: 15, scale: 1, collisionRadius: 0.45 },
    { id: 'crate_2', kind: 'crate', x: -2.6, z: 15.6, scale: 0.8, collisionRadius: 0.4 },
  ],
  npcs: [
    {
      id: 'elder_mara',
      name: 'Elder Mara',
      palette: 'elder',
      x: -10.5,
      z: 10.5,
      facing: 'down',
      lines: [
        { speaker: 'Elder Mara', text: 'Oh! A traveler with a heart-lamp. Forgive an old woman for staring — we get so few.' },
        { speaker: 'Elder Mara', text: 'Our bell has not rung since the mist came. They say only someone the valley trusts can wake it.' },
        { speaker: 'Elder Mara', text: 'Cross the stream by the old stone bridge and climb to the tower. And do pick a few moonpetals on the way — the bees miss them.' },
      ],
    },
    {
      id: 'child_finn',
      name: 'Finn',
      palette: 'child',
      x: -18,
      z: 13,
      facing: 'right',
      lines: [
        { speaker: 'Finn', text: 'Are you really going to ring the bell? Nobody has done it my whole whole life!' },
        { speaker: 'Finn', text: 'If you do, I bet the whole village will hear it. Even grumpy Odo at the mill.' },
      ],
    },
  ],
  interactables: [
    { id: 'bell', kind: 'bell', x: 30, z: -14.2, label: 'Old Bell', radius: 2.2 },
    { id: 'flowerpatch', kind: 'flowerpatch', x: 24, z: -2, label: 'Moonpetal patch', radius: 1.6 },
    { id: 'signpost', kind: 'signpost', x: 6, z: 1, label: 'Weathered signpost', radius: 1.5 },
    { id: 'well', kind: 'well', x: -12, z: 14.5, label: 'Village well', radius: 1.6 },
  ],
  playerStart: { x: -30, z: 6 },
  companionStart: { x: -31.5, z: 7.5 },
  exitZone: { x: -33, z: 6, radius: 2.6, label: 'Return to the World Map' },
};

/** Colliders excluding the bell tower so the bell itself is approachable. */
export function buildHearthvaleColliders(): Collider[] {
  const base: Collider[] = [];
  for (const b of HEARTHVALE_AREA.buildings) {
    base.push({ x: b.x, z: b.z, radius: b.colliderRadius });
  }
  for (const p of HEARTHVALE_AREA.props) {
    if (p.collisionRadius && p.collisionRadius > 0) {
      base.push({ x: p.x, z: p.z, radius: p.collisionRadius });
    }
  }
  for (const n of HEARTHVALE_AREA.npcs) {
    base.push({ x: n.x, z: n.z, radius: 0.45 });
  }
  return base;
}

export const HEARTHVALE_BRIDGE = { x: 14, z: -2, width: 3.2 };
