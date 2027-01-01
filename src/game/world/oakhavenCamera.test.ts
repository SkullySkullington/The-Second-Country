import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getOakhavenCameraTargets,
  OAKHAVEN_CAMERA_TUNING,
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
