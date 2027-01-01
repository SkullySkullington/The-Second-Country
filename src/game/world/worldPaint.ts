import { WorldAreaDef, PropKind, Facing } from './worldEngine';

export interface CanvasBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const PX_PER_UNIT = 46;

export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Offscreen painted texture used for the grass ground. */
export function makeGroundTexture(area: WorldAreaDef): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const rand = seededRandom(1337);
  ctx.fillStyle = area.ground.grass[0];
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1300; i += 1) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.globalAlpha = 0.1 + rand() * 0.18;
    ctx.fillStyle = area.ground.grass[Math.floor(rand() * area.ground.grass.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + rand() * 9, 1.5 + rand() * 5, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // tiny grass strokes
  for (let i = 0; i < 700; i += 1) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.globalAlpha = 0.14 + rand() * 0.2;
    ctx.strokeStyle = area.ground.grass[Math.floor(rand() * area.ground.grass.length)];
    ctx.lineWidth = 0.8 + rand() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rand() - 0.5) * 5, y - 3 - rand() * 4, x + (rand() - 0.5) * 8, y - 6 - rand() * 6);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return c;
}

/** Fill the visible ground with tiled painted texture + vignette. */
export function paintGround(
  ctx: CanvasRenderingContext2D,
  area: WorldAreaDef,
  pattern: CanvasPattern,
  camX: number,
  camZ: number,
  width: number,
  height: number,
  zoom: number,
  bounds: WorldAreaDef['bounds']
): void {
  ctx.save();
  ctx.fillStyle = '#5d8a4a';
  ctx.fillRect(0, 0, width, height);
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX * PX_PER_UNIT, -camZ * PX_PER_UNIT);
  ctx.fillStyle = pattern;

  const left = bounds.minX * PX_PER_UNIT;
  const top = bounds.minZ * PX_PER_UNIT;
  const w = (bounds.maxX - bounds.minX) * PX_PER_UNIT;
  const h = (bounds.maxZ - bounds.minZ) * PX_PER_UNIT;
  ctx.fillRect(left, top, w, h);

  // soft meadow vignette: darken near the world edge
  const grad = ctx.createRadialGradient(
    (bounds.minX + bounds.maxX) / 2 * PX_PER_UNIT,
    (bounds.minZ + bounds.maxZ) / 2 * PX_PER_UNIT,
    Math.min(w, h) * 0.3,
    (bounds.minX + bounds.maxX) / 2 * PX_PER_UNIT,
    (bounds.minZ + bounds.maxZ) / 2 * PX_PER_UNIT,
    Math.max(w, h) * 0.72
  );
  grad.addColorStop(0, 'rgba(255,250,220,0.16)');
  grad.addColorStop(1, 'rgba(42,72,44,0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(left, top, w, h);
  ctx.restore();
}

