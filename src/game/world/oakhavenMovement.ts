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

export const OAKHAVEN_MOVE_TO_STOP_DISTANCE = 0.45;

export function normalizeWorldDirection(x: number, z: number): WorldDirection {
  const length = Math.hypot(x, z);
  if (!Number.isFinite(length) || length < 0.000001) {
    return { x: 0, z: 0 };
  }
  return { x: x / length, z: z / length };
}

/** Convert forward/side input into world space using a captured camera heading. */
export function getCameraRelativeWorldDirection(
  forwardInput: number,
  sideInput: number,
  cameraForward: WorldDirection
): WorldDirection {
  if (![forwardInput, sideInput, cameraForward.x, cameraForward.z].every(Number.isFinite)) {
    return { x: 0, z: 0 };
  }
  const forward = normalizeWorldDirection(cameraForward.x, cameraForward.z);
  if (forward.x === 0 && forward.z === 0) return { x: 0, z: 0 };
  const right = { x: -forward.z, z: forward.x };
  return normalizeWorldDirection(
    forward.x * forwardInput + right.x * sideInput,
    forward.z * forwardInput + right.z * sideInput
  );
}

/** Return a normalized direction to a click target, or zero inside the stop radius. */
export function getMoveToDirection(
  playerX: number,
  playerZ: number,
  targetX: number,
  targetZ: number,
  stopDistance = OAKHAVEN_MOVE_TO_STOP_DISTANCE
): WorldDirection {
  if (![playerX, playerZ, targetX, targetZ, stopDistance].every(Number.isFinite) || stopDistance < 0) {
    return { x: 0, z: 0 };
  }
  const dx = targetX - playerX;
  const dz = targetZ - playerZ;
  const distance = Math.hypot(dx, dz);
  if (distance <= stopDistance) return { x: 0, z: 0 };
  return { x: dx / distance, z: dz / distance };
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