import {
  BloomwalkerState,
  KingdomMaterials,
  KingdomPlotId,
  KingdomState,
  LifeJobId,
} from './types';

export interface KingdomPlotDef {
  id: KingdomPlotId;
  name: string;
  subtitle: string;
  x: number; // % on oakhavenKingdomBuild
  y: number; // %
  preferredJob: LifeJobId;
  baseKgPerMin: number;
  yieldMaterial: keyof KingdomMaterials;
  materialPerHarvest: number;
  costs: { kg: number; timber: number; stone: number; herb?: number; cloth?: number }[];
  perkNote: string;
}

export interface LifeJobDef {
  id: LifeJobId;
  name: string;
  actionLabel: string;
  station: string;
  color: string;
  materialGain: Partial<KingdomMaterials>;
  kgGain: number;
  xpGain: number;
  perkLabel: string;
}

export interface KingdomResidentDef {
  id: string;
  name: string;
  title: string;
  specialtyJob: LifeJobId;
  quote: string;
  color: string;
  requiresWishId?: string;
}

export interface KingdomDecreeDef {
  id: string;
  title: string;
  description: string;
  costKg: number;
  costTimber: number;
  costStone: number;
  costDew: number;
  bonusKgPct: number;
  happinessBonus: number;
  combatNote: string;
}

export interface BlightPatchDef {
  id: string;
  name: string;
  x: number; // % on bloomwalkerHouse
  y: number; // %
  dewCost: number;
  higgledyName: string;
  higgledyColor: string;
  rewardHerb: number;
  rewardKg: number;
  happinessBonus: number;
  bloomNote: string;
}

export const LIFE_RANK_THRESHOLDS = [
  { rank: 'Fledgling', minXp: 0, mult: 1.0 },
  { rank: 'Apprentice', minXp: 60, mult: 1.2 },
  { rank: 'Adept', minXp: 150, mult: 1.45 },
  { rank: 'Master', minXp: 300, mult: 1.8 },
] as const;

export const KINGDOM_PLOTS: KingdomPlotDef[] = [
  {
    id: 'guild_hall',
    name: 'Oakhaven Hall',
    subtitle: 'Heart of the Kingdom',
    x: 49,
    y: 35,
    preferredJob: 'florist',
    baseKgPerMin: 26,
    yieldMaterial: 'bloomDew',
    materialPerHarvest: 1,
    costs: [
      { kg: 140, timber: 6, stone: 6 },
      { kg: 320, timber: 14, stone: 12, cloth: 2 },
      { kg: 640, timber: 24, stone: 22, cloth: 4 },
    ],
    perkNote: 'Boosts all treasury income & unlocks grander roofs',
  },
  {
    id: 'lumber_mill',
    name: 'Cedar Sawmill',
    subtitle: 'Water-Turned Timberworks',
    x: 33,
    y: 44,
    preferredJob: 'woodcutter',
    baseKgPerMin: 18,
    yieldMaterial: 'timber',
    materialPerHarvest: 3,
    costs: [
      { kg: 90, timber: 4, stone: 3 },
      { kg: 210, timber: 10, stone: 8 },
      { kg: 440, timber: 18, stone: 14, cloth: 2 },
    ],
    perkNote: 'Supplies seasoned cedar for new roofs & bridges',
  },
  {
    id: 'bakery',
    name: 'Sunwheat Bakery',
    subtitle: 'Warm Tarts & Loaves',
    x: 47,
    y: 54,
    preferredJob: 'chef',
    baseKgPerMin: 22,
    yieldMaterial: 'herb',
    materialPerHarvest: 1,
    costs: [
      { kg: 100, timber: 5, stone: 4 },
      { kg: 240, timber: 10, stone: 9, herb: 4 },
      { kg: 480, timber: 18, stone: 16, herb: 8 },
    ],
    perkNote: 'Raises citizen happiness & party Max HP in battle',
  },
  {
    id: 'herb_garden',
    name: 'Dewleaf Terraces',
    subtitle: 'Sunlit Tea & Blossoms',
    x: 25,
    y: 62,
    preferredJob: 'farmer',
    baseKgPerMin: 16,
    yieldMaterial: 'herb',
    materialPerHarvest: 3,
    costs: [
      { kg: 80, timber: 4, stone: 2 },
      { kg: 190, timber: 8, stone: 6, herb: 3 },
      { kg: 390, timber: 14, stone: 12, herb: 6 },
    ],
    perkNote: 'Cultivates fragrant herbs & glowing Bloom Dew',
  },
  {
    id: 'quarry',
    name: 'Brookstone Quarry',
    subtitle: 'Mossy Dressed Masonry',
    x: 70,
    y: 47,
    preferredJob: 'miner',
    baseKgPerMin: 19,
    yieldMaterial: 'stone',
    materialPerHarvest: 3,
    costs: [
      { kg: 95, timber: 5, stone: 3 },
      { kg: 220, timber: 11, stone: 8 },
      { kg: 450, timber: 18, stone: 16 },
    ],
    perkNote: 'Cuts fine river stone for halls & shrines',
  },
  {
    id: 'apothecary',
    name: 'Loom & Alembic',
    subtitle: 'Tailoring & Tonics',
    x: 76,
    y: 74,
    preferredJob: 'alchemist',
    baseKgPerMin: 24,
    yieldMaterial: 'cloth',
    materialPerHarvest: 1,
    costs: [
      { kg: 120, timber: 6, stone: 5, herb: 3 },
      { kg: 280, timber: 12, stone: 10, herb: 6 },
      { kg: 540, timber: 20, stone: 18, cloth: 3 },
    ],
    perkNote: 'Weaves Hearth Cloth & sharpens magic in combat',
  },
];

