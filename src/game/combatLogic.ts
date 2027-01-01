import {
  AlchemyRecipe,
  ArenaBounds,
  EnemyBehaviorPolicy,
  PartyMemberDef,
  SaveData,
  Sign,
  SwiftErrandDef,
  TacticMode,
  TreatCategory,
} from './types';

export function clampToEllipse(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): { x: number; y: number } {
  if (rx <= 0 || ry <= 0) return { x: cx, y: cy };
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  const d = Math.hypot(dx, dy);
  if (d <= 1) return { x, y };
  return {
    x: cx + (dx / d) * rx,
    y: cy + (dy / d) * ry,
  };
}

/**
 * Canonical Ni no Kuni Astral Sign advantage calculation.
 * Sun > Moon > Star > Sun. Planet stands outside the triangle with neutral balance.
 * Double Signs amplify both advantage and resistance magnitude.
 */
export function getSignMultiplier(
  attacker: Sign,
  defender: Sign,
  attackerDouble = false,
  defenderDouble = false
): { mult: number; tag?: 'STRONG' | 'RESIST' | 'DOUBLE' } {
  if (
    attacker === 'neutral' ||
    defender === 'neutral' ||
    attacker === 'planet' ||
    defender === 'planet'
  ) {
    return { mult: 1 };
  }
  const strongBonus = attackerDouble || defenderDouble ? 1.58 : 1.45;
  const resistMult = attackerDouble || defenderDouble ? 0.65 : 0.72;
  if (
    (attacker === 'sun' && defender === 'moon') ||
    (attacker === 'moon' && defender === 'star') ||
    (attacker === 'star' && defender === 'sun')
  ) {
    return { mult: strongBonus, tag: attackerDouble ? 'DOUBLE' : 'STRONG' };
  }
  if (
    (defender === 'sun' && attacker === 'moon') ||
    (defender === 'moon' && attacker === 'star') ||
    (defender === 'star' && attacker === 'sun')
  ) {
    return { mult: resistMult, tag: 'RESIST' };
  }
  return { mult: 1 };
}

export function computeTreatGain(
  treatCategory: TreatCategory | undefined,
  favoriteCategory: TreatCategory | undefined,
  baseValue: number
): { statGain: number; bondGain: number; isFavorite: boolean } {
  const isFavorite = Boolean(treatCategory && favoriteCategory && treatCategory === favoriteCategory);
  return {
    statGain: isFavorite ? baseValue * 2 : baseValue,
    bondGain: isFavorite ? 2 : 1,
    isFavorite,
  };
}

export function canCraftRecipe(recipe: AlchemyRecipe, inventory: Record<string, number>): boolean {
  return recipe.ingredients.every((ing) => (inventory[ing.id] ?? 0) >= ing.qty);
}

export function applyCraftRecipe(
  recipe: AlchemyRecipe,
  inventory: Record<string, number>
): Record<string, number> | null {
  if (!canCraftRecipe(recipe, inventory)) return null;
  const next = { ...inventory };
  for (const ing of recipe.ingredients) {
    next[ing.id] = Math.max(0, (next[ing.id] ?? 0) - ing.qty);
  }
  next[recipe.outputId] = (next[recipe.outputId] ?? 0) + recipe.outputQty;
  return next;
}

export function canMetamorphose(member: PartyMemberDef, save: SaveData): boolean {
  if (!member.evolutionDropId || !member.evolvedName) return false;
  if (save.evolvedMembers.includes(member.id)) return false;
  return (save.inventory[member.evolutionDropId] ?? 0) >= 1;
}

export function computePlayerDamage(params: {
  rawPower: number;
  atkStat: number;
  enemyDef: number;
  attackerSign: Sign;
  defenderSign: Sign;
  attackerDouble?: boolean;
  defenderDouble?: boolean;
  evolved?: boolean;
  tactic: TacticMode;
  variance?: number; // deterministic override for tests (0..1)
}): { damage: number; tag?: 'STRONG' | 'RESIST' | 'DOUBLE'; mult: number } {
  const {
    rawPower,
    atkStat,
    enemyDef,
    attackerSign,
    defenderSign,
    attackerDouble,
    defenderDouble,
    evolved,
    tactic,
    variance,
  } = params;
  const { mult, tag } = getSignMultiplier(attackerSign, defenderSign, attackerDouble, defenderDouble);
  const tacticMult = tactic === 'attack' ? 1.18 : tactic === 'defend' ? 0.85 : 1;
  const evolvedMult = evolved ? 1.22 : 1;
  const base = rawPower + atkStat * 0.65 - enemyDef * 0.35;
  const randFactor = variance !== undefined ? 0.94 + variance * 0.12 : 0.94 + Math.random() * 0.12;
  const damage = Math.max(4, Math.round(base * mult * tacticMult * evolvedMult * randFactor));
  return { damage, tag, mult };
}

