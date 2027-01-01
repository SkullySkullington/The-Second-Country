import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isWalkableWorldPosition,
  isWithinWorldInteractionRange,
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