export const LIFE_JOBS: LifeJobDef[] = [
  {
    id: 'woodcutter',
    name: 'Woodcutter',
    actionLabel: 'Chop Cedar',
    station: 'Cedar Grove',
    color: '#6e8c3f',
    materialGain: { timber: 3 },
    kgGain: 14,
    xpGain: 24,
    perkLabel: '+Timber yield & +ATK per rank',
  },
  {
    id: 'miner',
    name: 'Miner',
    actionLabel: 'Quarry Stone',
    station: 'River Ledge',
    color: '#6f7e8a',
    materialGain: { stone: 3 },
    kgGain: 16,
    xpGain: 24,
    perkLabel: '+Stone yield & +DEF per rank',
  },
  {
    id: 'farmer',
    name: 'Farmer',
    actionLabel: 'Tend Herbs',
    station: 'Terrace Beds',
    color: '#3f8c66',
    materialGain: { herb: 3, bloomDew: 1 },
    kgGain: 12,
    xpGain: 22,
    perkLabel: '+Herb & Dew yield',
  },
  {
    id: 'alchemist',
    name: 'Alchemist',
    actionLabel: 'Distill Dew',
    station: 'Copper Still',
    color: '#7a589c',
    materialGain: { bloomDew: 2 },
    kgGain: 20,
    xpGain: 26,
    perkLabel: '+MAG & faster brew output',
  },
  {
    id: 'chef',
    name: 'Chef',
    actionLabel: 'Bake Tart',
    station: 'Hearth Oven',
    color: '#c46f32',
    materialGain: { herb: 1 },
    kgGain: 26,
    xpGain: 24,
    perkLabel: '+Treasury KG & +Max HP',
  },
  {
    id: 'florist',
    name: 'Florist',
    actionLabel: 'Weave Bloom',
    station: 'Sunlit Loom',
    color: '#c45e7c',
    materialGain: { cloth: 1, bloomDew: 1 },
    kgGain: 18,
    xpGain: 25,
    perkLabel: '+Hearth Cloth & happiness',
  },
];

