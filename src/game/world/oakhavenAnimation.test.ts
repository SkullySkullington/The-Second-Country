import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { stripHorizontalRootMotion } from './oakhavenAnimation';

const roundedValues = (values: ArrayLike<number>) =>
  Array.from(values, (value) => Number(value.toFixed(5)));

test('locomotion root translation is removed horizontally but keeps vertical body motion', () => {
  const model = new THREE.Group();
  const hips = new THREE.Bone();
  hips.name = 'Hips';
  model.add(hips);

  const track = new THREE.VectorKeyframeTrack(
    'Hips.position',
    [0, 0.5, 1],
    [0, 1, 0, 0.8, 1.2, -0.4, 1.7, 1.05, -1.1]
  );
  const clip = new THREE.AnimationClip('walk', 1, [track]);

  assert.equal(stripHorizontalRootMotion(clip, model), 1);
  assert.deepEqual(roundedValues(track.values), [
    0, 1, 0,
    0, 1.2, 0,
    0, 1.05, 0
  ]);
});

test('non-root limb translation and rotation tracks are preserved', () => {
  const model = new THREE.Group();
  const hips = new THREE.Bone();
  hips.name = 'Hips';
  const foot = new THREE.Bone();
  foot.name = 'Foot';
  hips.add(foot);
  model.add(hips);

  const footTrack = new THREE.VectorKeyframeTrack(
    'Foot.position',
    [0, 1],
    [0, 0, 0, 0.2, 0, 0]
  );
  const rotationTrack = new THREE.QuaternionKeyframeTrack(
    'Hips.quaternion',
    [0, 1],
    [0, 0, 0, 1, 0, 0.1, 0, 0.995]
  );
  const clip = new THREE.AnimationClip('walk', 1, [footTrack, rotationTrack]);

  assert.equal(stripHorizontalRootMotion(clip, model), 0);
  assert.deepEqual(roundedValues(footTrack.values), [0, 0, 0, 0.2, 0, 0]);
});

test('named armature parent translations are stripped as root motion', () => {
  const model = new THREE.Group();
  const armature = new THREE.Group();
  armature.name = 'Armature';
  model.add(armature);
  const track = new THREE.VectorKeyframeTrack(
    'Armature.position',
    [0, 1],
    [0, 0, 0, 2, 0, -2]
  );
  const clip = new THREE.AnimationClip('run', 1, [track]);

  assert.equal(stripHorizontalRootMotion(clip, model), 1);
  assert.deepEqual(Array.from(track.values), [0, 0, 0, 0, 0, 0]);
});
