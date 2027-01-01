import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isWalkableWorldPosition,
  isWithinWorldInteractionRange,
  getCameraRelativeWorldDirection,
  getMoveToDirection,
  normalizeWorldDirection,
} from './oakhavenMovement';

test('world movement normalizes diagonal input without changing straight-line speed', () => {
  assert.deepEqual(normalizeWorldDirection(0, -4), { x: 0, z: -1 });
  const diagonal = normalizeWorldDirection(3, 4);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 1) < 0.000001);
  assert.deepEqual(normalizeWorldDirection(0, 0), { x: 0, z: 0 });
});

test('world collision boundaries prevent walking outside the meadow', () => {
  assert.equal(isWalkableWorldPosition(0, 0, []), true);
  assert.equal(isWalkableWorldPosition(44, 0, []), false);
  assert.equal(isWalkableWorldPosition(0, -44, []), false);
  assert.equal(isWalkableWorldPosition(Number.NaN, 0, []), false);
});

test('world collision circles block obstacles but allow the player to pass around them', () => {
  const obstacles = [{ x: 4, z: -3, radius: 2 }];
  assert.equal(isWalkableWorldPosition(4, -3, obstacles), false);
  assert.equal(isWalkableWorldPosition(6.8, -3, obstacles), true);
});

test('NPC interaction range uses world-space distance', () => {
  assert.equal(isWithinWorldInteractionRange(0, 0, 3, 4, 5), true);
  assert.equal(isWithinWorldInteractionRange(0, 0, 3, 4, 4.9), false);
  assert.equal(isWithinWorldInteractionRange(0, 0, 3, 4, -1), false);
});

test('Oakhaven first-journey objective advances from Elder Mara to the old bell', async () => {
  const { getOakhavenObjective, canRingOakhavenBell } = await import('./oakhavenQuest');
  const start = { elderMaraMet: false, oldBellRung: false };
  assert.equal(getOakhavenObjective(start).title, 'Find Elder Mara');
  assert.equal(canRingOakhavenBell(start), false);

  const metElder = { elderMaraMet: true, oldBellRung: false };
  assert.equal(getOakhavenObjective(metElder).title, 'Ring the old bell');
  assert.equal(canRingOakhavenBell(metElder), true);

  const complete = { elderMaraMet: true, oldBellRung: true };
  assert.equal(getOakhavenObjective(complete).complete, true);
  assert.equal(canRingOakhavenBell(complete), false);
});


test('camera-relative WASD maps forward and right to the visible camera axes', () => {
  assert.deepEqual(
    getCameraRelativeWorldDirection(1, 0, { x: 0, z: -1 }),
    { x: 0, z: -1 }
  );
  assert.deepEqual(
    getCameraRelativeWorldDirection(0, 1, { x: 0, z: -1 }),
    { x: 1, z: 0 }
  );
  const diagonal = getCameraRelativeWorldDirection(1, 1, { x: 0, z: -1 });
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 1) < 0.000001);
  assert.ok(diagonal.x > 0 && diagonal.z < 0);
});

test('camera-relative controls follow a rotated view heading without changing diagonal speed', () => {
  const direction = getCameraRelativeWorldDirection(1, 0, { x: -1, z: 0 });
  assert.deepEqual(direction, { x: -1, z: 0 });
});

test('click-to-move returns a direction for distant points and stops inside the arrival radius', () => {
  assert.deepEqual(getMoveToDirection(0, 0, 3, 4), { x: 0.6, z: 0.8 });
  assert.deepEqual(getMoveToDirection(0, 0, 0.2, 0.2), { x: 0, z: 0 });
  assert.deepEqual(getMoveToDirection(1, 1, 1, 1), { x: 0, z: 0 });
  assert.deepEqual(getMoveToDirection(0, 0, 4, 0, -1), { x: 0, z: 0 });
});
