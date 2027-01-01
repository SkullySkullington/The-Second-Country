export type Sign = 'sun' | 'moon' | 'star' | 'planet' | 'neutral';

export type Genus =
  | 'Milites'
  | 'Aquatica'
  | 'Aves'
  | 'Bestiae'
  | 'Flora'
  | 'Arcana'
  | 'Automata'
  | 'Daemonia'
  | 'Nymphae';

export type TreatCategory = 'chocolate' | 'pie' | 'icecream';

export type HeartVirtueId =
  | 'courage'
  | 'kindness'
  | 'restraint'
  | 'enthusiasm'
  | 'belief'
  | 'confidence'
  | 'love'
  | 'ambition';

export type MusicMood =
  | 'title'
  | 'map'
  | 'calm'
  | 'town'
  | 'oasis'
  | 'cove'
  | 'sky'
  | 'battle'
  | 'boss';

export type RegionId = 'oakhaven' | 'al_mamoon' | 'castaway_cove' | 'hamelin';

export type EquipSlot = 'weapon' | 'armor' | 'charm';

export type ScreenMode =
  | 'BOOT'
  | 'TITLE'
  | 'PROLOGUE'
  | 'MAP'
  | 'INTRO_STORY'
  | 'BATTLE'
  | 'VICTORY_STORY'
  | 'RESULT'
  | 'GAME_OVER'
  | 'FINALE';

export type SpriteId =
  | 'linden'
  | 'bramble'
  | 'pebblefin'
  | 'galewisp'
  | 'mossboar'
  | 'thornimp'
  | 'cindertoad'
  | 'mistmoth'
  | 'vesper';

export type TacticMode = 'balanced' | 'attack' | 'defend';

export interface Skill {
  id: string;
  name: string;
  sign: Sign;
  mpCost: number;
  power: number;
  cooldown: number; // seconds
  kind: 'projectile' | 'aoe' | 'heal' | 'shield' | 'strike';
  range: number; // normalized arena units (0..1)
  radius?: number;
  description: string;
  color: string;
  secretSpell?: boolean;
}

export interface PartyMemberDef {
  id: 'linden' | 'bramble' | 'pebblefin' | 'galewisp';
  name: string;
  role: string;
  spriteId: SpriteId;
  sign: Sign;
  doubleSign?: boolean;
  genus: Genus;
  favoriteTreatCategory?: TreatCategory;
  evolutionDropId?: 'sundrop' | 'moondrop' | 'stardrop';
  evolvedName?: string;
  evolvedRole?: string;
  evolvedBio?: string;
  isWizard?: boolean;
  baseAtk: number;
  baseDef: number;
  baseMag: number;
  moveSpeed: number;
  maxStamina: number;
  attackCooldown: number;
  attackRange: number;
  attackLabel: string;
  miracleName: string;
  miracleDesc: string;
  miracleColor: string;
  skills: Skill[];
  bio: string;
}

export interface ItemDef {
  id: string;
  name: string;
  shortDesc: string;
  kind: 'hp' | 'mp' | 'both' | 'treat' | 'ingredient' | 'drop';
  value: number;
  treatStat?: 'atk' | 'def' | 'mag';
  treatCategory?: TreatCategory;
  dropSign?: Sign;
  color: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  spriteId: SpriteId;
  sign: Sign;
  doubleSign?: boolean;
  genus: Genus;
  loreNote: string;
  maxHp: number;
  atk: number;
  def: number;
  moveSpeed: number;
  radius: number;
  scale: number;
  isBoss?: boolean;
  attackInterval: number;
  attackName: string;
  heavyName: string;
  heavyRange: number;
  heavyColor: string;
  startX: number;
  startY: number;
}

export type EnemyBehaviorPolicy = 'charger' | 'orbiter' | 'hopper' | 'boss';

export interface StoryLine {
  speaker: string;
  role?: string;
  portrait?:
    | 'linden'
    | 'bramble'
    | 'pebblefin'
    | 'galewisp'
    | 'elder'
    | 'pip'
    | 'vesper'
    | 'spirit';
  text: string;
}

