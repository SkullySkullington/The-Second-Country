export interface WorldCollider {
  x: number;
  z: number;
  radius: number;
}

export const OAKHAVEN_WORLD_BOUNDS = {
  minX: -43,
  maxX: 43,
  minZ: -43,
  maxZ: 26,
} as const;

export interface WorldDirection {
  x: number;
  z: number;
}

export function normalizeWorldDirection(x: number, z: number): WorldDirection {
  const length = Math.hypot(x, z);
  if (!Number.isFinite(length) || length < 0.000001) {
    return { x: 0, z: 0 };
  }
  return { x: x / length, z: z / length };
}

export function isWalkableWorldPosition(
  x: number,
  z: number,
  colliders: readonly WorldCollider[],
  clearance = 0.48
): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (
    x < OAKHAVEN_WORLD_BOUNDS.minX ||
    x > OAKHAVEN_WORLD_BOUNDS.maxX ||
    z < OAKHAVEN_WORLD_BOUNDS.minZ ||
    z > OAKHAVEN_WORLD_BOUNDS.maxZ
  ) {
    return false;
  }
  return !colliders.some(
    (collider) => Math.hypot(x - collider.x, z - collider.z) < collider.radius + clearance
  );
}

export function isWithinWorldInteractionRange(
  playerX: number,
  playerZ: number,
  targetX: number,
  targetZ: number,
  range: number
): boolean {
  if (![playerX, playerZ, targetX, targetZ, range].every(Number.isFinite) || range < 0) {
    return false;
  }
  return Math.hypot(playerX - targetX, playerZ - targetZ) <= range;
}