export const BASE_RESIDENTS: KingdomResidentDef[] = [
  {
    id: 'elder_mara',
    name: 'Elder Mara',
    title: 'Storykeeper',
    specialtyJob: 'florist',
    quote: 'Every cottage needs a lantern lit before dusk.',
    color: '#c89b4d',
  },
  {
    id: 'pip',
    name: 'Pip',
    title: 'Lantern Sprite',
    specialtyJob: 'alchemist',
    quote: 'Tidying dew jars keeps the cauldron singing!',
    color: '#d9a441',
  },
  {
    id: 'linden',
    name: 'Linden',
    title: 'Wandering Wizard',
    specialtyJob: 'woodcutter',
    quote: 'Good timber smells like morning rain.',
    color: '#4e8a62',
  },
  {
    id: 'bramble',
    name: 'Bramble',
    title: 'Acorn Knight',
    specialtyJob: 'miner',
    quote: 'Stand back—this river stone won’t split itself!',
    color: '#7a9145',
  },
  {
    id: 'pebblefin',
    name: 'Pebblefin',
    title: 'Brook Otter',
    specialtyJob: 'farmer',
    quote: 'Fresh splashes make the plumpest dew-leaves.',
    color: '#3f7e9e',
  },
  {
    id: 'galewisp',
    name: 'Galewisp',
    title: 'Breeze Finch',
    specialtyJob: 'chef',
    quote: 'A gentle draft cools every cinnamon crust.',
    color: '#6b67a8',
  },
];

export const KINGDOM_DECREES: KingdomDecreeDef[] = [
  {
    id: 'lantern_roads',
    title: 'Lantern Cobblestones',
    description: 'Line the hillside terraces with warm brass streetlamps so merchants travel after sunset.',
    costKg: 180,
    costTimber: 8,
    costStone: 6,
    costDew: 3,
    bonusKgPct: 20,
    happinessBonus: 8,
    combatNote: '+20% passive Kingsguilders yield',
  },
  {
    id: 'festival_hearth',
    title: 'Harvest Tea Festival',
    description: 'Welcome travelers from Cerulean Crossing with honey tarts and music on the stone bridge.',
    costKg: 260,
    costTimber: 10,
    costStone: 8,
    costDew: 5,
    bonusKgPct: 25,
    happinessBonus: 12,
    combatNote: '+25% yield & boosted citizen warmth',
  },
  {
    id: 'higgledy_accord',
    title: 'Higgledy Sanctuary Charter',
    description: 'Reserve mossy hollows for wandering sprites in exchange for dew-blessed tools.',
    costKg: 340,
    costTimber: 12,
    costStone: 10,
    costDew: 8,
    bonusKgPct: 30,
    happinessBonus: 14,
    combatNote: '+30% yield & +1 Bloom Dew per harvest',
  },
];

