/**
 * Pure TypeScript DS-style stylus/mouse/touch rune recognizer.
 * Normalizes strokes into a unit square, resamples both user trace and target
 * template, and scores bidirectional point proximity so hand-drawn strokes
 * feel genuinely forgiving, tactile, and accurate on both mouse and touchscreens.
 */

export interface RunePoint {
  x: number;
  y: number;
}

export type RuneId =
  | 'gateway'
  | 'fireball'
  | 'frost_shard'
  | 'pulse_heal'
  | 'take_heart'
  | 'give_heart'
  | 'astra'
  | 'mornstar';

export interface RuneTemplate {
  id: RuneId;
  name: string;
  hint: string;
  color: string;
  points: RunePoint[]; // Normalized 0..100 guide polyline
}

function makeCircle(cx: number, cy: number, r: number, steps = 28): RunePoint[] {
  const pts: RunePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * Math.PI * 2;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

function makePolygon(vertices: RunePoint[]): RunePoint[] {
  const pts: RunePoint[] = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    const a = vertices[i];
    const b = vertices[i + 1];
    const segs = 10;
    for (let s = 0; s < segs; s++) {
      const t = s / segs;
      pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  pts.push(vertices[vertices.length - 1]);
  return pts;
}

export const RUNE_TEMPLATES: Record<RuneId, RuneTemplate> = {
  gateway: {
    id: 'gateway',
    name: 'Gateway',
    hint: 'Draw a smooth circle to open the portal.',
    color: '#5ec9a8',
    points: makeCircle(50, 50, 32),
  },
  fireball: {
    id: 'fireball',
    name: 'Fireball',
    hint: 'Draw a flame triangle pointing upward.',
    color: '#f08238',
    points: makePolygon([
      { x: 50, y: 18 },
      { x: 80, y: 76 },
      { x: 20, y: 76 },
      { x: 50, y: 18 },
    ]),
  },
  frost_shard: {
    id: 'frost_shard',
    name: 'Frost Shard',
    hint: 'Draw a four-sided crystal diamond.',
    color: '#63b8e8',
    points: makePolygon([
      { x: 50, y: 15 },
      { x: 78, y: 50 },
      { x: 50, y: 85 },
      { x: 22, y: 50 },
      { x: 50, y: 15 },
    ]),
  },
  pulse_heal: {
    id: 'pulse_heal',
    name: 'Healing Tear',
    hint: 'Draw a gentle loop / spiral inward from the top.',
    color: '#76cf86',
    points: Array.from({ length: 30 }, (_, i) => {
      const t = i / 29;
      const a = -Math.PI / 2 + t * Math.PI * 2.6;
      const r = 34 * (1 - t * 0.62);
      return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
    }),
  },
  take_heart: {
    id: 'take_heart',
    name: 'Take Heart',
    hint: 'Trace a deep V cradling the virtue inside.',
    color: '#f0c65c',
    points: makePolygon([
      { x: 22, y: 26 },
      { x: 50, y: 80 },
      { x: 78, y: 26 },
    ]),
  },
  give_heart: {
    id: 'give_heart',
    name: 'Give Heart',
    hint: 'Trace a rising peak (Λ) sending warmth outward.',
    color: '#f08aa0',
    points: makePolygon([
      { x: 22, y: 76 },
      { x: 50, y: 22 },
      { x: 78, y: 76 },
    ]),
  },
  astra: {
    id: 'astra',
    name: 'Astra',
    hint: 'Draw a five-pointed star in one sweeping motion.',
    color: '#bc8dff',
    points: makePolygon([
      { x: 50, y: 14 },
      { x: 69, y: 80 },
      { x: 16, y: 38 },
      { x: 84, y: 38 },
      { x: 31, y: 80 },
      { x: 50, y: 14 },
    ]),
  },
  mornstar: {
    id: 'mornstar',
    name: 'Mornstar',
    hint: 'Draw a bold sunrise hourglass (Z-wave / lightning).',
    color: '#ffd052',
    points: makePolygon([
      { x: 24, y: 22 },
      { x: 76, y: 22 },
      { x: 24, y: 78 },
      { x: 76, y: 78 },
    ]),
  },
};

export function normalizeRunePoints(raw: RunePoint[]): RunePoint[] {
  if (raw.length === 0) return [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of raw) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const offsetX = (span - (maxX - minX)) / 2;
  const offsetY = (span - (maxY - minY)) / 2;
  return raw.map((p) => ({
    x: (p.x - minX + offsetX) / span,
    y: (p.y - minY + offsetY) / span,
  }));
}

export function resampleRunePoints(points: RunePoint[], count = 32): RunePoint[] {
  if (points.length <= 1) return points;
  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    totalLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  if (totalLen < 1e-4) return points.slice(0, 1);
  const step = totalLen / (count - 1);
  const out: RunePoint[] = [points[0]];
  let acc = 0;
  let prev = points[0];
  let idx = 1;
  while (idx < points.length) {
    const curr = points[idx];
    const d = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    if (acc + d >= step) {
      const t = (step - acc) / d;
      const nx = prev.x + (curr.x - prev.x) * t;
      const ny = prev.y + (curr.y - prev.y) * t;
      const np = { x: nx, y: ny };
      out.push(np);
      prev = np;
      acc = 0;
    } else {
      acc += d;
      prev = curr;
      idx += 1;
    }
  }
  while (out.length < count) {
    out.push(points[points.length - 1]);
  }
  return out.slice(0, count);
}

export interface RuneMatchResult {
  score: number; // 0..100
  grade: 'BRILLIANT' | 'CAST' | 'FIZZLE';
  passed: boolean;
}

/**
 * Computes bidirectional distance score between user's drawn stroke(s) and
 * target rune template, ignoring stroke direction so left-handed and
 * right-handed tracing feels equally effortless!
 */
export function matchRuneStroke(userPoints: RunePoint[], runeId: RuneId): RuneMatchResult {
  if (userPoints.length < 6) {
    return { score: 0, grade: 'FIZZLE', passed: false };
  }

  let rawLen = 0;
  for (let i = 1; i < userPoints.length; i++) {
    rawLen += Math.hypot(
      userPoints[i].x - userPoints[i - 1].x,
      userPoints[i].y - userPoints[i - 1].y
    );
  }
  if (rawLen < 24) {
    return { score: 0, grade: 'FIZZLE', passed: false };
  }

  const template = RUNE_TEMPLATES[runeId];
  const uNorm = resampleRunePoints(normalizeRunePoints(userPoints), 36);
  const tNorm = resampleRunePoints(normalizeRunePoints(template.points), 36);

  // Average nearest-neighbor distance from user -> template and template -> user
  let uToT = 0;
  for (const up of uNorm) {
    let best = Infinity;
    for (const tp of tNorm) {
      const d = Math.hypot(up.x - tp.x, up.y - tp.y);
      if (d < best) best = d;
    }
    uToT += best;
  }
  uToT /= uNorm.length;

  let tToU = 0;
  for (const tp of tNorm) {
    let best = Infinity;
    for (const up of uNorm) {
      const d = Math.hypot(tp.x - up.x, tp.y - up.y);
      if (d < best) best = d;
    }
    tToU += best;
  }
  tToU /= tNorm.length;

  const avgDist = (uToT + tToU) * 0.5;
  // Calibrated generously for mouse/finger tracing: 0.0 -> 100%, 0.28 -> ~0%
  const rawScore = Math.max(0, Math.min(100, Math.round((1 - avgDist / 0.27) * 100)));
  if (rawScore >= 72) {
    return { score: rawScore, grade: 'BRILLIANT', passed: true };
  }
  if (rawScore >= 46) {
    return { score: rawScore, grade: 'CAST', passed: true };
  }
  return { score: rawScore, grade: 'FIZZLE', passed: false };
}

/**
 * Checks if two cauldron ingredients match an existing alchemy recipe (order-independent).
 */
export function findRecipeByPair(
  recipes: { id: string; ingredients: { id: string; qty: number }[] }[],
  ingA: string,
  ingB: string
): string | null {
  for (const r of recipes) {
    const ids = r.ingredients.map((i) => i.id);
    if (ids.length === 2) {
      if ((ids[0] === ingA && ids[1] === ingB) || (ids[0] === ingB && ids[1] === ingA)) {
        return r.id;
      }
    }
  }
  return null;
}
