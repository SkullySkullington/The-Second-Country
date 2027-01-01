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
 * A softly trailing three-quarter camera. The caller eases the heading before
 * asking for a new pose, so the camera can travel around Linden without
 * snapping to each movement input or spinning when he changes direction.
 */
export const OAKHAVEN_CAMERA_TUNING = {
  height: 7.4,
  trailingDistance: 11.8,
  sideOffset: 2.2,
  lookHeight: 1.35,
  lookAhead: 2.7,
  lookSideOffset: 0.24,
  headingDamping: 2.4,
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
  const rightX = -dirZ;
  const rightZ = dirX;

  const x = Number.isFinite(player.x) ? player.x : 0;
  const y = Number.isFinite(player.y) ? player.y : 0;
  const z = Number.isFinite(player.z) ? player.z : 0;

  return {
    position: {
      x: x - dirX * OAKHAVEN_CAMERA_TUNING.trailingDistance + rightX * OAKHAVEN_CAMERA_TUNING.sideOffset,
      y: y + OAKHAVEN_CAMERA_TUNING.height,
      z: z - dirZ * OAKHAVEN_CAMERA_TUNING.trailingDistance + rightZ * OAKHAVEN_CAMERA_TUNING.sideOffset,
    },
    lookAt: {
      x: x + dirX * OAKHAVEN_CAMERA_TUNING.lookAhead + rightX * OAKHAVEN_CAMERA_TUNING.lookSideOffset,
      y: y + OAKHAVEN_CAMERA_TUNING.lookHeight,
      z: z + dirZ * OAKHAVEN_CAMERA_TUNING.lookAhead + rightZ * OAKHAVEN_CAMERA_TUNING.lookSideOffset,
    },
  };
}
