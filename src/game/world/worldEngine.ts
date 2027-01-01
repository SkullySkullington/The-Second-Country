/**
 * World-space 2.5D engine primitives.
 *
 * Pure logic only — no DOM. The React renderer (WorldCanvas) consumes these
 * types and functions. World space is measured in world units; 1 unit ≈
 * one character height. +x is right, +z is "down the screen" (toward the
 * viewer), so larger z sorts in front.
 */

export interface Vec2 {
  x: number;
  z: number;
}

export type Facing = 'up' | 'down' | 'left' | 'right';

export type PropKind =
  | 'tree'
  | 'pine'
  | 'bush'
  | 'rock'
  | 'flowers'
  | 'fence'
  | 'lamp'
  | 'sign'
  | 'well'
  | 'bridge'
  | 'crate'
  | 'stalks';

export type BuildingKind = 'cottage' | 'shop' | 'tower' | 'barn';

export interface Collider {
  x: number;
  z: number;
  radius: number;
}

export interface BuildingDef {
  id: string;
  kind: BuildingKind;
  x: number;
  z: number;
  /** Visual width in world units (depth-sort key uses z). */
  width: number;
  height: number;
  /** Roof / wall palette variation. */
  palette: number;
  colliderRadius: number;
  doorLabel?: string;
}

export interface PropDef {
  id: string;
  kind: PropKind;
  x: number;
  z: number;
  scale?: number;
  /** Length along x for fences and hedges. */
  length?: number;
  collisionRadius?: number;
}

export interface PathSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
}

export interface WaterBody {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface NpcDef {
  id: string;
  name: string;
  /** Palette id for the villager outfit. */
  palette: NpcPaletteId;
  x: number;
  z: number;
  facing: Facing;
  /** conversation lines; index advances with each interaction */
  lines: NpcLine[];
}

export interface NpcLine {
  speaker: string;
  text: string;
}

export type NpcPaletteId =
  | 'elder'
  | 'merchant'
  | 'child'
  | 'farmer'
  | 'guard'
  | 'herbalist';

export interface InteractableDef {
  id: string;
  kind: 'bell' | 'signpost' | 'flowerpatch' | 'well' | 'mailbox';
  x: number;
  z: number;
  label: string;
  radius: number;
}

export interface WorldObjectiveState {
  metKeeper: boolean;
  rungBell: boolean;
  foundFlowers: boolean;
}

export interface WorldAreaDef {
  id: string;
  name: string;
  introLine: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  /** Ground palette: meadow, path, dirt accent colors. */
  ground: {
    grass: string[];
    path: string[];
    accent: string[];
  };
  paths: PathSegment[];
  water: WaterBody[];
  buildings: BuildingDef[];
  props: PropDef[];
  npcs: NpcDef[];
  interactables: InteractableDef[];
  playerStart: Vec2;
  companionStart: Vec2;
  /** Area exit: walking into this zone closes the world (return to map). */
  exitZone?: { x: number; z: number; radius: number; label: string };
}

export const PLAYER_RADIUS = 0.42;

export interface ActorState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: Facing;
  /** walk-cycle phase in radians; advances while moving */
  animPhase: number;
  speed: number;
  running: boolean;
}

export function createActor(x: number, z: number, facing: Facing = 'down'): ActorState {
  return { x, z, vx: 0, vz: 0, facing, animPhase: 0, speed: 0, running: false };
}

