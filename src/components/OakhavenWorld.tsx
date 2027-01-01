import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Camera, Crosshair, Footprints, MessageCircle, RotateCcw, RotateCw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { sound } from '../game/audio';
import { OakhavenProgress } from '../game/types';
import { canRingOakhavenBell, getOakhavenObjective } from '../game/world/oakhavenQuest';
import {
  DEFAULT_OAKHAVEN_CAMERA_ORBIT,
  getOakhavenOrbitCameraForward,
  getOakhavenOrbitCameraTargets,
  rotateOakhavenCamera,
  zoomOakhavenCamera,
} from '../game/world/oakhavenCamera';
import { stripHorizontalRootMotion } from '../game/world/oakhavenAnimation';
import {
  isWalkableWorldPosition,
  isWithinWorldInteractionRange,
  getCameraRelativeWorldDirection,
  getMoveToDirection,
} from '../game/world/oakhavenMovement';

interface OakhavenWorldProps {
  progress: OakhavenProgress;
  onUpdateProgress: (patch: Partial<OakhavenProgress>) => void;
  onClose: () => void;
}

interface PersonRig {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cape: THREE.Group;
}

interface Collider {
  x: number;
  z: number;
  radius: number;
}

const WORLD_LIMIT = 43;

function terrainHeight(x: number, z: number): number {
  return (
    Math.sin(x * 0.082) * 0.34 +
    Math.cos(z * 0.068) * 0.31 +
    Math.sin((x + z) * 0.041) * 0.22
  );
}

function material(color: string, roughness = 0.92): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
}


function createPaintedTexture(
  palette: string[],
  repeatX: number,
  repeatY: number,
  initialSeed: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#fffdf3';
    context.fillRect(0, 0, canvas.width, canvas.height);
    let seed = initialSeed;
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let i = 0; i < 1450; i += 1) {
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      const radiusX = 1.5 + random() * 13;
      const radiusY = 1 + random() * 7;
      context.globalAlpha = 0.12 + random() * 0.16;
      context.fillStyle = palette[Math.floor(random() * palette.length)];
      context.beginPath();
      context.ellipse(x, y, radiusX, radiusY, (random() - 0.5) * 1.2, 0, Math.PI * 2);
      context.fill();
    }

    for (let i = 0; i < 230; i += 1) {
      context.globalAlpha = 0.08 + random() * 0.12;
      context.strokeStyle = palette[Math.floor(random() * palette.length)];
      context.lineWidth = 0.7 + random() * 2.2;
      context.lineCap = 'round';
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(
        x + (random() - 0.5) * 16,
        y + (random() - 0.5) * 12,
        x + (random() - 0.5) * 28,
        y + (random() - 0.5) * 20
      );
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  return texture;
}

function addRibbon(
  scene: THREE.Scene,
  curve: THREE.CatmullRomCurve3,
  width: number,
  color: string,
  lift: number
): THREE.Mesh {
  const segments = 160;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const side = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const left = point.clone().addScaledVector(side, width / 2);
    const right = point.clone().addScaledVector(side, -width / 2);
    left.y = terrainHeight(left.x, left.z) + lift;
    right.y = terrainHeight(right.x, right.z) + lift;
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    uvs.push(0, t * 18, 1, t * 18);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const ribbonTexture = width > 1
    ? createPaintedTexture(
        ['#bca783', '#d7c49f', '#8f7654', '#efe0bc'],
        1,
        1,
        71
      )
    : null;
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color,
      map: ribbonTexture ?? undefined,
      roughness: 1,
      side: THREE.DoubleSide
    })
  );
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function addTree(
  scene: THREE.Scene,
  x: number,
  z: number,
  scale: number,
  phase: number,
  colliders: Collider[],
  windParts: THREE.Group[]
): void {
  const tree = new THREE.Group();
  tree.position.set(x, terrainHeight(x, z), z);
  tree.scale.setScalar(scale);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.3, 2.4, 7),
    material('#765038')
  );
  trunk.position.y = 1.05;
  trunk.castShadow = true;
  tree.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 2.35;
  const greens = ['#527d4b', '#668c55', '#77985e', '#456f47'];
  const clusters = [
    { x: 0, y: 0.55, z: 0, s: 1.18 },
    { x: -0.65, y: 0.2, z: 0.08, s: 0.78 },
    { x: 0.62, y: 0.28, z: -0.08, s: 0.8 },
    { x: 0.05, y: 0.2, z: 0.58, s: 0.72 },
    { x: -0.08, y: 1.05, z: -0.12, s: 0.7 },
  ];
  clusters.forEach((cluster, index) => {
    const leaves = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1, 1),
      material(greens[(index + Math.floor(phase * 10)) % greens.length])
    );
    leaves.position.set(cluster.x, cluster.y, cluster.z);
    leaves.scale.set(cluster.s, cluster.s * 0.88, cluster.s);
    leaves.castShadow = true;
    crown.add(leaves);
  });
  crown.rotation.z = phase * 0.03;
  tree.add(crown);
  windParts.push(crown);
  scene.add(tree);
  colliders.push({ x, z, radius: 1.05 * scale });
}

function addCottage(
  scene: THREE.Scene,
  x: number,
  z: number,
  wallColor: string,
  roofColor: string,
  colliders: Collider[]
): void {
  const house = new THREE.Group();
  house.position.set(x, terrainHeight(x, z), z);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.2, 4.5), material(wallColor));
  walls.position.y = 1.62;
  walls.castShadow = true;
  walls.receiveShadow = true;
  house.add(walls);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.35, 2.5, 4), material(roofColor));
  roof.position.y = 4.32;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  house.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.8, 0.12), material('#68452f'));
  door.position.set(0, 0.92, -2.3);
  house.add(door);

  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), material('#dcae55', 0.48));
  doorKnob.position.set(0.28, 0.94, -2.39);
  house.add(doorKnob);

  [-1.65, 1.65].forEach((windowX) => {
    const windowFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.9, 0.14),
      material('#77563a')
    );
    windowFrame.position.set(windowX, 2.05, -2.31);
    house.add(windowFrame);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.63, 0.65, 0.04),
      new THREE.MeshStandardMaterial({
        color: '#a8c4bb',
        emissive: '#526f5c',
        emissiveIntensity: 0.16,
        roughness: 0.3,
      })
    );
    glass.position.set(windowX, 2.05, -2.4);
    house.add(glass);
  });

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 1.6, 0.7),
    material('#9b7652')
  );
  chimney.position.set(1.45, 4.25, 0.25);
  chimney.castShadow = true;
  house.add(chimney);
  scene.add(house);
  colliders.push({ x, z, radius: 3.4 });
}

function addBellTower(scene: THREE.Scene, x: number, z: number, colliders: Collider[]): THREE.Mesh {
  const tower = new THREE.Group();
  tower.position.set(x, terrainHeight(x, z), z);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.45, 8, 8),
    material('#b6a58a')
  );
  base.position.y = 4;
  base.castShadow = true;
  base.receiveShadow = true;
  tower.add(base);

  const trim = new THREE.Mesh(
    new THREE.CylinderGeometry(2.18, 2.18, 0.32, 8),
    material('#8f7a5d')
  );
  trim.position.y = 6.7;
  tower.add(trim);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.45, 3.1, 8),
    material('#536b59')
  );
  roof.position.y = 9.4;
  roof.castShadow = true;
  tower.add(roof);

  const opening = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.45, 0.13),
    material('#3f4d44')
  );
  opening.position.set(0, 6.2, -2.06);
  tower.add(opening);

  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.5, 0.75, 12),
    new THREE.MeshStandardMaterial({ color: '#c69b45', metalness: 0.62, roughness: 0.34 })
  );
  bell.position.set(0, 6.08, -1.7);
  tower.add(bell);

  const clapper = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    material('#6e4c27', 0.6)
  );
  clapper.position.set(0, 5.55, -1.7);
  tower.add(clapper);
  scene.add(tower);
  colliders.push({ x, z, radius: 2.8 });
  return bell;
}