/** Painted path ribbon baked to screen with width and soft edge. */
export function paintPaths(
  ctx: CanvasRenderingContext2D,
  area: WorldAreaDef,
  camX: number,
  camZ: number,
  width: number,
  height: number,
  zoom: number
): void {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX * PX_PER_UNIT, -camZ * PX_PER_UNIT);
  for (const seg of area.paths) {
    const x1 = seg.x1 * PX_PER_UNIT;
    const z1 = seg.z1 * PX_PER_UNIT;
    const x2 = seg.x2 * PX_PER_UNIT;
    const z2 = seg.z2 * PX_PER_UNIT;
    const wpx = seg.width * PX_PER_UNIT;

    // dirt base with soft edges
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(140,116,80,0.35)';
    ctx.lineWidth = wpx + 8;
    ctx.beginPath();
    ctx.moveTo(x1, z1);
    ctx.lineTo(x2, z2);
    ctx.stroke();

    ctx.strokeStyle = area.ground.path[1];
    ctx.lineWidth = wpx;
    ctx.beginPath();
    ctx.moveTo(x1, z1);
    ctx.lineTo(x2, z2);
    ctx.stroke();

    // pebbles
    const rand = seededRandom((Math.abs(Math.round(seg.x1 * 7 + seg.z2 * 13)) || 3));
    const count = 14;
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      const px = x1 + (x2 - x1) * t + (rand() - 0.5) * wpx * 0.7;
      const pz = z1 + (z2 - z1) * t + (rand() - 0.5) * wpx * 0.7;
      ctx.globalAlpha = 0.25 + rand() * 0.3;
      ctx.fillStyle = area.ground.path[2];
      ctx.beginPath();
      ctx.ellipse(px, pz, 1.6 + rand() * 2.6, 1.1 + rand() * 1.8, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function paintWater(
  ctx: CanvasRenderingContext2D,
  area: WorldAreaDef,
  camX: number,
  camZ: number,
  width: number,
  height: number,
  zoom: number,
  time: number
): void {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX * PX_PER_UNIT, -camZ * PX_PER_UNIT);
  for (const w of area.water) {
    const cx = w.x * PX_PER_UNIT;
    const cz = w.z * PX_PER_UNIT;
    const halfW = (w.width / 2) * PX_PER_UNIT;
    const halfD = (w.depth / 2) * PX_PER_UNIT;

    const grad = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
    grad.addColorStop(0, '#9cc7c9');
    grad.addColorStop(0.5, '#77b0be');
    grad.addColorStop(1, '#a5d0cf');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cz, halfW + 6, halfD, 0, 0, Math.PI * 2);
    ctx.fill();

    // ripples
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i += 1) {
      const t = time * 0.0006 + i * 1.7;
      const y = cz - halfD * 0.7 + ((i / 6 + (t % 1)) * 2 - 1) * halfD * 0.75;
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 3);
      ctx.beginPath();
      ctx.moveTo(cx - halfW * 0.6, y);
      ctx.quadraticCurveTo(cx, y + 4 * Math.sin(t * 5), cx + halfW * 0.6, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // banks
    ctx.strokeStyle = 'rgba(126,150,96,0.8)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(cx, cz, halfW + 7, halfD + 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry = rx * 0.4): void {
  ctx.fillStyle = 'rgba(38,58,34,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw a painted tree: layered foliage blobs with gouache texture. */
export function drawTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  pine: boolean,
  randSeed: number
): void {
  const rand = seededRandom(randSeed);
  shadow(ctx, x, y, 22 * scale);
  if (pine) {
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(x - 4 * scale, y - 26 * scale, 8 * scale, 26 * scale);
    const layers = 4;
    for (let i = 0; i < layers; i += 1) {
      const ly = y - 22 * scale - i * 22 * scale;
      const lw = (30 - i * 5) * scale;
      ctx.fillStyle = i % 2 === 0 ? '#3f7a4a' : '#4e8f55';
      ctx.beginPath();
      ctx.moveTo(x - lw, ly);
      ctx.quadraticCurveTo(x, ly - 34 * scale, x + lw, ly);
      ctx.quadraticCurveTo(x, ly - 6 * scale, x - lw, ly);
      ctx.fill();
    }
    return;
  }
  ctx.fillStyle = '#7a5236';
  ctx.beginPath();
  ctx.moveTo(x - 5 * scale, y);
  ctx.quadraticCurveTo(x - 3 * scale, y - 20 * scale, x - 7 * scale, y - 34 * scale);
  ctx.lineTo(x + 7 * scale, y - 34 * scale);
  ctx.quadraticCurveTo(x + 3 * scale, y - 20 * scale, x + 5 * scale, y);
  ctx.fill();

  const blob = (bx: number, by: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(bx, by, r, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const cy = y - 48 * scale;
  blob(x - 20 * scale, cy + 8 * scale, 22 * scale, '#5c9c50');
  blob(x + 20 * scale, cy + 6 * scale, 20 * scale, '#549148');
  blob(x, cy - 12 * scale, 26 * scale, '#69ad5b');
  blob(x - 8 * scale, cy + 2 * scale, 20 * scale, '#77bb64');
  // highlight dabs
  for (let i = 0; i < 8; i += 1) {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#a8d68e';
    ctx.beginPath();
    ctx.ellipse(
      x + (rand() - 0.5) * 40 * scale,
      cy - 10 * scale + (rand() - 0.5) * 26 * scale,
      3 + rand() * 5,
      2 + rand() * 3,
      0, 0, Math.PI * 2
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawProp(
  ctx: CanvasRenderingContext2D,
  kind: PropKind,
  x: number,
  y: number,
  scale: number,
  seed: number,
  accent: string[]
): void {
  const rand = seededRandom(seed);
  switch (kind) {
    case 'bush':
      shadow(ctx, x, y, 14 * scale);
      ctx.fillStyle = '#4f8c46';
      ctx.beginPath();
      ctx.ellipse(x, y - 8 * scale, 15 * scale, 11 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#63a355';
      ctx.beginPath();
      ctx.ellipse(x - 4 * scale, y - 11 * scale, 9 * scale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'flowers':
      for (let i = 0; i < 7; i += 1) {
        const fx = x + (rand() - 0.5) * 26 * scale;
        const fy = y - rand() * 8 * scale;
        ctx.strokeStyle = '#4f8c46';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, fy - 8 * scale);
        ctx.stroke();
        ctx.fillStyle = accent[i % accent.length];
        for (let p = 0; p < 5; p += 1) {
          const ang = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(fx + Math.cos(ang) * 3 * scale, fy - 8 * scale + Math.sin(ang) * 3 * scale, 2.1 * scale, 2.1 * scale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#e8b64c';
        ctx.beginPath();
        ctx.ellipse(fx, fy - 8 * scale, 1.7 * scale, 1.7 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'rock':
      shadow(ctx, x, y, 13 * scale);
      ctx.fillStyle = '#9a938a';
      ctx.beginPath();
      ctx.moveTo(x - 12 * scale, y);
      ctx.quadraticCurveTo(x - 14 * scale, y - 10 * scale, x - 4 * scale, y - 13 * scale);
      ctx.quadraticCurveTo(x + 8 * scale, y - 16 * scale, x + 12 * scale, y - 6 * scale);
      ctx.quadraticCurveTo(x + 13 * scale, y, x, y);
      ctx.fill();
      ctx.fillStyle = '#b5aea4';
      ctx.beginPath();
      ctx.ellipse(x - 3 * scale, y - 8 * scale, 5 * scale, 3.4 * scale, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'lamp':
      shadow(ctx, x, y, 8 * scale);
      ctx.strokeStyle = '#5c4128';
      ctx.lineWidth = 4 * scale;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 34 * scale);
      ctx.stroke();
      ctx.fillStyle = '#5c4128';
      ctx.fillRect(x - 8 * scale, y - 44 * scale, 16 * scale, 12 * scale);
      ctx.fillStyle = '#f6d98e';
      ctx.fillRect(x - 5 * scale, y - 40 * scale, 10 * scale, 8 * scale);
      break;
    case 'fence':
      shadow(ctx, x, y, 7 * scale);
      ctx.strokeStyle = '#8a6a44';
      ctx.lineWidth = 3.4 * scale;
      ctx.beginPath();
      ctx.moveTo(x - 8 * scale, y - 13 * scale);
      ctx.lineTo(x + 8 * scale, y - 15 * scale);
      ctx.moveTo(x - 8 * scale, y - 8 * scale);
      ctx.lineTo(x + 8 * scale, y - 10 * scale);
      ctx.stroke();
      ctx.fillStyle = '#9c7a4e';
      ctx.fillRect(x - 1.7 * scale, y - 18 * scale, 3.4 * scale, 18 * scale);
      break;
    case 'crate':
      shadow(ctx, x, y, 11 * scale);
      ctx.fillStyle = '#a8834f';
      ctx.fillRect(x - 9 * scale, y - 16 * scale, 18 * scale, 16 * scale);
      ctx.strokeStyle = '#7c5c33';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 9 * scale, y - 16 * scale, 18 * scale, 16 * scale);
      ctx.beginPath();
      ctx.moveTo(x - 9 * scale, y - 16 * scale);
      ctx.lineTo(x + 9 * scale, y);
      ctx.moveTo(x + 9 * scale, y - 16 * scale);
      ctx.lineTo(x - 9 * scale, y);
      ctx.stroke();
      break;
    case 'stalks':
      for (let i = 0; i < 9; i += 1) {
        const sx = x + (rand() - 0.5) * 22 * scale;
        const h = (16 + rand() * 12) * scale;
        ctx.strokeStyle = rand() > 0.5 ? '#c9b45e' : '#dcc873';
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.moveTo(sx, y);
        ctx.quadraticCurveTo(sx + (rand() - 0.5) * 8, y - h * 0.6, sx + (rand() - 0.5) * 10, y - h);
        ctx.stroke();
      }
      break;
    case 'well':
      shadow(ctx, x, y, 20 * scale);
      ctx.fillStyle = '#8f8a80';
      ctx.beginPath();
      ctx.ellipse(x, y - 8 * scale, 15 * scale, 10 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a5a09a';
      ctx.fillRect(x - 15 * scale, y - 14 * scale, 30 * scale, 8 * scale);
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.moveTo(x - 12 * scale, y - 16 * scale);
      ctx.lineTo(x - 12 * scale, y - 34 * scale);
      ctx.moveTo(x + 12 * scale, y - 16 * scale);
      ctx.lineTo(x + 12 * scale, y - 34 * scale);
      ctx.stroke();
      ctx.fillStyle = '#a05540';
      ctx.beginPath();
      ctx.moveTo(x - 18 * scale, y - 32 * scale);
      ctx.lineTo(x, y - 44 * scale);
      ctx.lineTo(x + 18 * scale, y - 32 * scale);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      break;
  }
}

export interface BuildingPaintOptions {
  palette: number;
  time: number;
}

const WALL_PALETTES: string[][] = [
  ['#f2e3c0', '#e4d0a4'],
  ['#e8d2b8', '#d8bd9c'],
  ['#eee6cf', '#dcd2b4'],
];
const ROOF_PALETTES: string[][] = [
  ['#b4543f', '#93412f'],
  ['#5b7d9e', '#48678a'],
  ['#8a6a9e', '#6f548a'],
];

export function drawBuilding(
  ctx: CanvasRenderingContext2D,
  kind: 'cottage' | 'shop' | 'tower' | 'barn',
  x: number,
  y: number,
  wPx: number,
  hPx: number,
  opts: BuildingPaintOptions
): void {
  const palette = opts.palette % 3;
  const wall = WALL_PALETTES[palette];
  const roof = ROOF_PALETTES[palette];
  shadow(ctx, x, y + 4, wPx * 0.56, wPx * 0.16);

  const wallH = kind === 'tower' ? hPx * 0.74 : hPx * 0.62;
  const wallTop = y - wallH;

  // wall body with subtle gradient
  const grad = ctx.createLinearGradient(x - wPx / 2, 0, x + wPx / 2, 0);
  grad.addColorStop(0, wall[1]);
  grad.addColorStop(0.55, wall[0]);
  grad.addColorStop(1, wall[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(x - wPx / 2, wallTop, wPx, wallH);

  // roof
  ctx.fillStyle = roof[0];
  ctx.beginPath();
  if (kind === 'barn' || kind === 'tower') {
    ctx.moveTo(x - wPx * 0.56, wallTop);
    ctx.lineTo(x, wallTop - hPx * 0.42);
    ctx.lineTo(x + wPx * 0.56, wallTop);
    ctx.closePath();
  } else {
    ctx.moveTo(x - wPx * 0.6, wallTop);
    ctx.quadraticCurveTo(x, wallTop - hPx * 0.5, x + wPx * 0.6, wallTop);
    ctx.lineTo(x + wPx * 0.6, wallTop + 4);
    ctx.quadraticCurveTo(x, wallTop - hPx * 0.42, x - wPx * 0.6, wallTop + 4);
    ctx.closePath();
  }
  ctx.fill();
  ctx.fillStyle = roof[1];
  ctx.beginPath();
  ctx.moveTo(x - wPx * 0.6, wallTop);
  ctx.quadraticCurveTo(x, wallTop - hPx * 0.5, x + wPx * 0.6, wallTop);
  ctx.quadraticCurveTo(x, wallTop - hPx * 0.36, x - wPx * 0.6, wallTop);
  ctx.fill();

  if (kind === 'tower') {
    // bell arched opening
    ctx.fillStyle = '#4a3a2c';
    ctx.beginPath();
    ctx.moveTo(x - wPx * 0.2, wallTop + 6);
    ctx.lineTo(x - wPx * 0.2, wallTop - 10);
    ctx.arc(x, wallTop - 10, wPx * 0.2, Math.PI, 0);
    ctx.lineTo(x + wPx * 0.2, wallTop + 6);
    ctx.closePath();
    ctx.fill();
    // windows
    ctx.fillStyle = '#5b4a38';
    ctx.fillRect(x - 3, y - wallH * 0.55, 6, 9);
    ctx.fillRect(x - 3, y - wallH * 0.3, 6, 9);
    return;
  }

  // door
  const doorW = wPx * 0.18;
  const doorH = wallH * 0.5;
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(x - doorW / 2, y);
  ctx.lineTo(x - doorW / 2, y - doorH + doorW / 2);
  ctx.arc(x, y - doorH + doorW / 2, doorW / 2, Math.PI, 0);
  ctx.lineTo(x + doorW / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9b76c';
  ctx.beginPath();
  ctx.ellipse(x + doorW * 0.3, y - doorH * 0.55, 1.6, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // windows with warm glow
  const winY = y - wallH * 0.62;
  const glow = 0.55 + 0.2 * Math.sin(opts.time * 0.0012);
  [-wPx * 0.28, wPx * 0.28].forEach((wx) => {
    ctx.fillStyle = '#f6d98e';
    ctx.globalAlpha = 0.35 + glow * 0.4;
    ctx.fillRect(x + wx - wPx * 0.07, winY, wPx * 0.14, wPx * 0.11);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#7c5c33';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + wx - wPx * 0.07, winY, wPx * 0.14, wPx * 0.11);
    ctx.beginPath();
    ctx.moveTo(x + wx, winY);
    ctx.lineTo(x + wx, winY + wPx * 0.11);
    ctx.stroke();
  });

  if (kind === 'shop') {
    // awning
    ctx.fillStyle = '#c95f4a';
    ctx.fillRect(x - wPx * 0.44, wallTop + 8, wPx * 0.88, 8);
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#e8d5a8' : '#c95f4a';
      ctx.fillRect(x - wPx * 0.44 + (i * wPx * 0.88) / 6, wallTop + 8, wPx * 0.88 / 6, 8);
    }
  }
  if (kind === 'barn') {
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - wPx * 0.2, y);
    ctx.lineTo(x + wPx * 0.2, y - wallH);
    ctx.moveTo(x + wPx * 0.2, y);
    ctx.lineTo(x - wPx * 0.2, y - wallH);
    ctx.stroke();
  }
}

export interface CharacterRender {
  x: number;
  y: number;
  facing: Facing;
  animPhase: number;
  moving: boolean;
  running: boolean;
  scale: number;
  coat: string;
  trim: string;
  hair: string;
  skin: string;
  /** companion characters are smaller creatures */
  companion?: boolean;
}

/**
 * Articulated cutout character: torso, head, arms and legs swing on the
 * walk cycle. Directional: back view hides the face; side view shifts
 * features and the body faces along the movement axis.
 */
export function drawCharacter(ctx: CanvasRenderingContext2D, c: CharacterRender): void {
  const s = c.scale;
  const bob = c.moving ? Math.sin(c.animPhase * 2) * 1.6 * s : Math.sin(c.animPhase * 0.6) * 0.7 * s;
  const swing = c.moving ? Math.sin(c.animPhase * 2) : 0;
  const swingArm = c.moving ? Math.sin(c.animPhase * 2 + Math.PI) : 0;

  shadow(ctx, c.x, c.y, 13 * s, 5 * s);

  const side = c.facing === 'left' || c.facing === 'right';
  const dir = c.facing === 'left' ? -1 : 1;
  const back = c.facing === 'up';

  ctx.save();
  ctx.translate(c.x, c.y + bob);
  if (side) ctx.scale(dir, 1);

  const legSwing = swing * (side ? 0.55 : 0.3);
  const legSwingB = swingArm * (side ? 0.55 : 0.3);

  // legs
  ctx.strokeStyle = '#4a3a6e';
  ctx.lineWidth = 5.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3.5 * s, -14 * s);
  ctx.lineTo(-3.5 * s + legSwing * 6 * s, -1 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(3.5 * s, -14 * s);
  ctx.lineTo(3.5 * s + legSwingB * 6 * s, -1 * s);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#5d4426';
  ctx.beginPath();
  ctx.ellipse(-3.5 * s + legSwing * 6 * s, -1 * s, 3.4 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(3.5 * s + legSwingB * 6 * s, -1 * s, 3.4 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // body: rounded tunic
  ctx.fillStyle = c.coat;
  ctx.beginPath();
  ctx.moveTo(-7.5 * s, -14 * s);
  ctx.quadraticCurveTo(-9 * s, -30 * s, -5.5 * s, -34 * s);
  ctx.lineTo(5.5 * s, -34 * s);
  ctx.quadraticCurveTo(9 * s, -30 * s, 7.5 * s, -14 * s);
  ctx.closePath();
  ctx.fill();
  // trim belt
  ctx.fillStyle = c.trim;
  ctx.fillRect(-7.5 * s, -19 * s, 15 * s, 3 * s);

  // arms
  ctx.strokeStyle = c.coat;
  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  ctx.moveTo(-6.5 * s, -32 * s);
  ctx.lineTo(-8 * s + swingArm * 4 * s, -19 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6.5 * s, -32 * s);
  ctx.lineTo(8 * s + swing * 4 * s, -19 * s);
  ctx.stroke();
  // hands
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(-8 * s + swingArm * 4 * s, -18 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8 * s + swing * 4 * s, -18 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();

  // head
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.ellipse(0, -40 * s, 6.4 * s, 6.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // hair
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  if (back) {
    ctx.ellipse(0, -41 * s, 6.8 * s, 7 * s, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, -43 * s, 6.6 * s, 5.4 * s, 0, Math.PI, 0);
    ctx.ellipse(0, -44.5 * s, 6.9 * s, 3.4 * s, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  if (!back) {
    // face
    const ex = side ? 2.6 * s : 0;
    ctx.fillStyle = '#2f2620';
    if (side) {
      ctx.beginPath();
      ctx.arc(ex, -40 * s, 1.05 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-2.4 * s, -40 * s, 1.05 * s, 0, Math.PI * 2);
      ctx.arc(2.4 * s, -40 * s, 1.05 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    // blush
    ctx.fillStyle = 'rgba(226,137,110,0.5)';
    if (!side) {
      ctx.beginPath();
      ctx.ellipse(-4.4 * s, -37.5 * s, 1.6 * s, 1 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(4.4 * s, -37.5 * s, 1.6 * s, 1 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // hair back detail
    ctx.fillStyle = c.hair;
    ctx.fillRect(-4 * s, -38 * s, 8 * s, 6 * s);
  }
  ctx.restore();
}

/** Companion creature: a small round familiar with ears and tail. */
export function drawCompanionCreature(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: Facing,
  animPhase: number,
  moving: boolean,
  scale: number
): void {
  const s = scale;
  const bob = moving ? Math.abs(Math.sin(animPhase * 2)) * 2.4 * s : Math.sin(animPhase * 0.8) * 0.8 * s;
  const hop = moving ? Math.abs(Math.sin(animPhase * 2)) * 2 * s : 0;
  shadow(ctx, x, y, 9 * s, 3.6 * s);

  const side = facing === 'left' || facing === 'right';
  const dir = facing === 'left' ? -1 : 1;
  const back = facing === 'up';
  const tailWag = Math.sin(animPhase * 3) * 4 * s;

  ctx.save();
  ctx.translate(x, y - hop + bob * 0.4);
  if (side) ctx.scale(dir, 1);

  // tail
  ctx.strokeStyle = '#e8dcc8';
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(-6 * s, -6 * s);
  ctx.quadraticCurveTo(-11 * s, -10 * s + tailWag * 0.4, -9 * s, -13 * s + tailWag);
  ctx.stroke();

  // body
  ctx.fillStyle = '#f3e9d4';
  ctx.beginPath();
  ctx.ellipse(0, -6 * s, 7.4 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // belly
  ctx.fillStyle = '#fdf8ec';
  ctx.beginPath();
  ctx.ellipse(0, -4.6 * s, 4.6 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // ears
  ctx.fillStyle = '#f3e9d4';
  const earTilt = Math.sin(animPhase * 2) * 0.08;
  ctx.save();
  ctx.translate(-3.4 * s, -13 * s);
  ctx.rotate(-0.3 + earTilt);
  ctx.beginPath();
  ctx.ellipse(0, -3 * s, 2 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(3.4 * s, -13 * s);
  ctx.rotate(0.3 - earTilt);
  ctx.beginPath();
  ctx.ellipse(0, -3 * s, 2 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // head
  ctx.fillStyle = '#f8f0dd';
  ctx.beginPath();
  ctx.ellipse(0, -11 * s, 5.6 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!back) {
    const ex = side ? 2.2 * s : 0;
    ctx.fillStyle = '#3a3028';
    if (side) {
      ctx.beginPath();
      ctx.arc(ex, -11.5 * s, 1 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-2.2 * s, -11.5 * s, 1 * s, 0, Math.PI * 2);
      ctx.arc(2.2 * s, -11.5 * s, 1 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c9746a';
    ctx.beginPath();
    ctx.arc(ex, -9.6 * s, 1.1 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // little scarf
  ctx.strokeStyle = '#c9564a';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.arc(0, -8.4 * s, 4.4 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}