export const BLIGHT_PATCHES: BlightPatchDef[] = [
  {
    id: 'ashy_hollow',
    name: 'Ashy Canopy',
    x: 15,
    y: 41,
    dewCost: 2,
    higgledyName: 'Mossbell',
    higgledyColor: '#76b569',
    rewardHerb: 3,
    rewardKg: 45,
    happinessBonus: 6,
    bloomNote: 'Sunbeams break through the slate clouds.',
  },
  {
    id: 'silent_mist',
    name: 'Soot Cloudbank',
    x: 28,
    y: 28,
    dewCost: 2,
    higgledyName: 'Skypuff',
    higgledyColor: '#79a8d9',
    rewardHerb: 2,
    rewardKg: 55,
    happinessBonus: 6,
    bloomNote: 'A warm breeze chases the ash haze eastward.',
  },
  {
    id: 'gray_brambles',
    name: 'Gray Brambles',
    x: 18,
    y: 59,
    dewCost: 3,
    higgledyName: 'Poppypip',
    higgledyColor: '#e07a5f',
    rewardHerb: 4,
    rewardKg: 60,
    happinessBonus: 7,
    bloomNote: 'Wild poppies erupt along the timber fence.',
  },
  {
    id: 'withered_roots',
    name: 'Withered Roots',
    x: 10,
    y: 74,
    dewCost: 3,
    higgledyName: 'Fernwick',
    higgledyColor: '#5da67c',
    rewardHerb: 4,
    rewardKg: 65,
    happinessBonus: 7,
    bloomNote: 'New green shoots curl around the old roots.',
  },
  {
    id: 'sooty_trail',
    name: 'Sooty Wheel-Ruts',
    x: 27,
    y: 76,
    dewCost: 4,
    higgledyName: 'Daisydot',
    higgledyColor: '#f0c456',
    rewardHerb: 5,
    rewardKg: 80,
    happinessBonus: 8,
    bloomNote: 'Clover and daisies carpet Hearthstrider’s steps.',
  },
  {
    id: 'frosty_cairn',
    name: 'Ash Cairn',
    x: 36,
    y: 65,
    dewCost: 4,
    higgledyName: 'Lupin',
    higgledyColor: '#9b7fd1',
    rewardHerb: 5,
    rewardKg: 95,
    happinessBonus: 10,
    bloomNote: 'Tall violet lupines chime gently by the rear leg.',
  },
];

export const GARDEN_CROPS = [
  'Sunpetal Daisy',
  'Starlight Lavender',
  'Honey Sage',
  'Cloudberry Mint',
] as const;

export function getLifeRank(xp: number): {
  rank: (typeof LIFE_RANK_THRESHOLDS)[number]['rank'];
  mult: number;
  progress: number;
  nextXp: number | null;
} {
  let currentIdx = 0;
  for (let i = 0; i < LIFE_RANK_THRESHOLDS.length; i++) {
    if (xp >= LIFE_RANK_THRESHOLDS[i].minXp) currentIdx = i;
  }
  const cur = LIFE_RANK_THRESHOLDS[currentIdx];
  const next = LIFE_RANK_THRESHOLDS[currentIdx + 1];
  if (!next) {
    return { rank: cur.rank, mult: cur.mult, progress: 1, nextXp: null };
  }
  const span = next.minXp - cur.minXp;
  const progress = Math.max(0, Math.min(1, (xp - cur.minXp) / span));
  return { rank: cur.rank, mult: cur.mult, progress, nextXp: next.minXp };
}

export function computeTotalKingdomLevels(kingdom: KingdomState): number {
  return KINGDOM_PLOTS.reduce((acc, p) => acc + (kingdom.plots[p.id]?.level ?? 0), 0);
}

export function computeKingdomYieldPerMin(
  kingdom: KingdomState,
  purifiedCount = 0,
  extraCitizens = 0
): number {
  let base = 0;
  for (const plot of KINGDOM_PLOTS) {
    const state = kingdom.plots[plot.id];
    if (!state || state.level <= 0) continue;
    const assignedMult = state.assignedId ? 1.3 : 1.0;
    const rankMult = getLifeRank(kingdom.lifeXp[plot.preferredJob] ?? 0).mult;
    base += plot.baseKgPerMin * state.level * assignedMult * rankMult;
  }
  let decreePct = 0;
  for (const d of KINGDOM_DECREES) {
    if (kingdom.decrees.includes(d.id)) decreePct += d.bonusKgPct;
  }
  const bloomBonus = purifiedCount * 0.08;
  const citizenBonus = Math.min(0.4, extraCitizens * 0.05);
  return Math.round(base * (1 + decreePct / 100 + bloomBonus + citizenBonus));
}