function addLantern(scene: THREE.Scene, x: number, z: number): void {
  const post = new THREE.Group();
  post.position.set(x, terrainHeight(x, z), z);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.11, 2.5, 8),
    material('#694a2f')
  );
  stem.position.y = 1.25;
  post.add(stem);
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.16, 0.72),
    material('#62472d')
  );
  cap.position.y = 2.65;
  post.add(cap);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.62, 0.48),
    new THREE.MeshStandardMaterial({
      color: '#f6d98e',
      emissive: '#f6b94e',
      emissiveIntensity: 1.15,
      transparent: true,
      opacity: 0.82,
    })
  );
  glass.position.y = 2.25;
  post.add(glass);
  const glow = new THREE.PointLight('#ffcb70', 0.7, 6);
  glow.position.y = 2.25;
  post.add(glow);
  scene.add(post);
}

function createPerson(
  coatColor: string,
  trimColor: string,
  hairColor: string,
  skinColor: string,
  elderly = false
): PersonRig {
  const root = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.96 });
  const trim = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.92 });
  const hair = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.94 });
  const skin = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.88 });
  const leather = new THREE.MeshStandardMaterial({ color: '#62412f', roughness: 0.96 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d9b76c', roughness: 0.58, metalness: 0.12 });
  const ink = new THREE.MeshStandardMaterial({ color: '#392f2b', roughness: 0.82 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: '#fff5e8', roughness: 0.64 });
  const iris = new THREE.MeshStandardMaterial({ color: elderly ? '#667a62' : '#704b35', roughness: 0.58 });

  const tunic = new THREE.Mesh(new THREE.SphereGeometry(0.53, 24, 18), coat);
  tunic.position.set(0, 1.34, 0);
  tunic.scale.set(0.9, 1.15, 0.72);
  tunic.castShadow = true;
  tunic.receiveShadow = true;
  root.add(tunic);

  const lowerTunic = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.52, 0.62, 14, 1),
    coat
  );
  lowerTunic.position.y = 0.97;
  lowerTunic.castShadow = true;
  root.add(lowerTunic);

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.035, 7, 28), trim);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.72;
  root.add(hem);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.045, 7, 28), leather);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 1.19;
  root.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.055), gold);
  buckle.position.set(0, 1.19, -0.39);
  root.add(buckle);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.075, 8, 24), trim);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.86, 0);
  root.add(collar);

  const cape = new THREE.Group();
  cape.position.set(0, 1.79, 0.5);
  const capeShape = new THREE.Shape();
  capeShape.moveTo(-0.39, 0.02);
  capeShape.quadraticCurveTo(0, -0.12, 0.39, 0.02);
  capeShape.quadraticCurveTo(0.48, -0.48, 0.62, -1.04);
  capeShape.quadraticCurveTo(0.19, -0.91, 0, -0.78);
  capeShape.quadraticCurveTo(-0.2, -0.93, -0.62, -1.04);
  capeShape.quadraticCurveTo(-0.48, -0.48, -0.39, 0.02);
  const capeMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(capeShape, 12),
    new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.98, side: THREE.DoubleSide })
  );
  capeMesh.castShadow = true;
  cape.add(capeMesh);
  const capeSeamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.08, 0.012),
    new THREE.Vector3(0, -0.36, 0.012),
    new THREE.Vector3(0, -0.72, 0.012),
  ]);
  const capeSeam = new THREE.Mesh(
    new THREE.TubeGeometry(capeSeamCurve, 10, 0.012, 5, false),
    gold
  );
  cape.add(capeSeam);
  root.add(cape);

  const head = new THREE.Group();
  head.position.set(0, 2.28, -0.015);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.51, 24, 20), skin);
  face.scale.set(0.96, 1.02, 0.82);
  face.castShadow = true;
  head.add(face);

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), hair);
  hairBack.position.set(0, 0.045, 0.105);
  hairBack.scale.set(0.98, 0.88, 0.82);
  head.add(hairBack);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.51, 24, 18), hair);
  hairCap.position.set(0, 0.18, 0.015);
  hairCap.scale.set(1.0, 0.67, 0.91);
  head.add(hairCap);

  const backHairShape = new THREE.Shape();
  backHairShape.moveTo(-0.39, 0.17);
  backHairShape.quadraticCurveTo(0, 0.34, 0.39, 0.17);
  backHairShape.quadraticCurveTo(0.48, -0.03, 0.42, -0.22);
  backHairShape.quadraticCurveTo(0.3, -0.18, 0.23, -0.36);
  backHairShape.quadraticCurveTo(0.12, -0.24, 0.02, -0.42);
  backHairShape.quadraticCurveTo(-0.08, -0.25, -0.2, -0.36);
  backHairShape.quadraticCurveTo(-0.28, -0.18, -0.43, -0.23);
  backHairShape.quadraticCurveTo(-0.47, -0.02, -0.39, 0.17);
  const backHair = new THREE.Mesh(
    new THREE.ExtrudeGeometry(backHairShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.02,
    }),
    hair
  );
  backHair.position.set(0, 0.02, 0.39);
  backHair.castShadow = true;
  head.add(backHair);

  const fringePositions = [
    [-0.29, 0.12, -0.355, 0.24, 0.22, 0.22],
    [-0.1, 0.2, -0.405, 0.25, 0.26, 0.2],
    [0.13, 0.18, -0.4, 0.25, 0.25, 0.2],
    [0.31, 0.1, -0.34, 0.21, 0.23, 0.2],
  ];
  fringePositions.forEach(([x, y, z, sx, sy, sz], index) => {
    const lock = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), hair);
    lock.position.set(x, y, z);
    lock.scale.set(sx / 0.3, sy / 0.3, sz / 0.3);
    lock.rotation.z = index < 2 ? -0.18 : 0.18;
    head.add(lock);
  });

  [-1, 1].forEach((side) => {
    const sideLock = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), hair);
    sideLock.position.set(side * 0.4, -0.15, -0.12);
    sideLock.scale.set(0.78, 1.25, 0.75);
    head.add(sideLock);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), eyeWhite);
    eye.position.set(side * 0.185, -0.015, -0.414);
    eye.scale.set(0.82, 1.08, 0.42);
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.067, 14, 12), iris);
    pupil.position.set(side * 0.185, -0.02, -0.465);
    pupil.scale.set(0.82, 1.08, 0.5);
    head.add(pupil);

    const pupilInk = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), ink);
    pupilInk.position.set(side * 0.185, -0.025, -0.493);
    head.add(pupilInk);

    const eyeSpark = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    eyeSpark.position.set(side * 0.185 - 0.022, 0.018, -0.515);
    head.add(eyeSpark);

    const browCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 0.29, 0.145, -0.397),
      new THREE.Vector3(side * 0.19, 0.19, -0.43),
      new THREE.Vector3(side * 0.09, 0.15, -0.405)
    );
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.018, 5, false), hair);
    head.add(brow);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), skin);
  nose.position.set(0, -0.095, -0.463);
  head.add(nose);

  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.075, -0.19, -0.43),
    new THREE.Vector3(0, -0.245, -0.472),
    new THREE.Vector3(0.075, -0.19, -0.43)
  );
  head.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 10, 0.012, 5, false), ink));

  if (elderly) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), hair);
    bun.position.set(0, 0.1, 0.46);
    bun.scale.set(1, 0.9, 1.1);
    head.add(bun);

    const glassesMaterial = new THREE.MeshStandardMaterial({ color: '#b89454', roughness: 0.42, metalness: 0.28 });
    [-1, 1].forEach((side) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 5, 20), glassesMaterial);
      frame.position.set(side * 0.185, -0.015, -0.49);
      head.add(frame);
    });
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.07, -0.015, -0.49),
      new THREE.Vector3(0, -0.005, -0.505),
      new THREE.Vector3(0.07, -0.015, -0.49),
    ]);
    head.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 6, 0.009, 5, false), glassesMaterial));
  }
  root.add(head);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.44, 1.78, -0.005);
  const leftSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.35, 4, 10), coat);
  leftSleeve.position.set(0, -0.25, 0);
  leftSleeve.rotation.z = -0.12;
  leftSleeve.castShadow = true;
  leftArm.add(leftSleeve);
  const leftCuff = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 16), trim);
  leftCuff.position.set(0, -0.48, 0);
  leftCuff.rotation.x = Math.PI / 2;
  leftArm.add(leftCuff);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skin);
  leftHand.position.set(-0.015, -0.57, -0.015);
  leftArm.add(leftHand);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.44, 1.78, -0.005);
  const rightSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.35, 4, 10), coat);
  rightSleeve.position.set(0, -0.25, 0);
  rightSleeve.rotation.z = 0.12;
  rightSleeve.castShadow = true;
  rightArm.add(rightSleeve);
  const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 16), trim);
  rightCuff.position.set(0, -0.48, 0);
  rightCuff.rotation.x = Math.PI / 2;
  rightArm.add(rightCuff);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skin);
  rightHand.position.set(0.015, -0.57, -0.015);
  rightArm.add(rightHand);
  root.add(rightArm);

  const makeLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0.73, 0);
    const trouser = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135, 0.28, 4, 9),
      elderly ? trim : leather
    );
    trouser.position.y = -0.2;
    trouser.castShadow = true;
    leg.add(trouser);

    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), leather);
    boot.position.set(0, -0.39, -0.13);
    boot.scale.set(0.98, 0.72, 1.42);
    boot.castShadow = true;
    leg.add(boot);

    const sole = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), ink);
    sole.position.set(0, -0.47, -0.13);
    sole.scale.set(1, 0.28, 1.35);
    leg.add(sole);
    root.add(leg);
    return leg;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  if (elderly) {
    const shawl = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14), trim);
    shawl.position.set(0, 1.55, 0.16);
    shawl.scale.set(1.02, 0.72, 0.72);
    root.add(shawl);
    const brooch = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), gold);
    brooch.position.set(0, 1.7, -0.44);
    root.add(brooch);
    root.scale.setScalar(0.92);

    const satchel = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), leather);
    satchel.position.set(0.43, 1.13, 0.25);
    satchel.scale.set(1, 1.05, 0.58);
    root.add(satchel);
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.37, 1.89, 0.2),
      new THREE.Vector3(0.52, 1.55, 0.29),
      new THREE.Vector3(0.45, 1.27, 0.3),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 12, 0.035, 6, false), leather));
  }

  return { root, leftArm, rightArm, leftLeg, rightLeg, cape };
}
function getElderMaraDialogue(progress: OakhavenProgress): string {
  if (!progress.elderMaraMet) {
    return '“The old bell has forgotten its morning song. Follow the lane to the hilltop, Linden. Perhaps you can remind it how to sing.”';
  }
  if (!progress.oldBellRung) {
    return '“The path is quiet, but it is not empty. Go on, Linden. The bell is waiting for a kind hand.”';
  }
  return '“Listen. The whole valley is answering. You have given Oakhaven its morning back.”';
}