export function facingFromVelocity(vx: number, vz: number, current: Facing): Facing {
  const ax = Math.abs(vx);
  const az = Math.abs(vz);
  if (ax < 0.02 && az < 0.02) return current;
  if (ax > az) return vx > 0 ? 'right' : 'left';
  return vz > 0 ? 'down' : 'up';
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

/** Push a circle out of every collider it overlaps; returns corrected position. */
export function resolveCollisions(
  x: number,
  z: number,
  radius: number,
  colliders: readonly Collider[],
  bounds: WorldAreaDef['bounds']
): Vec2 {
  let px = x;
  let pz = z;
  for (const c of colliders) {
    const dx = px - c.x;
    const dz = pz - c.z;
    const minDist = c.radius + radius;
    const d = Math.hypot(dx, dz);
    if (d < minDist && d > 0.0001) {
      px = c.x + (dx / d) * minDist;
      pz = c.z + (dz / d) * minDist;
    } else if (d <= 0.0001) {
      px = c.x + minDist;
    }
  }
  const clamped = {
    x: Math.min(Math.max(px, bounds.minX + radius), bounds.maxX - radius),
    z: Math.min(Math.max(pz, bounds.minZ + radius), bounds.maxZ - radius),
  };
  return clamped;
}

export interface MoveInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  running: boolean;
  /** click-to-move target in world space, if any */
  moveTarget: Vec2 | null;
}

const WALK_SPEED = 3.2;
const RUN_SPEED = 5.6;

/** Advance one actor by one frame. Returns updated state (pure). */
export function stepActor(
  actor: ActorState,
  input: MoveInput,
  colliders: readonly Collider[],
  bounds: WorldAreaDef['bounds'],
  dt: number
): ActorState {
  let dx = 0;
  let dz = 0;
  if (input.up) dz -= 1;
  if (input.down) dz += 1;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;

  let targetSpeed = input.running ? RUN_SPEED : WALK_SPEED;
  if (dx === 0 && dz === 0 && input.moveTarget) {
    const mx = input.moveTarget.x - actor.x;
    const mz = input.moveTarget.z - actor.z;
    const md = Math.hypot(mx, mz);
    if (md > 0.25) {
      dx = mx / md;
      dz = mz / md;
      targetSpeed = input.running ? RUN_SPEED : WALK_SPEED;
    }
  }

  const mag = Math.hypot(dx, dz);
  let vx = 0;
  let vz = 0;
  if (mag > 0) {
    vx = (dx / mag) * targetSpeed;
    vz = (dz / mag) * targetSpeed;
  }

  const nextX = actor.x + vx * dt;
  const nextZ = actor.z + vz * dt;
  const resolved = resolveCollisions(nextX, nextZ, PLAYER_RADIUS, colliders, bounds);

  const moved = Math.hypot(resolved.x - actor.x, resolved.z - actor.z);
  const actualSpeed = moved / Math.max(dt, 0.0001);
  const blocked = mag > 0 && actualSpeed < targetSpeed * 0.3;

  let animPhase = actor.animPhase;
  if (moved > 0.0005) {
    animPhase += actualSpeed * dt * 2.6;
  }

  return {
    x: resolved.x,
    z: resolved.z,
    vx: blocked ? 0 : vx,
    vz: blocked ? 0 : vz,
    facing: moved > 0.0005 ? facingFromVelocity(vx, vz, actor.facing) : actor.facing,
    animPhase,
    speed: actualSpeed,
    running: input.running,
  };
}

export const COMPANION_CATCH_DISTANCE = 1.15;
export const COMPANION_FOLLOW_DISTANCE = 1.5;

/** Companion trails the actor, easing toward a spot behind the player's heading. */
export function stepCompanion(
  companion: ActorState,
  player: ActorState,
  colliders: readonly Collider[],
  bounds: WorldAreaDef['bounds'],
  dt: number
): ActorState {
  const behind: Vec2 = {
    x: player.x - Math.sin(facingAngle(player.facing)) * COMPANION_FOLLOW_DISTANCE,
    z: player.z - Math.cos(facingAngle(player.facing)) * COMPANION_FOLLOW_DISTANCE * 0.4 + 0.7,
  };
  const dist = distance(companion, player);
  if (dist <= COMPANION_CATCH_DISTANCE) {
    return { ...companion, vx: 0, vz: 0, speed: 0, running: false };
  }
  const target = dist > 4.2 ? player : behind;
  const dx = target.x - companion.x;
  const dz = target.z - companion.z;
  const d = Math.hypot(dx, dz) || 1;
  const catchUp = dist > 3 ? 1.9 : 1;
  const speed = Math.max(
    player.speed * catchUp,
    dist > 3.5 ? 5.5 : 3.4
  );
  const vx = (dx / d) * speed;
  const vz = (dz / d) * speed;
  const step = Math.min(speed * dt, d);
  const resolved = resolveCollisions(
    companion.x + (dx / d) * step,
    companion.z + (dz / d) * step,
    PLAYER_RADIUS * 0.85,
    colliders,
    bounds
  );
  const moved = Math.hypot(resolved.x - companion.x, resolved.z - companion.z);
  return {
    ...companion,
    x: resolved.x,
    z: resolved.z,
    vx: moved > 0.0005 ? vx : 0,
    vz: moved > 0.0005 ? vz : 0,
    facing: moved > 0.0005 ? facingFromVelocity(vx, vz, companion.facing) : companion.facing,
    animPhase: companion.animPhase + (moved > 0.0005 ? speed * dt * 2.6 : 0),
    speed: moved > 0.0005 ? moved / Math.max(dt, 0.0001) : 0,
    running: speed > WALK_SPEED + 0.2,
  };
}

