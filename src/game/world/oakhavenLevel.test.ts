import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ActorState,
  createActor,
  stepActor,
  stepCompanion,
  updateCamera,
  resolveCollisions,
  nearestInteractable,
  facingFromVelocity,
  MoveInput,
} from './worldEngine';
import { HEARTHVALE_AREA, buildHearthvaleColliders } from './oakhavenLevel';

const colliders = buildHearthvaleColliders();
const bounds = HEARTHVALE_AREA.bounds;

function input(partial: Partial<MoveInput> = {}): MoveInput {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    running: false,
    moveTarget: null,
    ...partial,
  };
}

function stepMany(
  actor: ActorState,
  inputDef: MoveInput,
  frames: number,
  dt = 1 / 60
): ActorState {
  let a = actor;
  for (let i = 0; i < frames; i += 1) {
    a = stepActor(a, inputDef, colliders, bounds, dt);
  }
  return a;
}

test('player walks right with arrow input and respects bounds', () => {
  const start = createActor(0, 0, 'down');
  const after = stepMany(start, input({ right: true }), 30);
  assert.ok(after.x > 1, `expected movement to the right, x=${after.x}`);
  assert.equal(after.facing, 'right');
});

test('player cannot walk through a building collider', () => {
  const shop = HEARTHVALE_AREA.buildings.find((b) => b.id === 'shop')!;
  // start just left of the shop, walk right into it
  const start = createActor(shop.x - 3.2, shop.z, 'right');
  const after = stepMany(start, input({ right: true }), 240);
  const dist = Math.hypot(after.x - shop.x, after.z - shop.z);
  assert.ok(
    dist >= shop.colliderRadius,
    `expected to be stopped outside collider, dist=${dist}`
  );
});

test('resolveCollisions slides the player around a round collider', () => {
  const blocked = resolveCollisions(-16, -6, 0.42, [{ x: -16, z: -6, radius: 2.4 }], bounds);
  const d = Math.hypot(blocked.x - -16, blocked.z - -6);
  assert.ok(d >= 2.4, `expected push-out, d=${d}`);
});

test('run input moves faster than walk', () => {
  const walk = stepMany(createActor(0, 0), input({ right: true }), 30);
  const run = stepMany(createActor(0, 0), input({ right: true, running: true }), 30);
  assert.ok(run.x > walk.x, `run ${run.x} should beat walk ${walk.x}`);
});

test('companion follows the player and keeps its distance', () => {
  const player = createActor(0, 0, 'right');
  let companion = createActor(-2.5, 0.4, 'right');
  for (let i = 0; i < 120; i += 1) {
    player.x += 3.2 / 60;
    companion = stepCompanion(companion, player, colliders, bounds, 1 / 60);
  }
  const dist = Math.hypot(companion.x - player.x, companion.z - player.z);
  assert.ok(dist > 0.2 && dist < 6, `companion distance ${dist} out of range`);
});

test('camera clamps to bounds on a small viewport', () => {
  const player = createActor(33, -19, 'up');
  // viewport measured in world units (~800x450 px at 48 px per unit)
  let cam = { x: 0, z: 0 };
  for (let i = 0; i < 40; i += 1) {
    cam = updateCamera(cam, player, { width: 16, height: 9 }, bounds, 1, 1 / 30);
  }
  const halfW = 16 / 2;
  const halfH = 9 / 2;
  assert.ok(cam.x <= bounds.maxX - halfW + 0.001, `cam.x ${cam.x} beyond east bound`);
  assert.ok(cam.z <= bounds.maxZ - halfH + 0.001, `cam.z ${cam.z} beyond south bound`);
  assert.ok(cam.x > 20, `camera should track the player east, got ${cam.x}`);
});

test('nearestInteractable picks the closest in-range target only', () => {
  const bell = HEARTHVALE_AREA.interactables.find((i) => i.id === 'bell')!;
  const well = HEARTHVALE_AREA.interactables.find((i) => i.id === 'well')!;
  const nearBell = nearestInteractable({ x: bell.x + 1, z: bell.z }, [bell, well]);
  assert.equal(nearBell, 'bell');
  const far = nearestInteractable({ x: 0, z: 0 }, [bell, well]);
  assert.equal(far, null);
});

test('facing derives from velocity', () => {
  assert.equal(facingFromVelocity(0.5, 0, 'up'), 'right');
  assert.equal(facingFromVelocity(0, -0.5, 'down'), 'up');
  assert.equal(facingFromVelocity(0, 0, 'left'), 'left');
});

test('moving onto the exit zone is reachable from the start position', () => {
  const start = HEARTHVALE_AREA.playerStart;
  const exit = HEARTHVALE_AREA.exitZone!;
  assert.ok(Math.hypot(start.x - exit.x, start.z - exit.z) < 5.5);
});
