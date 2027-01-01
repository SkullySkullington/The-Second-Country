export interface CameraFollowPoint {
  x: number;
  y: number;
  z: number;
}

export interface CameraMoveDirection {
  x: number;
  z: number;
}

export interface OakhavenCameraPose {
  position: CameraFollowPoint;
  lookAt: CameraFollowPoint;
}

/**
 * The camera is deliberately anchored behind the world axes rather than
 * rotated around Linden every time he changes direction. Movement only
 * biases the look target, which keeps the horizon calm while still giving
 * the player a little room to move into.
 */
export const OAKHAVEN_CAMERA_TUNING = {
  height: 8.4,
  trailingDistance: 14.2,
  lookHeight: 1.25,
  lookAhead: 2.15,
  positionDamping: 3.8,
  targetDamping: 5.2,
} as const;

export function getOakhavenCameraTargets(
  player: CameraFollowPoint,
  direction: CameraMoveDirection
): OakhavenCameraPose {
  const rawX = Number.isFinite(direction.x) ? direction.x : 0;
  const rawZ = Number.isFinite(direction.z) ? direction.z : -1;
  const length = Math.hypot(rawX, rawZ);
  const dirX = length > 0.0001 ? rawX / length : 0;
  const dirZ = length > 0.0001 ? rawZ / length : -1;

  const x = Number.isFinite(player.x) ? player.x : 0;
  const y = Number.isFinite(player.y) ? player.y : 0;
  const z = Number.isFinite(player.z) ? player.z : 0;

  return {
    position: {
      x,
      y: y + OAKHAVEN_CAMERA_TUNING.height,
      z: z + OAKHAVEN_CAMERA_TUNING.trailingDistance,
    },
    lookAt: {
      x: x + dirX * OAKHAVEN_CAMERA_TUNING.lookAhead,
      y: y + OAKHAVEN_CAMERA_TUNING.lookHeight,
      z: z + dirZ * OAKHAVEN_CAMERA_TUNING.lookAhead,
    },
  };
}