export function facingAngle(facing: Facing): number {
  switch (facing) {
    case 'up':
      return Math.PI / 2;
    case 'left':
      return Math.PI;
    case 'right':
      return 0;
    default:
      return 0;
  }
}

export interface CameraState {
  x: number;
  z: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export const CAMERA_MIN_ZOOM = 0.75;
export const CAMERA_MAX_ZOOM = 1.6;

/** Camera centers on the player, clamped to the area bounds. */
export function updateCamera(
  camera: CameraState,
  player: ActorState,
  viewport: Viewport,
  bounds: WorldAreaDef['bounds'],
  zoom: number,
  dt: number
): CameraState {
  const worldWidth = viewport.width / zoom;
  const worldHeight = viewport.height / zoom;
  const spanX = bounds.maxX - bounds.minX;
  const spanZ = bounds.maxZ - bounds.minZ;
  // If the visible world exceeds the area, center on the area instead of clamping.
  const targetX = worldWidth >= spanX
    ? (bounds.minX + bounds.maxX) / 2
    : clamp(player.x, bounds.minX + worldWidth / 2, bounds.maxX - worldWidth / 2);
  const targetZ = worldHeight >= spanZ
    ? (bounds.minZ + bounds.maxZ) / 2
    : clamp(player.z, bounds.minZ + worldHeight / 2, bounds.maxZ - worldHeight / 2);
  const ease = 1 - Math.exp(-6 * Math.min(dt, 0.1));
  return {
    x: camera.x + (targetX - camera.x) * ease,
    z: camera.z + (targetZ - camera.z) * ease,
  };
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export interface DepthItem {
  z: number;
  draw: () => void;
}

/** Stable back-to-front ordering for world objects and actors. */
export function sortByDepth(items: DepthItem[]): DepthItem[] {
  return [...items].sort((a, b) => a.z - b.z);
}

export function nearestInteractable(
  player: Vec2,
  candidates: readonly { id: string; x: number; z: number; radius: number }[]
): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = distance(player, c);
    if (d <= c.radius && d < bestDist) {
      best = c.id;
      bestDist = d;
    }
  }
  return best;
}

export function buildColliders(area: WorldAreaDef): Collider[] {
  const colliders: Collider[] = [];
  for (const b of area.buildings) {
    colliders.push({ x: b.x, z: b.z, radius: b.colliderRadius });
  }
  for (const p of area.props) {
    const r = p.collisionRadius;
    if (r && r > 0) {
      colliders.push({ x: p.x, z: p.z, radius: r });
    }
  }
  for (const n of area.npcs) {
    colliders.push({ x: n.x, z: n.z, radius: 0.45 });
  }
  for (const it of area.interactables) {
    if (it.kind === 'bell') {
      colliders.push({ x: it.x, z: it.z, radius: 0.8 });
    }
  }
  return colliders;
}

export function isNpcNear(player: Vec2, npc: NpcDef, range = 1.6): boolean {
  return distance(player, npc) <= range;
}

export function isInteractableNear(
  player: Vec2,
  target: InteractableDef
): boolean {
  return distance(player, target) <= target.radius;
}
