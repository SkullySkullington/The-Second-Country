import * as THREE from 'three';

/**
 * Remove horizontal displacement from root/hips translation channels in a
 * locomotion clip. The game owns character travel; animation should supply
 * pose and foot motion, not secretly translate the skeleton a second time.
 *
 * Vertical root motion is deliberately retained so body bounce and weight
 * shifts remain part of the authored animation.
 */
export function stripHorizontalRootMotion(
  clip: THREE.AnimationClip,
  modelRoot: THREE.Object3D
): number {
  let stripped = 0;

  const hasBoneAncestor = (object: THREE.Object3D): boolean => {
    let parent = object.parent;
    while (parent && parent !== modelRoot) {
      if ((parent as THREE.Bone).isBone) return true;
      parent = parent.parent;
    }
    return false;
  };

  const isRootMotionTarget = (object: THREE.Object3D): boolean => {
    if (object === modelRoot) return true;
    if ((object as THREE.Bone).isBone) return !hasBoneAncestor(object);

    const normalizedName = object.name.replace(/[^a-z0-9]/gi, '').toLowerCase();
    const rootName = /^(root|armature|rig|hips?|pelvis|mixamorigroot|mixamorighips)$/.test(normalizedName);
    return rootName || (object.parent === modelRoot && object.children.length > 0 && normalizedName.includes('armature'));
  };

  for (const track of clip.tracks) {
    const parsed = THREE.PropertyBinding.parseTrackName(track.name);
    if (parsed.propertyName !== 'position') continue;
    const valueSize = track.getValueSize();
    if (valueSize !== 3 || track.values.length < 3) continue;

    let target: THREE.Object3D | undefined;
    if (parsed.objectName === 'bones' && parsed.objectIndex) {
      target = modelRoot.getObjectByName(String(parsed.objectIndex));
    }
    if (!target && parsed.nodeName) {
      target = modelRoot.getObjectByName(parsed.nodeName);
      if (!target && parsed.nodeName.includes('/')) {
        target = modelRoot.getObjectByName(parsed.nodeName.split('/').pop() || '');
      }
    }
    if (!target && !parsed.nodeName) target = modelRoot;
    if (!target || !isRootMotionTarget(target)) continue;

    const values = track.values as Float32Array;
    const firstX = values[0];
    const firstZ = values[2];
    for (let offset = 0; offset + 2 < values.length; offset += valueSize) {
      values[offset] = firstX;
      values[offset + 2] = firstZ;
    }
    stripped += 1;
  }

  return stripped;
}