export function computeIncomingDamage(params: {
  rawDmg: number;
  playerDef: number;
  defending: boolean;
  timingWindow: boolean;
  isHeavy: boolean;
  tactic: TacticMode;
  shieldActive: boolean;
}): { damage: number; niceGuard: boolean } {
  const { rawDmg, playerDef, defending, timingWindow, isHeavy, tactic, shieldActive } = params;
  const tacticGuard = tactic === 'defend' ? 0.78 : 1;
  const shieldMult = shieldActive ? 0.55 : 1;

  if (defending) {
    const niceGuard = timingWindow || isHeavy;
    const blockMult = niceGuard ? 0.25 : 0.42;
    const damage = Math.max(1, Math.round((rawDmg - playerDef * 0.3) * blockMult * tacticGuard * shieldMult));
    return { damage, niceGuard };
  }
  const damage = Math.max(3, Math.round((rawDmg - playerDef * 0.35) * tacticGuard * shieldMult));
  return { damage, niceGuard: false };
}

export function computeXpGain(
  baseXp: number,
  currentLevel: number,
  currentXp: number,
  xpToNext: (lv: number) => number
): {
  nextLevel: number;
  nextXp: number;
  leveledUp: boolean;
} {
  let nextLevel = currentLevel;
  let nextXp = currentXp + Math.max(0, Math.round(baseXp));
  while (nextXp >= xpToNext(nextLevel)) {
    nextXp -= xpToNext(nextLevel);
    nextLevel += 1;
  }
  return { nextLevel, nextXp, leveledUp: nextLevel > currentLevel };
}

export function getEnemyBehaviorPolicy(spriteId: string, isBoss?: boolean): EnemyBehaviorPolicy {
  if (isBoss) return 'boss';
  if (spriteId === 'thornimp' || spriteId === 'mistmoth') return 'orbiter';
  if (spriteId === 'cindertoad') return 'hopper';
  return 'charger';
}

export function computeEnemySteering(params: {
  policy: EnemyBehaviorPolicy;
  enemyX: number;
  enemyY: number;
  playerX: number;
  playerY: number;
  moveSpeed: number;
  dt: number;
  elapsedSec: number;
  orbitDir: number;
  bounds: ArenaBounds;
}): { x: number; y: number; facing: number; moving: boolean } {
  const { policy, enemyX, enemyY, playerX, playerY, moveSpeed, dt, elapsedSec, orbitDir, bounds } =
    params;
  const dx = playerX - enemyX;
  const dy = playerY - enemyY;
  const dist = Math.hypot(dx, dy) || 0.0001;
  const nx = dx / dist;
  const ny = dy / dist;
  const facing = dx >= 0 ? 1 : -1;

  let moveX = 0;
  let moveY = 0;

  if (policy === 'orbiter') {
    const preferredMin = 0.19;
    const preferredMax = 0.29;
    const tx = -ny * orbitDir;
    const ty = nx * orbitDir;
    if (dist < preferredMin) {
      moveX = -nx * 0.75 + tx * 0.55;
      moveY = -ny * 0.75 + ty * 0.55;
    } else if (dist > preferredMax) {
      moveX = nx * 0.75 + tx * 0.45;
      moveY = ny * 0.75 + ty * 0.45;
    } else {
      moveX = tx * 0.9;
      moveY = ty * 0.9;
    }
  } else if (policy === 'hopper') {
    const hopCycle = Math.sin(elapsedSec * 3.8);
    if (dist > 0.145 && hopCycle > -0.15) {
      const burst = 0.6 + Math.max(0, hopCycle) * 0.9;
      moveX = nx * burst;
      moveY = ny * burst;
    }
  } else if (policy === 'boss') {
    if (dist > 0.155) {
      moveX = nx;
      moveY = ny;
    } else if (dist < 0.095) {
      moveX = -nx * 0.4;
      moveY = -ny * 0.4;
    } else {
      moveX = -ny * orbitDir * 0.42;
      moveY = nx * orbitDir * 0.42;
    }
  } else {
    if (dist > 0.105) {
      moveX = nx;
      moveY = ny;
    }
  }

  const moveLen = Math.hypot(moveX, moveY);
  if (moveLen < 0.02) {
    return { x: enemyX, y: enemyY, facing, moving: false };
  }
  const scaled = clampToEllipse(
    enemyX + (moveX / Math.max(1, moveLen)) * moveSpeed * dt,
    enemyY + (moveY / Math.max(1, moveLen)) * moveSpeed * dt,
    bounds.cx,
    bounds.cy,
    bounds.rx,
    bounds.ry
  );
  return { x: scaled.x, y: scaled.y, facing, moving: true };
}