export interface ArenaBounds {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface ChapterDef {
  id: number;
  title: string;
  region: string;
  heartPiece: string;
  heartVirtueId: HeartVirtueId;
  heartMeaning: string;
  mapX: number; // %
  mapY: number; // %
  arenaImage: string;
  arenaBounds: ArenaBounds;
  ambientKind: 'pollen' | 'leaves' | 'lanterns' | 'sand' | 'spray' | 'gears';
  regionId?: RegionId;
  musicMood?: MusicMood;
  recommendedLv: number;
  guildReward: number;
  xpReward: number;
  treatReward: { id: string; qty: number }[];
  introLines: StoryLine[];
  victoryLines: StoryLine[];
  enemies: EnemyDef[];
  bossSubtitle?: string;
}

export interface FamiliarBoosts {
  atk: number;
  def: number;
  mag: number;
  bond: number;
}

export type LifeJobId = 'woodcutter' | 'miner' | 'farmer' | 'alchemist' | 'chef' | 'florist';

export type KingdomPlotId =
  | 'guild_hall'
  | 'bakery'
  | 'lumber_mill'
  | 'quarry'
  | 'herb_garden'
  | 'apothecary';

export interface KingdomMaterials {
  timber: number;
  stone: number;
  herb: number;
  bloomDew: number;
  cloth: number;
}

export interface KingdomPlotState {
  level: number; // 0..3
  assignedId: string | null; // party member id, NPC id, or wish ally id
}

export interface KingdomState {
  kingsguilders: number;
  materials: KingdomMaterials;
  plots: Record<KingdomPlotId, KingdomPlotState>;
  lifeXp: Record<LifeJobId, number>;
  decrees: string[];
  lastHarvestMs: number;
  happiness: number; // 0..100
}

export interface BloomwalkerState {
  purifiedPatches: string[];
  stepsTaken: number;
  gardenStage: number; // 0 empty, 1 planted, 2 watered/sprouting, 3 ready to harvest
  gardenCrop: string | null;
  houseName: string;
  mealsSimmered: number;
  clothWoven: number;
}


export interface OakhavenProgress {
  elderMaraMet: boolean;
  oldBellRung: boolean;
  foundMoonpetals?: boolean;
  readSignpost?: boolean;
  madeWellWish?: boolean;
}

export interface SaveData {
  level: number;
  xp: number;
  guilders: number;
  clearedChapters: number[];
  heartPieces: string[];
  heartVirtues: HeartVirtueId[];
  takenVirtues: HeartVirtueId[];
  evolvedMembers: PartyMemberDef['id'][];
  unlockedSpells: string[];
  solvedRiddles: string[];
  fullness: Record<PartyMemberDef['id'], number>;
  inventory: Record<string, number>;
  boosts: Record<PartyMemberDef['id'], FamiliarBoosts>;
  bestTimeByChapter: Record<number, number>;
  totalNiceBlocks: number;
  totalGlorms: number;
  tamedSpecies: string[];
  meritStampsClaimed: string[];
  ownedEquipment: string[];
  equipped: Record<EquipSlot, string | null>;
  forageClaimed: string[];
  trialsCleared: string[];
  lastRegionId: RegionId;
  battlesWon: number;
  visitedGuests: string[];
  exploredSpots: string[];
  starlightTickets: number;
  wishPityCount: number;
  totalWishes: number;
  wishRoster: Record<string, number>;
  equippedAllyId: string | null;
  kingdom: KingdomState;
  bloomwalker: BloomwalkerState;
  oakhavenProgress: OakhavenProgress;
  seenTutorials: string[];
  muted: boolean;
}

export interface GlormOrb {
  id: number;
  kind: 'hp' | 'mp' | 'gold';
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  bobPhase: number;
}

export interface Projectile {
  id: number;
  fromPlayer: boolean;
  x: number;
  y: number;
  tx: number;
  ty: number;
  targetId?: string;
  speed: number;
  damage: number;
  sign: Sign;
  doubleSign?: boolean;
  color: string;
  radius: number;
  kind: 'orb' | 'slash' | 'wave' | 'chime';
  age: number;
  maxAge: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  scale?: number;
  ttl: number;
}

export interface ImpactRing {
  id: number;
  x: number;
  y: number;
  color: string;
  maxRadius: number;
  age: number;
  duration: number;
}

export interface EnemyState {
  uid: string;
  def: EnemyDef;
  policy: EnemyBehaviorPolicy;
  orbitDir: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  ghostHp: number;
  facing: number; // -1 left, 1 right
  state: 'idle' | 'chase' | 'telegraph' | 'attack' | 'recover' | 'stagger' | 'ko';
  stateTimer: number;
  koTimer: number;
  nextHeavy: boolean;
  telegraphDuration: number;
  telegraphTargetX: number;
  telegraphTargetY: number;
  hitFlash: number;
  phase2Triggered: boolean;
  attackCooldown: number;
  moving: boolean;
}

export interface BattleResult {
  chapterId: number;
  won: boolean;
  durationSec: number;
  niceBlocks: number;
  glormsCollected: number;
  miraclesUsed: number;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  rewards: { id: string; qty: number }[];
  heartPieceAwarded?: string;
  heartVirtueAwarded?: HeartVirtueId;
}

export interface BattleHudSnapshot {
  hp: number;
  ghostHp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  activeId: PartyMemberDef['id'];
  activeName: string;
  activeEvolved: boolean;
  stamina: Record<PartyMemberDef['id'], number>;
  skillCooldowns: Record<string, number>;
  defending: boolean;
  shieldTimer: number;
  hasGoldGlim: boolean;
  tactic: TacticMode;
  targetUid: string | null;
  targetEnemy: {
    name: string;
    genus: Genus;
    hp: number;
    ghostHp: number;
    maxHp: number;
    sign: Sign;
    doubleSign?: boolean;
    isBoss?: boolean;
    casting?: string | null;
    castProgress?: number;
  } | null;
  tameableName: string | null;
  spellCircle: { x: number; y: number; color: string; name: string } | null;
  comboCount: number;
  comboRank: string | null;
  dashCooldown: number;
  waveLabel: string | null;
  enemiesAlive: number;
  elapsedSec: number;
  niceBanner: string | null;
  pipTip: string | null;
  miracleCutIn: { name: string; color: string; speaker: string; portrait: string } | null;
  bossPhaseText: string | null;
  paused: boolean;
}

export interface RealmCodexEntry {
  id: string;
  title: string;
  era: string;
  summary: string;
  keyFigures: string;
}

export interface SwiftErrandDef {
  id: string;
  title: string;
  description: string;
  stamps: number;
  target: number;
  kind: 'glims' | 'guards' | 'virtues' | 'riddles' | 'tamed' | 'chapters';
  rewardText: string;
}

export interface VirtueDef {
  id: HeartVirtueId;
  name: string;
  opposite: string;
  color: string;
  sourceName: string;
  sourcePlace: string;
  brokenName: string;
  brokenNote: string;
  healedNote: string;
  chapterId?: number;
}

export interface SpellEntry {
  id: string;
  name: string;
  category: 'Everyday' | 'Combat' | 'Legendary';
  sign: Sign;
  mpLabel: string;
  nazcaan: string;
  description: string;
  runePath: string;
  unlockByRiddleId?: string;
}

export interface AlchemyRecipe {
  id: string;
  outputId: string;
  outputQty: number;
  ingredients: { id: string; qty: number }[];
  note: string;
}

export interface TaleOfWonder {
  id: string;
  number: string;
  title: string;
  excerpt: string;
  moral: string;
}

export interface HoraceRiddle {
  id: string;
  title: string;
  location: string;
  question: string;
  clueTaleId: string;
  options: string[];
  answerIndex: number;
  rewardLabel: string;
  unlockSpellId?: string;
  rewardItems?: { id: string; qty: number }[];
}

export interface RegionDef {
  id: RegionId;
  name: string;
  subtitle: string;
  atlasX: number; // % on Great World Atlas
  atlasY: number; // %
  color: string;
  musicMood: MusicMood;
  chapterIds: number[];
  description: string;
}

export interface FutureRealmDef {
  id: string;
  name: string;
  subtitle: string;
  atlasX: number;
  atlasY: number;
  teaser: string;
}

export interface EquipmentItemDef {
  id: string;
  name: string;
  slot: EquipSlot;
  price: number;
  atk: number;
  def: number;
  mag: number;
  maxHp: number;
  maxMp: number;
  description: string;
  color: string;
}

export interface ShopListingDef {
  id: string;
  kind: 'item' | 'equipment';
  targetId: string;
  price: number;
  category: 'Provisions' | 'Treats' | 'Alchemy' | 'Relics';
}

export interface ForageSpotDef {
  id: string;
  regionId: RegionId;
  label: string;
  mapX: number;
  mapY: number;
  rewards: { id: string; qty: number }[];
  guilders: number;
}

export interface SolosseumTrialDef {
  id: string;
  rank: 'Bronze' | 'Silver' | 'Gold';
  title: string;
  description: string;
  recommendedLv: number;
  arenaImage: string;
  arenaBounds: ArenaBounds;
  ambientKind: ChapterDef['ambientKind'];
  guildReward: number;
  xpReward: number;
  rewards: { id: string; qty: number }[];
  waves: EnemyDef[][];
}
