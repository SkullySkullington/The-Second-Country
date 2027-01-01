import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getOakhavenCameraTargets,
  getOakhavenOrbitCameraForward,
  getOakhavenOrbitCameraTargets,
  normalizeOakhavenCameraOrbit,
  rotateOakhavenCamera,
  zoomOakhavenCamera,
  DEFAULT_OAKHAVEN_CAMERA_ORBIT,
  OAKHAVEN_CAMERA_TUNING,
  OAKHAVEN_ORBIT_CAMERA_TUNING,
} from './oakhavenCamera';

test('camera trails behind the current heading instead of staying on a fixed compass bearing', () => {
  const player = { x: 4, y: 0.5, z: -8 };
  const north = getOakhavenCameraTargets(player, { x: 0, z: -1 });
  const east = getOakhavenCameraTargets(player, { x: 1, z: 0 });
  const southWest = getOakhavenCameraTargets(player, { x: -1, z: 1 });

  assert.notDeepEqual(north.position, east.position);
  assert.notDeepEqual(east.position, southWest.position);
  assert.equal(north.position.x, player.x + OAKHAVEN_CAMERA_TUNING.sideOffset);
  assert.equal(north.position.y, player.y + OAKHAVEN_CAMERA_TUNING.height);
  assert.equal(north.position.z, player.z + OAKHAVEN_CAMERA_TUNING.trailingDistance);
  assert.ok(east.position.x < player.x);
});

test('camera looks ahead in the normalized direction of travel', () => {
  const player = { x: 0, y: 0, z: 0 };
  const east = getOakhavenCameraTargets(player, { x: 5, z: 0 });
  const north = getOakhavenCameraTargets(player, { x: 0, z: -2 });

  assert.ok(east.lookAt.x > 0);
  assert.ok(north.lookAt.z < 0);
  assert.ok(Math.hypot(east.lookAt.x, east.lookAt.z) > OAKHAVEN_CAMERA_TUNING.lookAhead);
});

test('camera falls back to a forward look direction when movement is zero or invalid', () => {
  const idle = getOakhavenCameraTargets({ x: 0, y: 0, z: 0 }, { x: 0, z: 0 });
  const invalid = getOakhavenCameraTargets({ x: 0, y: 0, z: 0 }, { x: Number.NaN, z: Number.POSITIVE_INFINITY });

  assert.ok(idle.position.z > 0);
  assert.ok(idle.lookAt.z < 0);
  assert.equal(invalid.position.x, OAKHAVEN_CAMERA_TUNING.sideOffset);
  assert.ok(invalid.lookAt.z < 0);
});


test('orbit camera defaults preserve the existing three-quarter follow framing', () => {
  const player = { x: 3, y: 0.4, z: -7 };
  const oldPose = getOakhavenCameraTargets(player, { x: 0, z: -1 });
  const orbitPose = getOakhavenOrbitCameraTargets(player, DEFAULT_OAKHAVEN_CAMERA_ORBIT);
  assert.ok(Math.abs(oldPose.position.x - orbitPose.position.x) < 0.000001);
  assert.ok(Math.abs(oldPose.position.y - orbitPose.position.y) < 0.000001);
  assert.ok(Math.abs(oldPose.position.z - orbitPose.position.z) < 0.000001);
  assert.ok(Math.abs(oldPose.lookAt.z - orbitPose.lookAt.z) < 0.000001);
});

test('orbit camera rotates smoothly around the player and updates the movement forward vector', () => {
  const eastOrbit = rotateOakhavenCamera({ ...DEFAULT_OAKHAVEN_CAMERA_ORBIT }, Math.PI / 2);
  const forward = getOakhavenOrbitCameraForward(eastOrbit.azimuth);
  const pose = getOakhavenOrbitCameraTargets({ x: 0, y: 0, z: 0 }, eastOrbit);
  assert.ok(forward.x > 0.999);
  assert.ok(Math.abs(forward.z) < 0.000001);
  assert.ok(pose.position.x < 0);
  assert.ok(pose.lookAt.x > 0);
});

test('camera zoom and elevation stay within comfortable orbit limits', () => {
  const tooClose = zoomOakhavenCamera({ ...DEFAULT_OAKHAVEN_CAMERA_ORBIT }, -1000);
  const tooFar = zoomOakhavenCamera({ ...DEFAULT_OAKHAVEN_CAMERA_ORBIT }, 1000);
  const tooLow = rotateOakhavenCamera({ ...DEFAULT_OAKHAVEN_CAMERA_ORBIT }, 0, -1000);
  const tooHigh = rotateOakhavenCamera({ ...DEFAULT_OAKHAVEN_CAMERA_ORBIT }, 0, 1000);
  assert.equal(tooClose.distance, OAKHAVEN_ORBIT_CAMERA_TUNING.minDistance);
  assert.equal(tooFar.distance, OAKHAVEN_ORBIT_CAMERA_TUNING.maxDistance);
  assert.equal(tooLow.elevation, OAKHAVEN_ORBIT_CAMERA_TUNING.minElevation);
  assert.equal(tooHigh.elevation, OAKHAVEN_ORBIT_CAMERA_TUNING.maxElevation);
});

test('invalid camera orbit values normalize to safe defaults', () => {
  const normalized = normalizeOakhavenCameraOrbit({
    azimuth: Number.NaN,
    distance: Number.POSITIVE_INFINITY,
    elevation: Number.NEGATIVE_INFINITY,
  });
  assert.equal(normalized.azimuth, DEFAULT_OAKHAVEN_CAMERA_ORBIT.azimuth);
  assert.equal(normalized.distance, DEFAULT_OAKHAVEN_CAMERA_ORBIT.distance);
  assert.equal(normalized.elevation, DEFAULT_OAKHAVEN_CAMERA_ORBIT.elevation);
});