export function stepGhostBar(currentGhost: number, targetHp: number, dt: number): number {
  if (targetHp >= currentGhost) return targetHp;
  const speed = Math.max(18, (currentGhost - targetHp) * 2.8);
  return Math.max(targetHp, currentGhost - speed * dt);
}

export function getErrandProgress(
  errand: SwiftErrandDef,
  save: SaveData
): { current: number; target: number; complete: boolean; claimed: boolean } {
  let current = 0;
  if (errand.kind === 'glims') current = save.totalGlorms;
  else if (errand.kind === 'guards') current = save.totalNiceBlocks;
  else if (errand.kind === 'virtues') current = save.heartVirtues.length;
  else if (errand.kind === 'riddles') current = save.solvedRiddles.length;
  else if (errand.kind === 'tamed') current = save.tamedSpecies.length;
  else if (errand.kind === 'chapters') current = save.clearedChapters.length;
  const claimed = save.meritStampsClaimed.includes(errand.id);
  return {
    current: Math.min(errand.target, current),
    target: errand.target,
    complete: current >= errand.target,
    claimed,
  };
}

export function getMeritPerks(
  claimedIds: string[],
  errands: SwiftErrandDef[]
): { totalStamps: number; glimmerMagnet: boolean; sageFocus: boolean; masterTamer: boolean } {
  const totalStamps = errands.reduce(
    (sum, err) => (claimedIds.includes(err.id) ? sum + err.stamps : sum),
    0
  );
  return {
    totalStamps,
    glimmerMagnet: totalStamps >= 4,
    sageFocus: totalStamps >= 8,
    masterTamer: totalStamps >= 12,
  };
}

export function canSerenadeTarget(
  hp: number,
  maxHp: number,
  isBoss?: boolean,
  masterTamer = false
): boolean {
  if (isBoss || hp <= 0 || maxHp <= 0) return false;
  const threshold = masterTamer ? 0.5 : 0.35;
  return hp / maxHp <= threshold;
}

export function computeEquipmentBonus(
  equipped: { weapon: string | null; armor: string | null; charm: string | null },
  catalog: { id: string; atk: number; def: number; mag: number; maxHp: number; maxMp: number }[]
): { atk: number; def: number; mag: number; maxHp: number; maxMp: number } {
  const ids = [equipped.weapon, equipped.armor, equipped.charm].filter(Boolean) as string[];
  return ids.reduce(
    (acc, id) => {
      const item = catalog.find((c) => c.id === id);
      if (!item) return acc;
      return {
        atk: acc.atk + item.atk,
        def: acc.def + item.def,
        mag: acc.mag + item.mag,
        maxHp: acc.maxHp + item.maxHp,
        maxMp: acc.maxMp + item.maxMp,
      };
    },
    { atk: 0, def: 0, mag: 0, maxHp: 0, maxMp: 0 }
  );
}

export function computeComboMultiplier(combo: number): { mult: number; rank: string | null } {
  if (combo >= 18) return { mult: 1.4, rank: 'BRILLIANT!' };
  if (combo >= 10) return { mult: 1.25, rank: 'SUPERB!' };
  if (combo >= 5) return { mult: 1.12, rank: 'BRISK!' };
  return { mult: 1, rank: null };
}

export function canPurchaseShopItem(guilders: number, price: number): boolean {
  return guilders >= price && price >= 0;
}
