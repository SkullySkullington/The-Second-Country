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

/** User-controlled third-person orbit camera state. */
export interface OakhavenCameraOrbit {
  azimuth: number;
  distance: number;
  elevation: number;
}

export const OAKHAVEN_ORBIT_CAMERA_TUNING = {
  minDistance: 9,
  maxDistance: 21,
  minElevation: 0.3,
  maxElevation: 0.9,
  defaultDistance: Math.hypot(OAKHAVEN_CAMERA_TUNING.trailingDistance, OAKHAVEN_CAMERA_TUNING.height),
  defaultElevation: Math.atan2(OAKHAVEN_CAMERA_TUNING.height, OAKHAVEN_CAMERA_TUNING.trailingDistance),
  rotateRadiansPerPixel: 0.006,
  tiltRadiansPerPixel: 0.004,
  zoomDistancePerWheelUnit: 0.018,
  sideOffset: OAKHAVEN_CAMERA_TUNING.sideOffset,
} as const;

export const DEFAULT_OAKHAVEN_CAMERA_ORBIT: Readonly<OakhavenCameraOrbit> = {
  azimuth: 0,
  distance: OAKHAVEN_ORBIT_CAMERA_TUNING.defaultDistance,
  elevation: OAKHAVEN_ORBIT_CAMERA_TUNING.defaultElevation,
};

function wrapAngle(angle: number): number {
  return ((angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

export function normalizeOakhavenCameraOrbit(
  orbit: OakhavenCameraOrbit
): OakhavenCameraOrbit {
  const fallback = DEFAULT_OAKHAVEN_CAMERA_ORBIT;
  const azimuth = Number.isFinite(orbit.azimuth) ? orbit.azimuth : fallback.azimuth;
  const distance = Number.isFinite(orbit.distance) ? orbit.distance : fallback.distance;
  const elevation = Number.isFinite(orbit.elevation) ? orbit.elevation : fallback.elevation;
  return {
    azimuth: wrapAngle(azimuth),
    distance: Math.min(
      OAKHAVEN_ORBIT_CAMERA_TUNING.maxDistance,
      Math.max(OAKHAVEN_ORBIT_CAMERA_TUNING.minDistance, distance)
    ),
    elevation: Math.min(
      OAKHAVEN_ORBIT_CAMERA_TUNING.maxElevation,
      Math.max(OAKHAVEN_ORBIT_CAMERA_TUNING.minElevation, elevation)
    ),
  };
}

export function rotateOakhavenCamera(
  orbit: OakhavenCameraOrbit,
  azimuthDelta: number,
  elevationDelta = 0
): OakhavenCameraOrbit {
  return normalizeOakhavenCameraOrbit({
    azimuth: orbit.azimuth + (Number.isFinite(azimuthDelta) ? azimuthDelta : 0),
    distance: orbit.distance,
    elevation: orbit.elevation + (Number.isFinite(elevationDelta) ? elevationDelta : 0),
  });
}

export function zoomOakhavenCamera(
  orbit: OakhavenCameraOrbit,
  distanceDelta: number
): OakhavenCameraOrbit {
  return normalizeOakhavenCameraOrbit({
    ...orbit,
    distance: orbit.distance + (Number.isFinite(distanceDelta) ? distanceDelta : 0),
  });
}

/** Forward vector on the ground plane. The world Y axis is always up. */
export function getOakhavenOrbitCameraForward(azimuth: number): CameraMoveDirection {
  const angle = Number.isFinite(azimuth) ? azimuth : 0;
  return { x: Math.sin(angle), z: -Math.cos(angle) };
}

/** Build the camera pose from player position plus the user's orbit and zoom. */
export function getOakhavenOrbitCameraTargets(
  player: CameraFollowPoint,
  requestedOrbit: OakhavenCameraOrbit
): OakhavenCameraPose {
  const orbit = normalizeOakhavenCameraOrbit(requestedOrbit);
  const forward = getOakhavenOrbitCameraForward(orbit.azimuth);
  const rightX = -forward.z;
  const rightZ = forward.x;
  const horizontalDistance = Math.cos(orbit.elevation) * orbit.distance;
  const verticalDistance = Math.sin(orbit.elevation) * orbit.distance;
  const x = Number.isFinite(player.x) ? player.x : 0;
  const y = Number.isFinite(player.y) ? player.y : 0;
  const z = Number.isFinite(player.z) ? player.z : 0;

  return {
    position: {
      x: x - forward.x * horizontalDistance + rightX * OAKHAVEN_ORBIT_CAMERA_TUNING.sideOffset,
      y: y + verticalDistance,
      z: z - forward.z * horizontalDistance + rightZ * OAKHAVEN_ORBIT_CAMERA_TUNING.sideOffset,
    },
    lookAt: {
      x: x + forward.x * OAKHAVEN_CAMERA_TUNING.lookAhead + rightX * OAKHAVEN_CAMERA_TUNING.lookSideOffset,
      y: y + OAKHAVEN_CAMERA_TUNING.lookHeight,
      z: z + forward.z * OAKHAVEN_CAMERA_TUNING.lookAhead + rightZ * OAKHAVEN_CAMERA_TUNING.lookSideOffset,
    },
  };
}