export function OakhavenWorld({ progress, onUpdateProgress, onClose }: OakhavenWorldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const cameraOrbitRef = useRef({ ...DEFAULT_OAKHAVEN_CAMERA_ORBIT });
  const onCloseRef = useRef(onClose);
  const onUpdateProgressRef = useRef(onUpdateProgress);
  const progressRef = useRef(progress);
  const nearbyRef = useRef(false);
  const bellNearbyRef = useRef(false);
  const dialogueRef = useRef(false);
  const ringBellTimerRef = useRef(0);
  const [canTalk, setCanTalk] = useState(false);
  const [canRingBell, setCanRingBell] = useState(false);
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [dialogueMessage, setDialogueMessage] = useState('');
  const [webglError, setWebglError] = useState(false);
  const [playerAssetError, setPlayerAssetError] = useState(false);
  const [companionAssetError, setCompanionAssetError] = useState(false);
  const [environmentAssetError, setEnvironmentAssetError] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onUpdateProgressRef.current = onUpdateProgress;
  }, [onUpdateProgress]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.domElement.className = 'absolute inset-0 h-full w-full outline-none';
    renderer.domElement.setAttribute('aria-label', 'Three-dimensional Oakhaven meadow. Use WASD or arrow keys to walk, click the ground to move, and press E near Elder Mara to speak.');
    renderer.domElement.tabIndex = 0;
    renderer.domElement.style.touchAction = 'none';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#a9c9d0');
    scene.fog = new THREE.Fog('#b9d2cb', 58, 128);
    const camera = new THREE.PerspectiveCamera(43, host.clientWidth / host.clientHeight, 0.1, 180);
    cameraOrbitRef.current = { ...DEFAULT_OAKHAVEN_CAMERA_ORBIT };
    const initialCameraPose = getOakhavenOrbitCameraTargets(
      { x: 0, y: terrainHeight(0, 15), z: 15 },
      cameraOrbitRef.current
    );
    camera.position.set(
      initialCameraPose.position.x,
      initialCameraPose.position.y,
      initialCameraPose.position.z
    );

    const hemisphere = new THREE.HemisphereLight('#f1f2df', '#66785a', 1.65);
    scene.add(hemisphere);
    const sun = new THREE.DirectionalLight('#ffe2b2', 2.35);
    sun.position.set(-22, 32, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -40;
    sun.shadow.camera.right = 40;
    sun.shadow.camera.top = 40;
    sun.shadow.camera.bottom = -40;
    sun.shadow.bias = -0.00025;
    scene.add(sun);

    const groundGeometry = new THREE.PlaneGeometry(100, 100, 92, 92);
    const groundPositions = groundGeometry.attributes.position as THREE.BufferAttribute;
    const groundColors: number[] = [];
    const low = new THREE.Color('#74915e');
    const high = new THREE.Color('#8ea56c');
    for (let i = 0; i < groundPositions.count; i += 1) {
      const x = groundPositions.getX(i);
      const z = -groundPositions.getY(i);
      const height = terrainHeight(x, z);
      groundPositions.setZ(i, height);
      const variation = Math.max(0, Math.min(1, (Math.sin(x * 0.19 + z * 0.09) + 1) * 0.5));
      const shade = low.clone().lerp(high, variation * 0.52 + (height + 0.6) * 0.12);
      groundColors.push(shade.r, shade.g, shade.b);
    }
    groundGeometry.setAttribute('color', new THREE.Float32BufferAttribute(groundColors, 3));
    groundGeometry.rotateX(-Math.PI / 2);
    groundGeometry.computeVertexNormals();
    const meadowTexture = createPaintedTexture(
      ['#8aa66b', '#b4bd78', '#d9cf9b', '#668d5c', '#f3e7bd'],
      16,
      16,
      19
    );
    const ground = new THREE.Mesh(
      groundGeometry,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: meadowTexture,
        roughness: 1
      })
    );
    ground.receiveShadow = true;
    scene.add(ground);

    const pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, terrainHeight(0, 15), 15),
      new THREE.Vector3(-1.4, terrainHeight(-1.4, 5), 5),
      new THREE.Vector3(-1.1, terrainHeight(-1.1, -6), -6),
      new THREE.Vector3(2.6, terrainHeight(2.6, -16), -16),
      new THREE.Vector3(7.2, terrainHeight(7.2, -27), -27),
      new THREE.Vector3(8.5, terrainHeight(8.5, -36), -36),
    ]);
    addRibbon(scene, pathCurve, 3.25, '#bca783', 0.055);
    addRibbon(scene, pathCurve, 0.12, '#d7c49f', 0.085);

    const distantHills = [
      [-39, -32, 15, 7, 10, '#8ba477'],
      [-34, 2, 16, 8, 13, '#79966f'],
      [37, -31, 18, 9, 13, '#839d76'],
      [38, 10, 17, 8, 12, '#92a778'],
      [0, -48, 25, 10, 14, '#8ba17b'],
    ];
    distantHills.forEach((item) => {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(1, 18, 14),
        material(item[5] as string)
      );
      hill.position.set(item[0] as number, -1.6, item[1] as number);
      hill.scale.set(item[2] as number, item[3] as number, item[4] as number);
      hill.receiveShadow = true;
      scene.add(hill);
    });

    const colliders: Collider[] = [];
    const windParts: THREE.Group[] = [];
    const treeAnchors: Array<[number, number, number]> = [
      [-15, 15, 1.15], [-24, 10, 1.35], [18, 13, 1.2], [28, 6, 1.45],
      [-29, -4, 1.15], [29, -11, 1.25], [-27, -23, 1.45], [27, -28, 1.4],
      [-17, -34, 1.25], [20, -39, 1.3], [-37, -29, 1.1], [37, -2, 1.25],
      [-38, 15, 1.25], [39, 19, 1.15], [-11, -12, 0.95], [16, -8, 0.9],
      [-20, 1, 1.1], [24, -20, 0.95], [-34, -15, 1.0], [34, -35, 1.1],
      [-8, 27, 1.4], [10, 28, 1.25], [31, 26, 1.25], [-30, 28, 1.3],
    ];
    treeAnchors.forEach((anchor) => {
      colliders.push({ x: anchor[0], z: anchor[1], radius: 1.05 * anchor[2] });
    });

    const cottageAnchors: Array<[number, number, number]> = [
      [-16, -22, Math.PI * 0.5],
      [19, -29, -Math.PI * 0.5],
    ];
    cottageAnchors.forEach(([x, z]) => colliders.push({ x, z, radius: 3.4 }));

    const setAuthoredModelShadows = (root: THREE.Object3D) => {
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });
    };

    const environmentLoader = new GLTFLoader();
    environmentLoader.load(
      import.meta.env.BASE_URL + 'assets/environment/orchard-tree.glb',
      (gltf) => {
        if (disposed) return;
        treeAnchors.forEach(([x, z, scale], index) => {
          const tree = gltf.scene.clone(true);
          tree.position.set(x, terrainHeight(x, z), z);
          tree.scale.setScalar(scale);
          tree.rotation.y = index * 0.71;
          setAuthoredModelShadows(tree);
          windParts.push(tree);
          scene.add(tree);
        });
      },
      undefined,
      (error) => {
        console.error('Unable to load free CC0 orchard tree model.', error);
        if (!disposed) setEnvironmentAssetError(true);
      }
    );
    environmentLoader.load(
      import.meta.env.BASE_URL + 'assets/environment/red-roof-cottage.glb',
      (gltf) => {
        if (disposed) return;
        cottageAnchors.forEach(([x, z, rotation]) => {
          const cottage = gltf.scene.clone(true);
          cottage.position.set(x, terrainHeight(x, z), z);
          cottage.scale.setScalar(1.12);
          cottage.rotation.y = rotation;
          setAuthoredModelShadows(cottage);
          scene.add(cottage);
        });
      },
      undefined,
      (error) => {
        console.error('Unable to load free CC0 cottage model.', error);
        if (!disposed) setEnvironmentAssetError(true);
      }
    );
    const oldBell = addBellTower(scene, 8.5, -39, colliders);
    addLantern(scene, -2.3, 5.5);
    addLantern(scene, -0.8, -9.5);
    addLantern(scene, 5.5, -23.5);

    const grassGeometry = new THREE.ConeGeometry(0.065, 0.48, 4);
    const grassMaterial = material('#829d5b');
    const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, 2280);
    const dummy = new THREE.Object3D();
    let seed = 19;
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const roadPoints = pathCurve.getPoints(60);
    let grassIndex = 0;
    let tuftCount = 0;
    while (tuftCount < 760) {
      const x = (random() - 0.5) * 78;
      const z = (random() - 0.5) * 78;
      const alongPath = roadPoints.some((p) => Math.hypot(p.x - x, p.z - z) < 2.3);
      const nearHouse = (Math.hypot(x + 16, z + 22) < 5.2) || (Math.hypot(x - 19, z + 29) < 5.2);
      if (alongPath || nearHouse || Math.hypot(x, z - 15) < 2.3) continue;
      const groundY = terrainHeight(x, z);
      const size = 0.68 + random() * 0.95;
      for (let blade = 0; blade < 3; blade += 1) {
        const angle = (blade * Math.PI * 2) / 3 + random() * 0.3;
        const spread = 0.055 + random() * 0.035;
        dummy.position.set(
          x + Math.cos(angle) * spread,
          groundY + 0.2 * size,
          z + Math.sin(angle) * spread
        );
        dummy.rotation.set(
          0,
          angle + random() * 0.5,
          (random() - 0.5) * 0.18
        );
        dummy.scale.set(
          size * (0.72 + random() * 0.28),
          size * (0.82 + random() * 0.3),
          size * (0.76 + random() * 0.26)
        );
        dummy.updateMatrix();
        grass.setMatrixAt(grassIndex, dummy.matrix);
        grassIndex += 1;
      }
      tuftCount += 1;
    }
    grass.instanceMatrix.needsUpdate = true;
    scene.add(grass);

    const flowerGeometry = new THREE.SphereGeometry(0.095, 10, 8);
    const flowerMaterial = new THREE.MeshStandardMaterial({ color: '#f6e5b0', roughness: 0.72 });
    const flowers = new THREE.InstancedMesh(flowerGeometry, flowerMaterial, 280);
    const flowerCenterGeometry = new THREE.SphereGeometry(0.045, 8, 6);
    const flowerCenterMaterial = new THREE.MeshStandardMaterial({ color: '#dba44e', roughness: 0.7 });
    const flowerCenters = new THREE.InstancedMesh(flowerCenterGeometry, flowerCenterMaterial, 56);
    const flowerDummy = new THREE.Object3D();
    const flowerCenterDummy = new THREE.Object3D();
    for (let i = 0; i < 56; i += 1) {
      const x = (random() - 0.5) * 58;
      const z = (random() - 0.5) * 58;
      const flowerY = terrainHeight(x, z) + 0.2;
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = (Math.PI * 2 * petal) / 5;
        flowerDummy.position.set(
          x + Math.cos(angle) * 0.12,
          flowerY,
          z + Math.sin(angle) * 0.12
        );
        flowerDummy.rotation.set(0, -angle, 0);
        flowerDummy.scale.set(0.86, 0.58, 1);
        flowerDummy.updateMatrix();
        flowers.setMatrixAt(i * 5 + petal, flowerDummy.matrix);
        const bloomColors = ['#fff0c8', '#e6b7a9', '#c9c6e8', '#f0d994'];
        flowers.setColorAt(i * 5 + petal, new THREE.Color(bloomColors[i % bloomColors.length]));
      }
      flowerCenterDummy.position.set(x, flowerY + 0.025, z);
      flowerCenterDummy.scale.setScalar(0.95);
      flowerCenterDummy.updateMatrix();
      flowerCenters.setMatrixAt(i, flowerCenterDummy.matrix);
    }
    flowers.instanceMatrix.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    flowerCenters.instanceMatrix.needsUpdate = true;
    scene.add(flowers);
    scene.add(flowerCenters);

    const cloudParts: THREE.Group[] = [];
    for (let i = 0; i < 5; i += 1) {
      const cloud = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({
        color: '#fff9e9',
        transparent: true,
        opacity: 0.62,
        roughness: 1,
        depthWrite: false,
      });
      for (let j = 0; j < 4; j += 1) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), cloudMat);
        puff.position.set(j * 1.12 - 1.7, Math.sin(j) * 0.28, 0);
        puff.scale.set(1.5, 0.48 + (j % 2) * 0.16, 0.68);
        cloud.add(puff);
      }
      cloud.position.set(-28 + i * 15, 18 + (i % 2) * 2, -35 - (i % 3) * 5);
      cloudParts.push(cloud);
      scene.add(cloud);
    }

    // Linden is a real skinned CC0 GLB. The asset-sync script downloads this
    // SHA-pinned model before dev/build; do not recreate him with primitives.
    const player = { root: new THREE.Group() };
    player.root.position.set(0, terrainHeight(0, 15), 15);
    player.root.rotation.y = Math.PI; // Carve characters face +Z; Oakhaven's opening path is -Z.
    player.root.scale.setScalar(1.22);
    scene.add(player.root);

    let playerMixer: THREE.AnimationMixer | null = null;
    let activePlayerAction: THREE.AnimationAction | null = null;
    let activePlayerActionName = '';
    const playerActions = new Map<string, THREE.AnimationAction>();
    const playPlayerAnimation = (name: string) => {
      const action = playerActions.get(name);
      if (!action || activePlayerActionName === name) return;
      action.reset();
      action.enabled = true;
      action.setEffectiveTimeScale(1);
      action.setEffectiveWeight(1);
      action.fadeIn(activePlayerAction ? 0.18 : 0.08).play();
      activePlayerAction?.fadeOut(0.18);
      activePlayerAction = action;
      activePlayerActionName = name;
    };

    const playerLoader = new GLTFLoader();
    playerLoader.load(
      `${import.meta.env.BASE_URL}assets/characters/linden.glb`,
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((object) => {
            const mesh = object as THREE.Mesh;
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
              const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              materials.forEach((item) => item.dispose());
            }
          });
          return;
        }

        gltf.scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        player.root.add(gltf.scene);
        playerMixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach((clip) => {
          const name = clip.name.trim().toLowerCase();
          if (['walk', 'run'].includes(name)) {
            const strippedTracks = stripHorizontalRootMotion(clip, gltf.scene);
            if (strippedTracks > 0) {
              console.debug(`[Oakhaven] Removed ${strippedTracks} horizontal root-motion track(s) from Linden ${name}.`);
            }
          }
          const action = playerMixer!.clipAction(clip);
          const isLocomotion = ['idle', 'walk', 'run'].includes(name);
          action.setLoop(isLocomotion ? THREE.LoopRepeat : THREE.LoopOnce, isLocomotion ? Infinity : 1);
          action.clampWhenFinished = !isLocomotion;
          playerActions.set(name, action);
        });
        playPlayerAnimation('idle');
        setPlayerAssetError(false);
      },
      undefined,
      (error) => {
        console.error('Unable to load Linden CC0 character model.', error);
        if (!disposed) setPlayerAssetError(true);
      }
    );

    // Bramble is a real CC0 skinned creature with its own expressive clip set.
    const bramble = { root: new THREE.Group() };
    bramble.root.position.set(-1.35, terrainHeight(-1.35, 16.2), 16.2);
    bramble.root.scale.setScalar(2.4);
    scene.add(bramble.root);

    let brambleMixer: THREE.AnimationMixer | null = null;
    let activeBrambleAction: THREE.AnimationAction | null = null;
    let activeBrambleActionName = '';
    const brambleActions = new Map<string, THREE.AnimationAction>();
    const playBrambleAnimation = (name: string) => {
      const action = brambleActions.get(name);
      if (!action || activeBrambleActionName === name) return;
      action.reset();
      action.enabled = true;
      action.setEffectiveTimeScale(1);
      action.setEffectiveWeight(1);
      action.fadeIn(activeBrambleAction ? 0.2 : 0.08).play();
      activeBrambleAction?.fadeOut(0.2);
      activeBrambleAction = action;
      activeBrambleActionName = name;
    };

    const brambleLoader = new GLTFLoader();
    brambleLoader.load(
      import.meta.env.BASE_URL + 'assets/characters/bramble.glb',
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((object) => {
            const mesh = object as THREE.Mesh;
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
              const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              materials.forEach((item) => item.dispose());
            }
          });
          return;
        }

        gltf.scene.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        bramble.root.add(gltf.scene);
        brambleMixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach((clip) => {
          const name = clip.name.trim().toLowerCase();
          if (['move', 'run'].includes(name)) {
            const strippedTracks = stripHorizontalRootMotion(clip, gltf.scene);
            if (strippedTracks > 0) {
              console.debug(`[Oakhaven] Removed ${strippedTracks} horizontal root-motion track(s) from Bramble ${name}.`);
            }
          }
          const action = brambleMixer!.clipAction(clip);
          const isLocomotion = ['idle', 'move', 'run'].includes(name);
          action.setLoop(isLocomotion ? THREE.LoopRepeat : THREE.LoopOnce, isLocomotion ? Infinity : 1);
          action.clampWhenFinished = !isLocomotion;
          brambleActions.set(name, action);
        });
        playBrambleAnimation('idle');
        setCompanionAssetError(false);
      },
      undefined,
      (error) => {
        console.error('Unable to load Bramble CC0 companion model.', error);
        if (!disposed) setCompanionAssetError(true);
      }
    );

    const npc = createPerson('#8b765c', '#d3bd89', '#d5c4a0', '#d6aa87', true);
    npc.root.position.set(9, terrainHeight(9, -24), -24);
    npc.root.rotation.y = Math.PI * 0.78;
    scene.add(npc.root);
    colliders.push({ x: 9, z: -24, radius: 0.82 });

    const targetMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.58, 32),
      new THREE.MeshBasicMaterial({ color: '#f4d27b', side: THREE.DoubleSide })
    );
    targetMarker.rotation.x = -Math.PI / 2;
    targetMarker.position.y = 0.08;
    targetMarker.visible = false;
    scene.add(targetMarker);

    const keys = keysRef.current;
    keys.clear();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const targetPoint = new THREE.Vector3();
    let hasTarget = false;
    let worldTime = 0;
    let talkUiTimer = 0;
    let frame = 0;

    const activeTouches = new Map<number, { x: number; y: number }>();
    let orbitPointerId: number | null = null;
    let previousOrbitPointer = { x: 0, y: 0 };
    let previousTouchDistance = 0;
    let previousTouchCenter = { x: 0, y: 0 };

    const setMoveTargetFromPointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersections = raycaster.intersectObject(ground, false);
      if (!intersections.length) return;
      targetPoint.copy(intersections[0].point);
      targetPoint.x = THREE.MathUtils.clamp(targetPoint.x, -WORLD_LIMIT + 1, WORLD_LIMIT - 1);
      targetPoint.z = THREE.MathUtils.clamp(targetPoint.z, -WORLD_LIMIT + 1, 25);
      hasTarget = true;
      targetMarker.position.set(targetPoint.x, terrainHeight(targetPoint.x, targetPoint.z) + 0.08, targetPoint.z);
      targetMarker.visible = true;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (dialogueRef.current) return;

      if (event.pointerType === 'touch') {
        activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
        renderer.domElement.setPointerCapture(event.pointerId);
        if (activeTouches.size === 1) {
          setMoveTargetFromPointer(event);
        } else {
          hasTarget = false;
          targetMarker.visible = false;
          const touches = [...activeTouches.values()];
          const [first, second] = touches;
          previousTouchDistance = Math.hypot(first.x - second.x, first.y - second.y);
          previousTouchCenter = { x: (first.x + second.x) * 0.5, y: (first.y + second.y) * 0.5 };
        }
        event.preventDefault();
        return;
      }

      if (event.button === 2 || event.button === 1) {
        orbitPointerId = event.pointerId;
        previousOrbitPointer = { x: event.clientX, y: event.clientY };
        renderer.domElement.setPointerCapture(event.pointerId);
        event.preventDefault();
        return;
      }
      if (event.button !== 0) return;
      event.preventDefault();
      setMoveTargetFromPointer(event);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (orbitPointerId === event.pointerId) {
        const deltaX = event.clientX - previousOrbitPointer.x;
        const deltaY = event.clientY - previousOrbitPointer.y;
        previousOrbitPointer = { x: event.clientX, y: event.clientY };
        cameraOrbitRef.current = rotateOakhavenCamera(
          cameraOrbitRef.current,
          -deltaX * 0.006,
          -deltaY * 0.004
        );
        return;
      }

      if (event.pointerType !== 'touch' || !activeTouches.has(event.pointerId)) return;
      activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (activeTouches.size < 2) return;

      const touches = [...activeTouches.values()];
      const [first, second] = touches;
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const center = { x: (first.x + second.x) * 0.5, y: (first.y + second.y) * 0.5 };
      if (previousTouchDistance > 0) {
        cameraOrbitRef.current = zoomOakhavenCamera(
          cameraOrbitRef.current,
          (previousTouchDistance - distance) * 0.035
        );
        cameraOrbitRef.current = rotateOakhavenCamera(
          cameraOrbitRef.current,
          -(center.x - previousTouchCenter.x) * 0.005,
          -(center.y - previousTouchCenter.y) * 0.0035
        );
      }
      previousTouchDistance = distance;
      previousTouchCenter = center;
      event.preventDefault();
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (orbitPointerId === event.pointerId) orbitPointerId = null;
      if (activeTouches.delete(event.pointerId)) {
        if (activeTouches.size < 2) {
          previousTouchDistance = 0;
        } else {
          const touches = [...activeTouches.values()];
          const [first, second] = touches;
          previousTouchDistance = Math.hypot(first.x - second.x, first.y - second.y);
          previousTouchCenter = { x: (first.x + second.x) * 0.5, y: (first.y + second.y) * 0.5 };
        }
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (dialogueRef.current) return;
      event.preventDefault();
      cameraOrbitRef.current = zoomOakhavenCamera(
        cameraOrbitRef.current,
        event.deltaY * 0.018
      );
    };

    const handleContextMenu = (event: MouseEvent) => event.preventDefault();

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
      }
      if (key === 'escape') {
        if (dialogueRef.current) {
          dialogueRef.current = false;
          setDialogueOpen(false);

          onCloseRef.current();
        }
        return;
      }
      if (key === 'e' && !event.repeat) {
        if (dialogueRef.current) {
          dialogueRef.current = false;
          setDialogueOpen(false);
        } else if (bellNearbyRef.current && canRingOakhavenBell(progressRef.current)) {
          progressRef.current = { ...progressRef.current, oldBellRung: true };
          onUpdateProgressRef.current({ oldBellRung: true });
          ringBellTimerRef.current = 2.6;
          sound.playVictory();
        } else if (nearbyRef.current) {
          setDialogueMessage(getElderMaraDialogue(progressRef.current));
          if (!progressRef.current.elderMaraMet) {
            progressRef.current = { ...progressRef.current, elderMaraMet: true };
            onUpdateProgressRef.current({ elderMaraMet: true });
          }
          dialogueRef.current = true;
          setDialogueOpen(true);
          sound.playPageTurn();
        }
        return;
      }
      if (!dialogueRef.current) keys.add(key);
    };

    const handleKeyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
    const handleBlur = () => {
      keys.clear();
      activeTouches.clear();
      orbitPointerId = null;
      previousTouchDistance = 0;
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerUp);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });
    renderer.domElement.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    const resizeObserver = new ResizeObserver(() => {
      if (!host.clientWidth || !host.clientHeight) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    });
    resizeObserver.observe(host);

    const cameraPositionTarget = new THREE.Vector3();
    const cameraLookTarget = new THREE.Vector3(
      initialCameraPose.lookAt.x,
      initialCameraPose.lookAt.y,
      initialCameraPose.lookAt.z
    );
    const cameraLookTargetDesired = new THREE.Vector3();
    const movement = new THREE.Vector3();
    const clock = new THREE.Clock();

    const animate = () => {
      frame = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.04);
      worldTime += delta;
      const forwardInput = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'));
      const sideInput = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
      const hasDirectionalInput = forwardInput !== 0 || sideInput !== 0;

      // WASD and arrow input stay aligned with the user's current orbit view.
      const cameraForward = getOakhavenOrbitCameraForward(cameraOrbitRef.current.azimuth);
      const direction = hasDirectionalInput
        ? getCameraRelativeWorldDirection(forwardInput, sideInput, cameraForward)
        : { x: 0, z: 0 };
      movement.set(direction.x, 0, direction.z);
      if (hasDirectionalInput) {
        hasTarget = false;
        targetMarker.visible = false;
      }

      const sprinting = keys.has('shift');
      const walkSpeed = 3.35;
      const runSpeed = 5.55;
      const moveSpeed = sprinting ? runSpeed : walkSpeed;
      let desired = movement.clone();
      let requestedMovement = hasDirectionalInput;
      let targetDistance = Number.POSITIVE_INFINITY;

      if (!hasDirectionalInput && hasTarget) {
        const targetDirection = getMoveToDirection(
          player.root.position.x,
          player.root.position.z,
          targetPoint.x,
          targetPoint.z
        );
        desired.set(targetDirection.x, 0, targetDirection.z);
        targetDistance = Math.hypot(
          targetPoint.x - player.root.position.x,
          targetPoint.z - player.root.position.z
        );
        requestedMovement = desired.lengthSq() > 0;
        if (!requestedMovement) {
          hasTarget = false;
          targetMarker.visible = false;
        }
      }

      let playerMoved = false;
      let actualPlayerSpeed = 0;
      if (requestedMovement && !dialogueRef.current) {
        const travelDistance = hasTarget
          ? Math.min(moveSpeed * delta, targetDistance)
          : moveSpeed * delta;
        const previousX = player.root.position.x;
        const previousZ = player.root.position.z;
        const nextX = previousX + desired.x * travelDistance;
        const nextZ = previousZ + desired.z * travelDistance;

        // Resolve each axis independently so the player can slide around
        // the edge of a collider instead of sticking on its corner.
        if (isWalkableWorldPosition(nextX, previousZ, colliders)) {
          player.root.position.x = nextX;
        }
        if (isWalkableWorldPosition(player.root.position.x, nextZ, colliders)) {
          player.root.position.z = nextZ;
        }

        const movedX = player.root.position.x - previousX;
        const movedZ = player.root.position.z - previousZ;
        const movedDistance = Math.hypot(movedX, movedZ);
        if (movedDistance > 0.0005) {
          playerMoved = true;
          actualPlayerSpeed = movedDistance / Math.max(delta, 0.0001);
          player.root.position.y = terrainHeight(player.root.position.x, player.root.position.z);
          player.root.rotation.y = Math.atan2(movedX, movedZ);
        } else if (hasTarget) {
          // Do not keep a walk cycle playing against an unreachable click target.
          hasTarget = false;
          targetMarker.visible = false;
        }

        if (
          hasTarget &&
          Math.hypot(targetPoint.x - player.root.position.x, targetPoint.z - player.root.position.z) <= 0.45
        ) {
          hasTarget = false;
          targetMarker.visible = false;
        }
      }

      const desiredAnimation = playerMoved
        ? (sprinting ? 'run' : 'walk')
        : 'idle';
      playPlayerAnimation(desiredAnimation);
      if (playerMoved) {
        const nominalAnimationSpeed = sprinting ? runSpeed : walkSpeed;
        playerActions.get(desiredAnimation)?.setEffectiveTimeScale(
          THREE.MathUtils.clamp(actualPlayerSpeed / nominalAnimationSpeed, 0.7, 1.3)
        );
      }
      playerMixer?.update(delta);

      // Bramble follows at a bounded walking/running speed instead of using
      // exponential position lerp, so the companion's feet stay in sync.
      const companionOffset = new THREE.Vector3(1.15, 0, -1.35).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.root.rotation.y
      );
      const companionTarget = player.root.position.clone().add(companionOffset);
      companionTarget.y = terrainHeight(companionTarget.x, companionTarget.z);
      const companionDx = companionTarget.x - bramble.root.position.x;
      const companionDz = companionTarget.z - bramble.root.position.z;
      const companionDistance = Math.hypot(companionDx, companionDz);
      const companionRunning = companionDistance > 3.5;
      const companionFollowSpeed = companionRunning ? 5.7 : 3.35;
      const companionTravel = !dialogueRef.current && companionDistance > 0.12
        ? Math.min(companionFollowSpeed * delta, companionDistance)
        : 0;
      if (companionTravel > 0) {
        bramble.root.position.x += (companionDx / companionDistance) * companionTravel;
        bramble.root.position.z += (companionDz / companionDistance) * companionTravel;
        bramble.root.position.y = terrainHeight(bramble.root.position.x, bramble.root.position.z);
      }
      const companionMoving = companionTravel > 0.0005;
      const companionAnimation = companionMoving
        ? (companionRunning ? 'run' : 'move')
        : 'idle';
      playBrambleAnimation(companionAnimation);
      if (companionMoving) {
        const companionNominalSpeed = companionRunning ? 5.7 : 3.35;
        brambleActions.get(companionAnimation)?.setEffectiveTimeScale(
          THREE.MathUtils.clamp((companionTravel / Math.max(delta, 0.0001)) / companionNominalSpeed, 0.7, 1.3)
        );
      }
      bramble.root.rotation.y = player.root.rotation.y;
      brambleMixer?.update(delta);

      const isNearby = isWithinWorldInteractionRange(
        player.root.position.x,
        player.root.position.z,
        npc.root.position.x,
        npc.root.position.z,
        3.25
      );
      const isNearBell = canRingOakhavenBell(progressRef.current) && isWithinWorldInteractionRange(
        player.root.position.x,
        player.root.position.z,
        8.5,
        -39,
        4.4
      );
      talkUiTimer += delta;
      if (talkUiTimer > 0.12) {
        talkUiTimer = 0;
        if (nearbyRef.current !== isNearby) {
          nearbyRef.current = isNearby;
          setCanTalk(isNearby);
        }
        if (bellNearbyRef.current !== isNearBell) {
          bellNearbyRef.current = isNearBell;
          setCanRingBell(isNearBell);
        }
      }

      if (ringBellTimerRef.current > 0) {
        const elapsed = 2.6 - ringBellTimerRef.current;
        ringBellTimerRef.current = Math.max(0, ringBellTimerRef.current - delta);
        oldBell.rotation.z = Math.sin(elapsed * 17) * 0.14 * (ringBellTimerRef.current / 2.6);

        oldBell.rotation.z = THREE.MathUtils.damp(oldBell.rotation.z, 0, 8, delta);
      }

      windParts.forEach((part, index) => {
        part.rotation.z = Math.sin(worldTime * 0.7 + index) * 0.022;
        part.rotation.x = Math.cos(worldTime * 0.55 + index * 0.4) * 0.018;
      });
      cloudParts.forEach((cloud, index) => {
        cloud.position.x += delta * (0.22 + index * 0.025);
        if (cloud.position.x > 45) cloud.position.x = -45;
      });

      const cameraPose = getOakhavenOrbitCameraTargets(
        player.root.position,
        cameraOrbitRef.current
      );
      cameraPositionTarget.set(
        cameraPose.position.x,
        cameraPose.position.y,
        cameraPose.position.z
      );
      cameraLookTargetDesired.set(
        cameraPose.lookAt.x,
        cameraPose.lookAt.y,
        cameraPose.lookAt.z
      );
      camera.position.lerp(cameraPositionTarget, 1 - Math.exp(-delta * 3.8));
      cameraLookTarget.lerp(cameraLookTargetDesired, 1 - Math.exp(-delta * 5.2));
      camera.lookAt(cameraLookTarget);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.domElement.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      keys.clear();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((item) => {
            const texture = (item as THREE.MeshStandardMaterial).map;
            if (texture) texture.dispose();
            item.dispose();
          });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    dialogueRef.current = dialogueOpen;
  }, [dialogueOpen]);

  const objective = getOakhavenObjective(progress);

  const handleSpeakWithElder = () => {
    setDialogueMessage(getElderMaraDialogue(progressRef.current));
    if (!progressRef.current.elderMaraMet) {
      progressRef.current = { ...progressRef.current, elderMaraMet: true };
      onUpdateProgressRef.current({ elderMaraMet: true });
    }
    dialogueRef.current = true;
    setDialogueOpen(true);
    sound.playPageTurn();
  };

  const handleRingOldBell = () => {
    if (!canRingOakhavenBell(progressRef.current)) return;
    progressRef.current = { ...progressRef.current, oldBellRung: true };
    onUpdateProgressRef.current({ oldBellRung: true });
    ringBellTimerRef.current = 2.6;
    sound.playVictory();
  };

  return (
    <div className="fixed inset-0 z-[80] bg-[#b7c9b4] text-[#30271c]" role="dialog" aria-modal="true" aria-label="Explore the Oakhaven 3D world">
      <div ref={hostRef} className="absolute inset-0 overflow-hidden">
        {companionAssetError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#26352d]/95 p-6 text-center text-[#f8edcf]">
            <div className="max-w-md rounded-2xl border border-[#dfc58d]/50 bg-[#17231e]/90 p-7">
              <h2 className="font-display text-2xl font-bold">Bramble's companion model could not load</h2>
              <p className="mt-2 text-sm text-[#d9d0b9]">The free CC0 companion file was not available. Reload after the asset sync succeeds; the game will not substitute the old primitive creature.</p>
              <button onClick={onClose} className="mt-5 rounded-lg bg-[#d7b66f] px-5 py-2 text-sm font-bold text-[#30271c]">Return to the map</button>
            </div>
          </div>
        )}

        {environmentAssetError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#26352d]/95 p-6 text-center text-[#f8edcf]">
            <div className="max-w-md rounded-2xl border border-[#dfc58d]/50 bg-[#17231e]/90 p-7">
              <h2 className="font-display text-2xl font-bold">World models could not load</h2>
              <p className="mt-2 text-sm text-[#d9d0b9]">The free CC0 environment files are required for this scene. Refresh after the asset sync completes; no primitive substitutes will be shown.</p>
              <button onClick={onClose} className="mt-5 rounded-lg bg-[#d7b66f] px-5 py-2 text-sm font-bold text-[#30271c]">Return to the map</button>
            </div>
          </div>
        )}

        {playerAssetError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#26352d]/95 p-6 text-center text-[#f8edcf]">
            <div className="max-w-md rounded-2xl border border-[#dfc58d]/50 bg-[#17231e]/90 p-7">
              <h2 className="font-display text-2xl font-bold">Linden's character could not load</h2>
              <p className="mt-2 text-sm text-[#d9d0b9]">The SHA-verified, free CC0 character file was not available. Reload the game after the asset download succeeds; this scene will not substitute the old placeholder model.</p>
              <button onClick={onClose} className="mt-5 rounded-lg bg-[#d7b66f] px-5 py-2 text-sm font-bold text-[#30271c]">Return to the map</button>
            </div>
          </div>
        )}

        {webglError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#26352d] p-6 text-center text-[#f8edcf]">
            <div className="max-w-md rounded-2xl border border-[#dfc58d]/50 bg-[#17231e]/90 p-7">
              <h2 className="font-display text-2xl font-bold">This world needs WebGL</h2>
              <p className="mt-2 text-sm text-[#d9d0b9]">The browser could not create a hardware-accelerated 3D canvas. Enable WebGL in the browser and try again.</p>
              <button onClick={onClose} className="mt-5 rounded-lg bg-[#d7b66f] px-5 py-2 text-sm font-bold text-[#30271c]">Return to the map</button>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-b from-[#1d2b24]/80 to-transparent p-4 md:p-6">
          <div className="flex items-start gap-3 text-[#fff5dc]">
            <div className="mt-0.5 rounded-xl border border-[#f1d99a]/50 bg-[#293b2d]/75 p-2.5 shadow-lg">
              <Footprints className="h-5 w-5 text-[#f4d78f]" />
            </div>
            <div>
              <div className="font-display text-xl font-bold tracking-wide md:text-2xl">Oakhaven Meadow</div>
              <div className="mt-0.5 text-xs text-[#f1e4c5] md:text-sm">The old lantern road · A living corner of the valley</div>
            </div>
          </div>
          <button onClick={onClose} className="pointer-events-auto flex items-center gap-2 rounded-xl border border-[#f2dfae]/55 bg-[#25382d]/80 px-3 py-2 text-sm font-semibold text-[#fff5dc] shadow-lg transition hover:bg-[#40583d]">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to map</span>
          </button>
        </div>

        <div className="pointer-events-auto absolute right-4 top-[5.25rem] z-20 flex items-center gap-1.5 rounded-xl border border-[#e7d5a4]/55 bg-[#26372b]/85 p-1.5 text-[#fff4d9] shadow-lg backdrop-blur-sm" aria-label="Camera controls">
          <span className="hidden px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e9cf8c] sm:inline">Camera</span>
          <button
            aria-label="Rotate camera left"
            title="Rotate camera left"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 active:bg-white/20"
            onClick={() => { cameraOrbitRef.current = rotateOakhavenCamera(cameraOrbitRef.current, -Math.PI / 8); }}
          ><RotateCcw className="h-4 w-4" /></button>
          <button
            aria-label="Rotate camera right"
            title="Rotate camera right"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 active:bg-white/20"
            onClick={() => { cameraOrbitRef.current = rotateOakhavenCamera(cameraOrbitRef.current, Math.PI / 8); }}
          ><RotateCw className="h-4 w-4" /></button>
          <span className="mx-0.5 h-5 w-px bg-[#e7d5a4]/35" />
          <button
            aria-label="Zoom out"
            title="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 active:bg-white/20"
            onClick={() => { cameraOrbitRef.current = zoomOakhavenCamera(cameraOrbitRef.current, 1.25); }}
          ><ZoomOut className="h-4 w-4" /></button>
          <button
            aria-label="Zoom in"
            title="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 active:bg-white/20"
            onClick={() => { cameraOrbitRef.current = zoomOakhavenCamera(cameraOrbitRef.current, -1.25); }}
          ><ZoomIn className="h-4 w-4" /></button>
          <span className="mx-0.5 h-5 w-px bg-[#e7d5a4]/35" />
          <button
            aria-label="Reset camera"
            title="Reset camera"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10 active:bg-white/20"
            onClick={() => { cameraOrbitRef.current = { ...DEFAULT_OAKHAVEN_CAMERA_ORBIT }; }}
          ><Crosshair className="h-4 w-4" /></button>
        </div>

        <div className="pointer-events-none absolute left-4 top-24 z-10 rounded-xl border border-[#e7d5a4]/50 bg-[#26372b]/72 px-3.5 py-3 text-[#fff4d9] shadow-lg backdrop-blur-sm md:left-6">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e9cf8c]">A quiet morning</div>
          <div className="mt-1 font-display text-lg font-semibold">{objective.title}</div>
          <p className="mt-0.5 max-w-[210px] text-[11px] leading-relaxed text-[#e5dcc3]">{objective.detail}</p>
          {objective.complete && <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e9cf8c]">Journey complete</div>}
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex flex-wrap items-center gap-2 text-[11px] text-[#fff5dc] md:bottom-6 md:left-6">
          <span className="rounded-lg border border-[#e7d5a4]/40 bg-[#24362b]/75 px-2.5 py-1.5 backdrop-blur-sm">WASD / Arrows · Walk</span>
          <span className="rounded-lg border border-[#e7d5a4]/40 bg-[#24362b]/75 px-2.5 py-1.5 backdrop-blur-sm">Shift · Run</span>
          <span className="rounded-lg border border-[#e7d5a4]/40 bg-[#24362b]/75 px-2.5 py-1.5 backdrop-blur-sm">Tap ground · Move</span>
          <span className="rounded-lg border border-[#e7d5a4]/40 bg-[#24362b]/75 px-2.5 py-1.5 backdrop-blur-sm">Right-drag / pinch · Camera</span>
        </div>

        <div className="absolute bottom-5 right-4 z-20 grid grid-cols-3 gap-1.5 sm:hidden" aria-label="Touch movement controls">
          <span />
          {[
            { key: 'w', label: 'Walk forward', Icon: ArrowUp },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              aria-label={label}
              className="flex h-12 w-12 touch-none items-center justify-center rounded-xl border border-[#f1d99a]/65 bg-[#263a2d]/85 text-[#fff3d4] shadow-lg backdrop-blur-md active:bg-[#708b55]"
              onPointerDown={(event) => { event.preventDefault(); keysRef.current.add(key); }}
              onPointerUp={() => keysRef.current.delete(key)}
              onPointerCancel={() => keysRef.current.delete(key)}
              onLostPointerCapture={() => keysRef.current.delete(key)}
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
          <span />
          {[
            { key: 'a', label: 'Walk left', Icon: ArrowLeft },
            { key: 's', label: 'Walk backward', Icon: ArrowDown },
            { key: 'd', label: 'Walk right', Icon: ArrowRight },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              aria-label={label}
              className="flex h-12 w-12 touch-none items-center justify-center rounded-xl border border-[#f1d99a]/65 bg-[#263a2d]/85 text-[#fff3d4] shadow-lg backdrop-blur-md active:bg-[#708b55]"
              onPointerDown={(event) => { event.preventDefault(); keysRef.current.add(key); }}
              onPointerUp={() => keysRef.current.delete(key)}
              onPointerCancel={() => keysRef.current.delete(key)}
              onLostPointerCapture={() => keysRef.current.delete(key)}
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
          <button
            aria-label="Run"
            className="col-span-3 mt-1 h-9 touch-none rounded-lg border border-[#f1d99a]/55 bg-[#263a2d]/82 text-[10px] font-bold uppercase tracking-[0.16em] text-[#fff0c6] shadow-md active:bg-[#708b55]"
            onPointerDown={(event) => { event.preventDefault(); keysRef.current.add('shift'); }}
            onPointerUp={() => keysRef.current.delete('shift')}
            onPointerCancel={() => keysRef.current.delete('shift')}
            onLostPointerCapture={() => keysRef.current.delete('shift')}
          >
            Hold to Run
          </button>
        </div>

        {canTalk && !dialogueOpen && (
          <button
            onClick={handleSpeakWithElder}
            className="absolute bottom-20 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#f4dfaa]/65 bg-[#28392b]/95 px-4 py-2.5 text-sm font-semibold text-[#fff3d3] shadow-xl transition hover:bg-[#40583d] active:scale-95"
          >
            <span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4 text-[#f2d17f]" /> Speak with Elder Mara <span className="hidden sm:inline text-[10px] opacity-70">· E</span></span>
          </button>
        )}

        {canRingBell && (
          <button
            onClick={handleRingOldBell}
            className="absolute bottom-20 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#f4dfaa]/65 bg-[#28392b]/95 px-4 py-2.5 text-sm font-semibold text-[#fff3d3] shadow-xl transition hover:bg-[#40583d] active:scale-95"
          >
            <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-[#f2d17f]" /> Ring the old bell <span className="hidden sm:inline text-[10px] opacity-70">· E</span></span>
          </button>
        )}

        {dialogueOpen && (
          <div className="absolute inset-x-4 bottom-5 z-20 mx-auto max-w-2xl rounded-2xl border-2 border-[#b48a4a]/75 bg-[#f4ead0]/95 p-4 shadow-[0_20px_55px_rgba(22,19,13,0.46)] backdrop-blur-md md:bottom-8 md:p-6">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8b6b37]">
              <Sparkles className="h-3.5 w-3.5" /> Oakhaven Square · Elder Mara
            </div>
            <p className="mt-2 font-display text-lg leading-relaxed text-[#34291d] md:text-xl">{dialogueMessage}</p>
            <div className="mt-4 flex justify-end">
              <button onClick={() => { dialogueRef.current = false; setDialogueOpen(false); sound.playClick(); }} className="rounded-lg bg-[#456447] px-5 py-2 text-sm font-bold text-[#fff5dc] transition hover:bg-[#547a55]">Close conversation</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}