export function computePendingHarvest(
  kingdom: KingdomState,
  nowMs: number,
  purifiedCount = 0,
  extraCitizens = 0
): { minutesElapsed: number; kg: number; materials: KingdomMaterials } {
  const elapsedMin = Math.max(0, Math.min(120, (nowMs - kingdom.lastHarvestMs) / 60000));
  const yieldPerMin = computeKingdomYieldPerMin(kingdom, purifiedCount, extraCitizens);
  const kg = Math.floor(elapsedMin * yieldPerMin);

  const materials: KingdomMaterials = {
    timber: 0,
    stone: 0,
    herb: 0,
    bloomDew: 0,
    cloth: 0,
  };
  const cycles = Math.floor(elapsedMin / 0.5);
  if (cycles > 0) {
    for (const plot of KINGDOM_PLOTS) {
      const state = kingdom.plots[plot.id];
      if (!state || state.level <= 0) continue;
      const gain = Math.max(1, Math.floor((plot.materialPerHarvest * state.level * cycles) / 4));
      materials[plot.yieldMaterial] += gain;
    }
    if (kingdom.decrees.includes('higgledy_accord')) {
      materials.bloomDew += 1;
    }
  }
  return { minutesElapsed: elapsedMin, kg, materials };
}

export function canUpgradePlot(
  plotId: KingdomPlotId,
  kingdom: KingdomState
): {
  canUpgrade: boolean;
  isMax: boolean;
  nextLevel: number;
  cost: KingdomPlotDef['costs'][number] | null;
} {
  const def = KINGDOM_PLOTS.find((p) => p.id === plotId);
  if (!def) return { canUpgrade: false, isMax: true, nextLevel: 0, cost: null };
  const curLv = kingdom.plots[plotId]?.level ?? 0;
  if (curLv >= def.costs.length) {
    return { canUpgrade: false, isMax: true, nextLevel: curLv, cost: null };
  }
  const cost = def.costs[curLv];
  const ok =
    kingdom.kingsguilders >= cost.kg &&
    kingdom.materials.timber >= cost.timber &&
    kingdom.materials.stone >= cost.stone &&
    kingdom.materials.herb >= (cost.herb ?? 0) &&
    kingdom.materials.cloth >= (cost.cloth ?? 0);
  return { canUpgrade: ok, isMax: false, nextLevel: curLv + 1, cost };
}

export function canPurifyPatch(
  patchId: string,
  bloomwalker: BloomwalkerState,
  kingdom: KingdomState
): boolean {
  if (bloomwalker.purifiedPatches.includes(patchId)) return false;
  const def = BLIGHT_PATCHES.find((p) => p.id === patchId);
  if (!def) return false;
  return kingdom.materials.bloomDew >= def.dewCost;
}

export function computeKingdomCombatBonus(
  kingdom: KingdomState,
  bloomwalker: BloomwalkerState
): { bonusAtk: number; bonusDef: number; bonusMag: number; bonusMaxHp: number } {
  const woodRank = LIFE_RANK_THRESHOLDS.findIndex((r) => r.rank === getLifeRank(kingdom.lifeXp.woodcutter ?? 0).rank);
  const mineRank = LIFE_RANK_THRESHOLDS.findIndex((r) => r.rank === getLifeRank(kingdom.lifeXp.miner ?? 0).rank);
  const alchRank = LIFE_RANK_THRESHOLDS.findIndex((r) => r.rank === getLifeRank(kingdom.lifeXp.alchemist ?? 0).rank);
  const chefRank = LIFE_RANK_THRESHOLDS.findIndex((r) => r.rank === getLifeRank(kingdom.lifeXp.chef ?? 0).rank);
  const purified = bloomwalker.purifiedPatches.length;

  return {
    bonusAtk: woodRank * 2 + (purified >= 3 ? 2 : 0),
    bonusDef: mineRank * 2 + (kingdom.plots.quarry?.level ?? 0),
    bonusMag: alchRank * 2 + Math.floor(purified / 2) + (kingdom.plots.apothecary?.level ?? 0),
    bonusMaxHp: chefRank * 16 + (kingdom.plots.bakery?.level ?? 0) * 14 + purified * 6,
  };
}
