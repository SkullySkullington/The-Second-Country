import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Backpack,
  LogOut,
  Flame,
  RotateCcw,
  Heart,
  Wind,
  Wand2,
  HelpCircle,
} from 'lucide-react';
import { RuneCastModal } from './RuneCastModal';
import { RuneId, RuneMatchResult } from '../game/runeLogic';
import { getAllyEffectPower, getWishHeroById, WishHeroDef } from '../game/gacha';
import {
  ASSETS,
  getItemById,
  getMaxHpForLevel,
  getMaxMpForLevel,
  getMemberById,
  getMemberDisplayName,
  getMemberEffectiveSign,
  getMemberPortrait,
  getMemberSkillsWithUnlocks,
  getXpToNextLevel,
  PARTY_MEMBERS,
  SIGN_META,
} from '../game/data';
import {
  canSerenadeTarget,
  clampToEllipse,
  computeComboMultiplier,
  computeEnemySteering,
  computeEquipmentBonus,
  computeIncomingDamage,
  computePlayerDamage,
  getEnemyBehaviorPolicy,
  getMeritPerks,
  stepGhostBar,
} from '../game/combatLogic';
import { EQUIPMENT_ITEMS } from '../game/regions';
import { SWIFT_SOLUTIONS_ERRANDS } from '../game/lore';
import { sound } from '../game/audio';
import {
  BattleHudSnapshot,
  BattleResult,
  ChapterDef,
  EnemyDef,
  EnemyState,
  FloatingText,
  GlormOrb,
  ImpactRing,
  PartyMemberDef,
  Projectile,
  SaveData,
  Skill,
  SolosseumTrialDef,
  TacticMode,
} from '../game/types';
import { CharacterSprite } from './Sprites';
import { CornerFiligree, DoubleSignIcon, SignIcon } from './Icons';

interface BattleArenaProps {
  chapter: ChapterDef;
  trial?: SolosseumTrialDef | null;
  save: SaveData;
  muted: boolean;
  onToggleMute: () => void;
  onConsumeItem: (itemId: string) => void;
  onTameMonster?: (speciesName: string) => void;
  onFinish: (result: BattleResult) => void;
  onOpenTutorial?: () => void;
  onRetreat: () => void;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'leaf' | 'mote' | 'ring';
}

const PARTICLE_POOL_SIZE = 180;

interface SimState {
  playerX: number;
  playerY: number;
  playerFacing: number;
  playerMoving: boolean;
  playerAttackSwing: number;
  playerHitFlash: number;
  attackCooldown: number;
  allyX: number;
  allyY: number;
  allyFacing: number;
  allyTimer: number;
  higgledyTimer: number;
  spellCircle: { x: number; y: number; color: string; name: string; timer: number; maxTimer: number } | null;
  hp: number;
  ghostHp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  activeId: PartyMemberDef['id'];
  stamina: Record<PartyMemberDef['id'], number>;
  skillCooldowns: Record<string, number>;
  defending: boolean;
  defendPressedAt: number;
  shieldTimer: number;
  hasGoldGlim: boolean;
  tactic: TacticMode;
  enemies: EnemyState[];
  targetUid: string | null;
  glorms: GlormOrb[];
  projectiles: Projectile[];
  floats: FloatingText[];
  rings: ImpactRing[];
  elapsedSec: number;
  niceBlocks: number;
  glormsCollected: number;
  miraclesUsed: number;
  goldSpawnCooldown: number;
  nextId: number;
  niceBanner: string | null;
  niceBannerTimer: number;
  miracleCutIn: { name: string; color: string; speaker: string; portrait: string } | null;
  miracleTimer: number;
  bossPhaseText: string | null;
  bossPhaseTimer: number;
  hitstopTimer: number;
  shakeTimer: number;
  trauma: number;
  clickTarget: { x: number; y: number } | null;
  ended: boolean;
  victoryDelay: number;
  pendingResult: boolean | null;
  paused: boolean;
  comboCount: number;
  comboTimer: number;
  dashCooldown: number;
  dashInvulnTimer: number;
  wishAllyCooldown: number;
  dashGhosts: { id: number; x: number; y: number; facing: number; spriteId: PartyMemberDef['spriteId']; size: number; ttl: number }[];
  battleBannerText: string | null;
  battleBannerTimer: number;
  waveIndex: number;
  waveTransitionTimer: number;
}

function buildEnemyStates(defs: EnemyDef[], waveIdx: number, bounds: ChapterDef['arenaBounds']): EnemyState[] {
  return defs.map((e, i) => ({
    uid: `${e.id}_w${waveIdx}_${i}`,
    def: e,
    policy: getEnemyBehaviorPolicy(e.spriteId, e.isBoss),
    orbitDir: i % 2 === 0 ? 1 : -1,
    x: e.startX,
    y: e.startY,
    vx: 0,
    vy: 0,
    hp: e.maxHp,
    ghostHp: e.maxHp,
    facing: -1,
    state: 'chase',
    stateTimer: 0.8 + i * 0.45,
    koTimer: 0,
    nextHeavy: false,
    telegraphDuration: 1.35,
    telegraphTargetX: bounds.cx - 0.14,
    telegraphTargetY: bounds.cy + 0.04,
    hitFlash: 0,
    phase2Triggered: false,
    attackCooldown: 2.1 + i * 0.85,
    moving: false,
  }));
}

export function BattleArena({
  chapter,
  trial = null,
  save,
  muted,
  onToggleMute,
  onConsumeItem,
  onTameMonster,
  onFinish,
  onOpenTutorial,
  onRetreat,
}: BattleArenaProps) {
  const meritPerks = getMeritPerks(save.meritStampsClaimed, SWIFT_SOLUTIONS_ERRANDS);
  const meritPerksRef = useRef(meritPerks);
  meritPerksRef.current = meritPerks;
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slashArcsRef = useRef<
    Array<{ x: number; y: number; angle: number; color: string; radius: number; age: number; duration: number }>
  >([]);
  const keysRef = useRef<Set<string>>(new Set());
  const inventoryRef = useRef(save.inventory);
  inventoryRef.current = save.inventory;

  // Fixed zero-GC particle ring buffer
  const particlePoolRef = useRef<PooledParticle[]>(
    Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 1,
      color: '#fff6c7',
      kind: 'spark',
    }))
  );
  const poolCursorRef = useRef(0);
  const ambientSpawnAccRef = useRef(0);

  const [openMenu, setOpenMenu] = useState<'none' | 'skills' | 'items'>('none');
  const [runeOpen, setRuneOpen] = useState(false);
  const [coachDismissed, setCoachDismissed] = useState(false);
  const [renderTick, setRenderTick] = useState(0);

  const equipBonus = computeEquipmentBonus(save.equipped, EQUIPMENT_ITEMS);
  const initialMaxHp = getMaxHpForLevel(save.level) + equipBonus.maxHp;
  const initialMaxMp = getMaxMpForLevel(save.level) + equipBonus.maxMp;
  const initialWaveDefs = trial ? trial.waves[0] : chapter.enemies;
  const initialEnemies = buildEnemyStates(initialWaveDefs, 0, chapter.arenaBounds);

  const simRef = useRef<SimState>({
    playerX: chapter.arenaBounds.cx - 0.14,
    playerY: chapter.arenaBounds.cy + 0.04,
    playerFacing: 1,
    playerMoving: false,
    playerAttackSwing: 0,
    playerHitFlash: 0,
    attackCooldown: 0,
    allyX: chapter.arenaBounds.cx - 0.22,
    allyY: chapter.arenaBounds.cy - 0.05,
    allyFacing: 1,
    allyTimer: 1.6,
    higgledyTimer: 5.0,
    spellCircle: null,
    hp: initialMaxHp,
    ghostHp: initialMaxHp,
    maxHp: initialMaxHp,
    mp: initialMaxMp,
    maxMp: initialMaxMp,
    activeId: 'bramble',
    stamina: { linden: 100, bramble: 100, pebblefin: 100, galewisp: 100 },
    skillCooldowns: {},
    defending: false,
    defendPressedAt: -10,
    shieldTimer: 0,
    hasGoldGlim: false,
    tactic: 'balanced',
    enemies: initialEnemies,
    targetUid: initialEnemies[0]?.uid ?? null,
    glorms: [],
    projectiles: [],
    floats: [],
    rings: [],
    elapsedSec: 0,
    niceBlocks: 0,
    glormsCollected: 0,
    miraclesUsed: 0,
    goldSpawnCooldown: 12,
    nextId: 1,
    niceBanner: null,
    niceBannerTimer: 0,
    miracleCutIn: null,
    miracleTimer: 0,
    bossPhaseText: null,
    bossPhaseTimer: 0,
    hitstopTimer: 0,
    shakeTimer: 0,
    trauma: 0,
    clickTarget: null,
    ended: false,
    victoryDelay: 0,
    pendingResult: null,
    paused: false,
    comboCount: 0,
    comboTimer: 0,
    dashCooldown: 0,
    dashInvulnTimer: 0,
    wishAllyCooldown: 0,
    dashGhosts: [],
    battleBannerText: trial ? `${trial.rank} Trial · Wave 1/${trial.waves.length}` : chapter.title,
    battleBannerTimer: 2.2,
    waveIndex: 0,
    waveTransitionTimer: 0,
  });

  const equippedAlly: WishHeroDef | undefined = getWishHeroById(save.equippedAllyId);
  const equippedAllyAwakening = equippedAlly ? save.wishRoster[equippedAlly.id] ?? 0 : 0;
  const allyPortraitSrc = equippedAlly
    ? equippedAlly.portraitKind === 'bramble'
      ? ASSETS.portraitBramble
      : equippedAlly.portraitKind === 'pebblefin'
      ? ASSETS.portraitPebblefin
      : equippedAlly.portraitKind === 'galewisp'
      ? ASSETS.portraitGalewisp
      : equippedAlly.portraitKind === 'pip'
      ? ASSETS.portraitPip
      : equippedAlly.portraitKind === 'elder'
      ? ASSETS.portraitElder
      : equippedAlly.portraitKind === 'vesper'
      ? ASSETS.portraitVesper
      : ASSETS.portraitLinden
    : ASSETS.portraitPip;

  const emitParticles = useCallback(
    (
      x: number,
      y: number,
      count: number,
      color: string,
      speed = 0.16,
      kind: PooledParticle['kind'] = 'spark',
      sizeBase = 4
    ) => {
      const pool = particlePoolRef.current;
      for (let i = 0; i < count; i++) {
        const idx = poolCursorRef.current % PARTICLE_POOL_SIZE;
        poolCursorRef.current += 1;
        const p = pool[idx];
        const ang = Math.random() * Math.PI * 2;
        const mag = speed * (0.45 + Math.random() * 0.85);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * mag;
        p.vy = kind === 'mote' ? -Math.abs(Math.sin(ang)) * mag - 0.03 : Math.sin(ang) * mag - 0.03;
        p.size = sizeBase * (0.7 + Math.random() * 0.7);
        p.life = 0;
        p.maxLife = kind === 'leaf' ? 3.8 + Math.random() * 2.2 : kind === 'mote' ? 2.6 + Math.random() * 1.6 : 0.45 + Math.random() * 0.38;
        p.color = color;
        p.kind = kind;
      }
    },
    []
  );

  const pushFloat = useCallback((x: number, y: number, text: string, color: string, scale = 1) => {
    const s = simRef.current;
    s.floats.push({ id: s.nextId++, x, y, text, color, scale, ttl: 0.95 });
  }, []);

  const pushRing = useCallback((x: number, y: number, color: string, maxRadius: number, duration = 0.45) => {
    const s = simRef.current;
    s.rings.push({ id: s.nextId++, x, y, color, maxRadius, age: 0, duration });
  }, []);

  const pushSlashArc = useCallback(
    (x: number, y: number, angle: number, color: string, radius = 0.085, duration = 0.28) => {
      slashArcsRef.current.push({ x, y, angle, color, radius, age: 0, duration });
    },
    []
  );

  const spawnGlorms = useCallback(
    (x: number, y: number, count: number, allowGold = false) => {
      const s = simRef.current;
      const { cx, cy, rx, ry } = chapter.arenaBounds;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.08 + Math.random() * 0.09;
        const kind: GlormOrb['kind'] = allowGold && i === 0 ? 'gold' : Math.random() < 0.56 ? 'hp' : 'mp';
        const clamped = clampToEllipse(x, y, cx, cy, rx * 0.92, ry * 0.92);
        s.glorms.push({
          id: s.nextId++,
          kind,
          x: clamped.x,
          y: clamped.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          ttl: kind === 'gold' ? 14 : 11,
          bobPhase: Math.random() * Math.PI * 2,
        });
      }
    },
    [chapter.arenaBounds]
  );

  const getPlayerStats = useCallback(
    (id: PartyMemberDef['id']) => {
      const def = getMemberById(id);
      const boost = save.boosts[id] ?? { atk: 0, def: 0, mag: 0, bond: 1 };
      const gear = computeEquipmentBonus(save.equipped, EQUIPMENT_ITEMS);
      const lvBonus = (save.level - 1) * 3.5;
      return {
        atk: def.baseAtk + boost.atk + gear.atk + lvBonus,
        def: def.baseDef + boost.def + gear.def + lvBonus * 0.7,
        mag: def.baseMag + boost.mag + gear.mag + lvBonus * 1.1,
      };
    },
    [save.boosts, save.equipped, save.level]
  );

  const finalizeBattle = useCallback(
    (won: boolean) => {
      const s = simRef.current;
      if (s.ended) return;
      s.ended = true;
      document.body.dataset.state = 'gameover';
      const xpEarned = won ? chapter.xpReward : Math.round(chapter.xpReward * 0.2);
      const needed = getXpToNextLevel(save.level);
      const leveledUp = won && save.xp + xpEarned >= needed;
      const newLevel = leveledUp ? save.level + 1 : save.level;
      if (won) sound.playVictory();
      else sound.playHurt();

      onFinish({
        chapterId: chapter.id,
        won,
        durationSec: Math.max(1, Math.round(s.elapsedSec)),
        niceBlocks: s.niceBlocks,
        glormsCollected: s.glormsCollected,
        miraclesUsed: s.miraclesUsed,
        xpEarned,
        leveledUp,
        newLevel,
        rewards: won ? chapter.treatReward : [],
        heartPieceAwarded:
          won && !save.heartPieces.includes(chapter.heartPiece) ? chapter.heartPiece : undefined,
        heartVirtueAwarded: won ? chapter.heartVirtueId : undefined,
      });
    },
    [chapter, onFinish, save.heartPieces, save.level, save.xp]
  );

  const damageEnemy = useCallback(
    (enemy: EnemyState, rawPower: number, sign: PartyMemberDef['sign'], isMagic = false, isHeavy = false) => {
      if (enemy.hp <= 0 || enemy.state === 'ko') return;
      const s = simRef.current;
      const stats = getPlayerStats(s.activeId);
      const atkStat = isMagic ? stats.mag : stats.atk;
      const activeMem = getMemberById(s.activeId);
      const effSign = getMemberEffectiveSign(activeMem, save.evolvedMembers);
      const evolved = save.evolvedMembers.includes(activeMem.id);
      const { damage: rawDamage, tag } = computePlayerDamage({
        rawPower,
        atkStat,
        enemyDef: enemy.def.def,
        attackerSign: sign,
        defenderSign: enemy.def.sign,
        attackerDouble: sign === effSign.sign ? effSign.doubleSign : false,
        defenderDouble: enemy.def.doubleSign,
        evolved,
        tactic: s.tactic,
      });

      s.comboCount += 1;
      s.comboTimer = 3.2;
      const comboInfo = computeComboMultiplier(s.comboCount);
      const damage = Math.max(4, Math.round(rawDamage * comboInfo.mult));

      enemy.hp = Math.max(0, enemy.hp - damage);
      enemy.hitFlash = 0.14;

      const strong = tag === 'STRONG' || tag === 'DOUBLE';
      sound.playHit(strong, s.comboCount);
      pushSlashArc(
        enemy.x,
        enemy.y - 0.045,
        Math.atan2(enemy.y - s.playerY, enemy.x - s.playerX) + (Math.random() - 0.5) * 0.65,
        strong ? '#ffda66' : isMagic ? '#9ce0ff' : '#fff0cb',
        strong || isHeavy ? 0.125 : 0.09,
        strong ? 0.34 : 0.24
      );
      emitParticles(
        enemy.x,
        enemy.y - 0.04,
        strong || isHeavy ? 18 : 7,
        strong ? '#ffdf6b' : isMagic ? '#85d4ff' : '#ffe8c2',
        strong || isHeavy ? 0.24 : 0.14,
        'spark',
        strong || isHeavy ? 5.2 : 3.6
      );

      if (strong || isHeavy) {
        s.hitstopTimer = Math.max(s.hitstopTimer, strong ? 0.05 : 0.04);
        s.trauma = Math.min(1, s.trauma + (strong ? 0.42 : 0.3));
        s.shakeTimer = Math.max(s.shakeTimer, 0.18);
      }

      pushFloat(
        enemy.x + (Math.random() - 0.5) * 0.03,
        enemy.y - 0.09,
        strong ? `${damage}!` : `${damage}`,
        strong ? '#ffcf48' : tag === 'RESIST' ? '#c8c0b4' : '#fff8e8',
        strong ? 1.28 : comboInfo.mult > 1 ? 1.1 : 1
      );
      if (tag === 'DOUBLE') {
        pushFloat(enemy.x, enemy.y - 0.14, 'Double Sign!', '#ffe16b', 0.88);
      } else if (tag === 'STRONG') {
        pushFloat(enemy.x, enemy.y - 0.14, 'Weakness!', '#ff9d3b', 0.84);
      }

      // Boss phase 2 transition at 50% HP
      if (
        enemy.def.isBoss &&
        !enemy.phase2Triggered &&
        enemy.hp > 0 &&
        enemy.hp <= enemy.def.maxHp * 0.5
      ) {
        enemy.phase2Triggered = true;
        enemy.def = { ...enemy.def, sign: 'star', attackInterval: 1.95 };
        enemy.state = 'stagger';
        enemy.stateTimer = 1.2;
        s.bossPhaseText = 'The Bell Tolls! Sir Vesper shifts to the Star Sign';
        s.bossPhaseTimer = 3.2;
        s.hitstopTimer = 0.075;
        s.trauma = 0.85;
        s.shakeTimer = 0.45;
        sound.playBellBoss();
        pushRing(enemy.x, enemy.y, '#e6b24c', 0.36, 0.92);
        emitParticles(enemy.x, enemy.y - 0.04, 28, '#ffd978', 0.28, 'spark', 6);
        spawnGlorms(enemy.x, enemy.y, 4, true);
      }

      // Occasional glorm drop on hit
      if (Math.random() < 0.22) {
        spawnGlorms(enemy.x, enemy.y, 1, false);
      }

      if (enemy.hp <= 0) {
        enemy.state = 'ko';
        enemy.koTimer = 0.48;
        s.hitstopTimer = 0.065;
        s.trauma = 0.68;
        s.shakeTimer = 0.28;
        sound.playKo();
        pushRing(enemy.x, enemy.y, '#f5d06d', 0.26, 0.7);
        emitParticles(enemy.x, enemy.y - 0.04, 26, '#ffe694', 0.24, 'mote', 5.2);
        spawnGlorms(enemy.x, enemy.y, 3, false);
        const nextAlive = s.enemies.find((e) => e.hp > 0 && e.state !== 'ko');
        s.targetUid = nextAlive ? nextAlive.uid : null;
      }
    },
    [emitParticles, getPlayerStats, pushFloat, pushRing, pushSlashArc, save.evolvedMembers, spawnGlorms]
  );

  const getTargetEnemy = useCallback((): EnemyState | undefined => {
    const s = simRef.current;
    const locked = s.enemies.find((e) => e.uid === s.targetUid && e.hp > 0 && e.state !== 'ko');
    if (locked) return locked;
    const first = s.enemies.find((e) => e.hp > 0 && e.state !== 'ko');
    if (first) s.targetUid = first.uid;
    return first;
  }, []);

  const performAttack = useCallback(() => {
    const s = simRef.current;
    if (s.ended || s.paused || s.attackCooldown > 0 || s.pendingResult !== null) return;
    const target = getTargetEnemy();
    if (!target) return;
    const member = getMemberById(s.activeId);
    s.defending = false;
    s.attackCooldown = member.attackCooldown;
    s.playerAttackSwing = 0.22;
    s.playerFacing = target.x >= s.playerX ? 1 : -1;

    sound.playAttack();

    const dist = Math.hypot(target.x - s.playerX, target.y - s.playerY);
    if (member.id === 'bramble') {
      if (dist > member.attackRange) {
        const ang = Math.atan2(target.y - s.playerY, target.x - s.playerX);
        const step = Math.min(dist - 0.06, 0.095);
        const clamped = clampToEllipse(
          s.playerX + Math.cos(ang) * step,
          s.playerY + Math.sin(ang) * step,
          chapter.arenaBounds.cx,
          chapter.arenaBounds.cy,
          chapter.arenaBounds.rx,
          chapter.arenaBounds.ry
        );
        s.playerX = clamped.x;
        s.playerY = clamped.y;
      }
      pushRing(target.x, target.y, '#e88b43', 0.09, 0.28);
      pushSlashArc(
        target.x,
        target.y - 0.045,
        Math.atan2(target.y - s.playerY, target.x - s.playerX),
        '#ffd27d',
        0.115,
        0.28
      );
      damageEnemy(target, 16, member.sign, false, false);
    } else {
      const color =
        member.sign === 'moon' ? '#58b0da' : member.sign === 'star' ? '#a07ae0' : '#f2c357';
      s.projectiles.push({
        id: s.nextId++,
        fromPlayer: true,
        x: s.playerX,
        y: s.playerY - 0.03,
        tx: target.x,
        ty: target.y,
        targetId: target.uid,
        speed: 0.72,
        damage: member.id === 'linden' ? 14 : 15,
        sign: member.sign,
        color,
        radius: 0.025,
        kind: 'orb',
        age: 0,
        maxAge: 1.5,
      });
    }
  }, [chapter.arenaBounds, damageEnemy, getTargetEnemy, pushRing, pushSlashArc]);

  const castSkill = useCallback(
    (skill: Skill) => {
      const s = simRef.current;
      if (s.ended || s.paused || s.pendingResult !== null) return;
      if ((s.skillCooldowns[skill.id] ?? 0) > 0) return;
      if (s.mp < skill.mpCost) {
        pushFloat(s.playerX, s.playerY - 0.1, 'Low MP', '#72b7e6', 0.9);
        return;
      }
      s.mp -= skill.mpCost;
      s.skillCooldowns[skill.id] = skill.cooldown;
      s.defending = false;
      s.playerAttackSwing = 0.28;
      s.spellCircle = {
        x: s.playerX,
        y: s.playerY,
        color: skill.color,
        name: skill.name,
        timer: 0.95,
        maxTimer: 0.95,
      };
      setOpenMenu('none');

      if (skill.kind === 'heal') {
        const healAmt = Math.round(skill.power + getPlayerStats(s.activeId).mag * 0.7);
        s.hp = Math.min(s.maxHp, s.hp + healAmt);
        sound.playHeal();
        pushRing(s.playerX, s.playerY, skill.color, 0.18, 0.6);
        emitParticles(s.playerX, s.playerY - 0.04, 18, '#7cf0a0', 0.12, 'mote', 4.6);
        pushFloat(s.playerX, s.playerY - 0.11, `+${healAmt} HP`, '#6de38f', 1.18);
        return;
      }

      if (skill.kind === 'shield') {
        s.shieldTimer = 4.6;
        sound.playNiceBlock();
        pushRing(s.playerX, s.playerY, skill.color, 0.15, 0.52);
        emitParticles(s.playerX, s.playerY - 0.04, 14, '#ffe58c', 0.14, 'mote', 4.2);
        pushFloat(s.playerX, s.playerY - 0.11, 'Guard Up!', '#ffe082', 1.0);
        return;
      }

      const target = getTargetEnemy();
      if (!target) return;
      s.playerFacing = target.x >= s.playerX ? 1 : -1;
      sound.playSpell(skill.sign);

      if (skill.kind === 'aoe') {
        const rad = skill.radius ?? 0.2;
        const centerX = skill.id === 'whirl_leaf' ? s.playerX : target.x;
        const centerY = skill.id === 'whirl_leaf' ? s.playerY : target.y;
        pushRing(centerX, centerY, skill.color, rad, 0.55);
        emitParticles(centerX, centerY - 0.03, 24, skill.color, 0.24, 'spark', 5.2);
        s.enemies.forEach((e) => {
          if (e.hp > 0 && e.state !== 'ko' && Math.hypot(e.x - centerX, e.y - centerY) <= rad + e.def.radius) {
            damageEnemy(e, skill.power, skill.sign, true, true);
          }
        });
        return;
      }

      if (skill.kind === 'strike') {
        const ang = Math.atan2(target.y - s.playerY, target.x - s.playerX);
        const clamped = clampToEllipse(
          target.x - Math.cos(ang) * 0.08,
          target.y - Math.sin(ang) * 0.06,
          chapter.arenaBounds.cx,
          chapter.arenaBounds.cy,
          chapter.arenaBounds.rx,
          chapter.arenaBounds.ry
        );
        s.playerX = clamped.x;
        s.playerY = clamped.y;
        pushRing(target.x, target.y, skill.color, 0.14, 0.44);
        damageEnemy(target, skill.power, skill.sign, false, true);
        return;
      }

      s.projectiles.push({
        id: s.nextId++,
        fromPlayer: true,
        x: s.playerX,
        y: s.playerY - 0.03,
        tx: target.x,
        ty: target.y,
        targetId: target.uid,
        speed: 0.7,
        damage: skill.power,
        sign: skill.sign,
        color: skill.color,
        radius: 0.036,
        kind: 'orb',
        age: 0,
        maxAge: 1.8,
      });
    },
    [chapter.arenaBounds, damageEnemy, emitParticles, getPlayerStats, getTargetEnemy, pushFloat, pushRing]
  );

  const triggerMiracle = useCallback(() => {
    const s = simRef.current;
    if (s.ended || s.paused || !s.hasGoldGlim || s.pendingResult !== null) return;
    s.hasGoldGlim = false;
    s.miraclesUsed += 1;
    const member = getMemberById(s.activeId);
    s.miracleCutIn = {
      name: member.miracleName,
      color: member.miracleColor,
      speaker: getMemberDisplayName(member, save.evolvedMembers),
      portrait: getMemberPortrait(member.id),
    };
    s.miracleTimer = 1.5;
    s.hitstopTimer = 0.075;
    s.trauma = 0.9;
    s.shakeTimer = 0.5;
    sound.playMiracle();

    if (member.id === 'linden' || member.id === 'pebblefin') {
      const healAmt = Math.round(s.maxHp * 0.36);
      s.hp = Math.min(s.maxHp, s.hp + healAmt);
      pushFloat(s.playerX, s.playerY - 0.12, `+${healAmt} HP`, '#7cf0a0', 1.25);
    }

    s.enemies.forEach((e) => {
      if (e.hp > 0 && e.state !== 'ko') {
        pushRing(e.x, e.y, member.miracleColor, 0.28, 0.88);
        emitParticles(e.x, e.y - 0.04, 28, member.miracleColor, 0.28, 'mote', 5.8);
        const effSign =
          member.sign === 'neutral'
            ? e.def.sign === 'moon'
              ? 'sun'
              : e.def.sign === 'star'
              ? 'moon'
              : 'star'
            : member.sign;
        damageEnemy(e, 78, effSign, true, true);
        if (e.hp > 0) {
          e.state = 'stagger';
          e.stateTimer = 0.95;
        }
      }
    });
  }, [damageEnemy, emitParticles, pushFloat, pushRing, save.evolvedMembers]);

  const triggerWishAlly = useCallback(() => {
    const s = simRef.current;
    if (!equippedAlly || s.ended || s.paused || s.pendingResult !== null || s.wishAllyCooldown > 0) {
      return;
    }
    const power = getAllyEffectPower(equippedAlly.abilityPower, equippedAllyAwakening);
    s.wishAllyCooldown = equippedAlly.abilityCooldown;
    s.miracleCutIn = {
      name: `${equippedAlly.abilityName}${equippedAllyAwakening > 0 ? ` +${equippedAllyAwakening}` : ''}`,
      color: equippedAlly.accentColor,
      speaker: `${equippedAlly.name} · Ally Assist`,
      portrait: allyPortraitSrc,
    };
    s.miracleTimer = 1.4;
    s.spellCircle = {
      x: s.playerX,
      y: s.playerY,
      color: equippedAlly.accentColor,
      name: equippedAlly.abilityName,
      timer: 1.15,
      maxTimer: 1.15,
    };
    s.hitstopTimer = 0.055;
    s.trauma = 0.65;
    sound.playMiracle();

    const alive = s.enemies.filter((e) => e.hp > 0 && e.state !== 'ko');
    if (equippedAlly.abilityKind === 'heal_party') {
      s.hp = Math.min(s.maxHp, s.hp + power);
      pushRing(s.playerX, s.playerY, '#75eb9d', 0.24, 0.72);
      emitParticles(s.playerX, s.playerY - 0.04, 22, '#8ef5b0', 0.2, 'mote', 5.0);
      pushFloat(s.playerX, s.playerY - 0.14, `+${power} HP`, '#6ee892', 1.25);
      if (equippedAlly.id === 'rania' || equippedAlly.id === 'cluu') {
        const mpGain = equippedAlly.id === 'rania' ? 24 : 20;
        s.mp = Math.min(s.maxMp, s.mp + mpGain);
        pushFloat(s.playerX, s.playerY - 0.19, `+${mpGain} MP`, '#78c9fa', 1.1);
      }
      sound.playHeal();
    } else if (equippedAlly.abilityKind === 'mp_surge') {
      const mpGain = equippedAlly.id === 'astrid' ? 48 : 34;
      s.mp = Math.min(s.maxMp, s.mp + mpGain);
      pushFloat(s.playerX, s.playerY - 0.15, `+${mpGain} MP`, '#9ed4ff', 1.2);
      alive.forEach((e) => {
        pushRing(e.x, e.y, equippedAlly.accentColor, 0.22, 0.68);
        emitParticles(e.x, e.y - 0.04, 18, equippedAlly.accentColor, 0.22, 'mote', 4.8);
        damageEnemy(e, Math.round(power * 0.68), equippedAlly.sign, true, false);
      });
    } else if (equippedAlly.abilityKind === 'shield_burst') {
      const dur = equippedAlly.id === 'evan' ? 6 : equippedAlly.id === 'roland' ? 4.5 : 3.5;
      s.shieldTimer = Math.max(s.shieldTimer, dur);
      pushRing(s.playerX, s.playerY, '#ffe28a', 0.22, 0.72);
      pushFloat(s.playerX, s.playerY - 0.15, `Shield ${dur}s!`, '#ffe38c', 1.18);
      alive.forEach((e) => {
        emitParticles(e.x, e.y - 0.04, 16, equippedAlly.accentColor, 0.2, 'spark', 4.5);
        damageEnemy(e, Math.round(power * 0.7), equippedAlly.sign, true, false);
      });
    } else if (equippedAlly.abilityKind === 'strike_barrage') {
      const target = getTargetEnemy() ?? alive[0];
      if (target) {
        const hits = equippedAlly.id === 'swaine' ? 3 : 2;
        for (let h = 0; h < hits; h++) {
          s.projectiles.push({
            id: s.nextId++,
            fromPlayer: true,
            x: s.playerX + (h - 1) * 0.03,
            y: s.playerY - 0.04 - h * 0.02,
            tx: target.x,
            ty: target.y,
            targetId: target.uid,
            speed: 0.92,
            damage: Math.round(power / hits),
            sign: equippedAlly.sign,
            color: equippedAlly.accentColor,
            radius: 0.022,
            kind: 'orb',
            age: 0,
            maxAge: 1.4,
          });
        }
        emitParticles(target.x, target.y - 0.04, 20, equippedAlly.accentColor, 0.22, 'spark', 4.8);
      }
    } else {
      // aoe_blast
      alive.forEach((e) => {
        pushRing(e.x, e.y, equippedAlly.accentColor, 0.25, 0.78);
        emitParticles(e.x, e.y - 0.04, 22, equippedAlly.accentColor, 0.24, 'mote', 5.2);
        damageEnemy(e, power, equippedAlly.sign, true, equippedAlly.rarity === 5);
      });
      if (equippedAlly.id === 'oliver') {
        s.hp = Math.min(s.maxHp, s.hp + 36);
        pushFloat(s.playerX, s.playerY - 0.14, '+36 HP', '#75eb9d', 1.12);
      }
    }
  }, [allyPortraitSrc, damageEnemy, emitParticles, equippedAlly, equippedAllyAwakening, getTargetEnemy, pushFloat, pushRing]);

  const useBattleItem = useCallback(
    (itemId: string) => {
      const s = simRef.current;
      if (s.ended || s.paused || s.pendingResult !== null) return;
      const item = getItemById(itemId);
      if (!item || (inventoryRef.current[itemId] ?? 0) <= 0) return;
      onConsumeItem(itemId);
      sound.playHeal();
      setOpenMenu('none');

      if (item.kind === 'hp' || item.kind === 'both') {
        s.hp = Math.min(s.maxHp, s.hp + item.value);
        pushFloat(s.playerX, s.playerY - 0.11, `+${item.value} HP`, '#6ee68f', 1.15);
      }
      if (item.kind === 'mp' || item.kind === 'both') {
        const mpGain = item.kind === 'both' ? 40 : item.value;
        s.mp = Math.min(s.maxMp, s.mp + mpGain);
        pushFloat(s.playerX, s.playerY - 0.15, `+${mpGain} MP`, '#6ec6f5', 1.05);
      }
      emitParticles(s.playerX, s.playerY - 0.04, 14, item.color, 0.14, 'mote', 4.5);
      pushRing(s.playerX, s.playerY, item.color, 0.14, 0.5);
    },
    [emitParticles, onConsumeItem, pushFloat, pushRing]
  );

  const switchUnit = useCallback(
    (id: PartyMemberDef['id']) => {
      const s = simRef.current;
      if (s.ended || s.paused || s.activeId === id || s.pendingResult !== null) return;
      s.activeId = id;
      s.defending = false;
      sound.playSwitch();
      const signColor = SIGN_META[getMemberById(id).sign].color;
      pushRing(s.playerX, s.playerY, signColor, 0.12, 0.35);
      emitParticles(s.playerX, s.playerY - 0.04, 10, signColor, 0.16, 'mote', 4);
      pushFloat(s.playerX, s.playerY - 0.1, getMemberById(id).name, '#ffe7a3', 0.92);
      setOpenMenu('none');
    },
    [emitParticles, pushFloat, pushRing]
  );

  const setDefendState = useCallback((active: boolean) => {
    const s = simRef.current;
    if (s.ended || s.paused || s.pendingResult !== null) return;
    if (active && !s.defending) {
      s.defendPressedAt = s.elapsedSec;
      sound.playDefend();
    }
    s.defending = active;
  }, []);

  const performDash = useCallback(() => {
    const s = simRef.current;
    if (s.ended || s.paused || s.pendingResult !== null || s.dashCooldown > 0) return;
    const keys = keysRef.current;
    let dx = 0;
    let dy = 0;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;
    if (dx === 0 && dy === 0) {
      dx = s.playerFacing;
    }
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;

    const activeMem = getMemberById(s.activeId);
    const evolved = save.evolvedMembers.includes(activeMem.id);
    const spriteSize = evolved ? 128 : 114;

    // Leave 3 shimmering watercolor afterimages along dash trail
    for (let step = 0; step < 3; step++) {
      const frac = step / 3;
      const gPos = clampToEllipse(
        s.playerX + dx * 0.135 * frac,
        s.playerY + dy * 0.115 * frac,
        chapter.arenaBounds.cx,
        chapter.arenaBounds.cy,
        chapter.arenaBounds.rx,
        chapter.arenaBounds.ry
      );
      s.dashGhosts.push({
        id: s.nextId++,
        x: gPos.x,
        y: gPos.y,
        facing: s.playerFacing,
        spriteId: activeMem.spriteId,
        size: spriteSize,
        ttl: 0.34,
      });
    }

    const dest = clampToEllipse(
      s.playerX + dx * 0.145,
      s.playerY + dy * 0.12,
      chapter.arenaBounds.cx,
      chapter.arenaBounds.cy,
      chapter.arenaBounds.rx,
      chapter.arenaBounds.ry
    );
    s.playerX = dest.x;
    s.playerY = dest.y;
    if (Math.abs(dx) > 0.05) s.playerFacing = dx > 0 ? 1 : -1;
    s.defending = false;
    s.dashCooldown = 1.6;
    s.dashInvulnTimer = 0.34;
    sound.playDash();
    emitParticles(s.playerX, s.playerY, 12, '#fff0c4', 0.16, 'mote', 4.4);
    pushRing(s.playerX, s.playerY, '#ffe7a3', 0.09, 0.28);
  }, [chapter.arenaBounds, emitParticles, pushRing, save.evolvedMembers]);

  const cycleTarget = useCallback(() => {
    const s = simRef.current;
    const alive = s.enemies.filter((e) => e.hp > 0 && e.state !== 'ko');
    if (alive.length <= 1) return;
    const idx = alive.findIndex((e) => e.uid === s.targetUid);
    s.targetUid = alive[(idx + 1) % alive.length].uid;
    sound.playClick();
  }, []);

  const performSerenade = useCallback(
    (specificUid?: string) => {
      const s = simRef.current;
      if (s.ended || s.paused || s.pendingResult !== null) return;
      const masterTamer = meritPerksRef.current.masterTamer;
      const candidate =
        (specificUid
          ? s.enemies.find(
              (e) =>
                e.uid === specificUid &&
                e.state !== 'ko' &&
                canSerenadeTarget(e.hp, e.def.maxHp, e.def.isBoss, masterTamer)
            )
          : s.enemies.find(
              (e) =>
                e.uid === s.targetUid &&
                e.state !== 'ko' &&
                canSerenadeTarget(e.hp, e.def.maxHp, e.def.isBoss, masterTamer)
            )) ??
        s.enemies.find(
          (e) =>
            e.state !== 'ko' && canSerenadeTarget(e.hp, e.def.maxHp, e.def.isBoss, masterTamer)
        );
      if (!candidate) return;

      candidate.hp = 0;
      candidate.state = 'ko';
      candidate.koTimer = 0.55;
      s.niceBanner = `Serenade! Befriended ${candidate.def.name}`;
      s.niceBannerTimer = 2.0;
      s.hp = Math.min(s.maxHp, s.hp + 18);
      s.hitstopTimer = 0.055;
      sound.playTame();
      pushRing(candidate.x, candidate.y, '#ff8aa8', 0.26, 0.72);
      emitParticles(candidate.x, candidate.y - 0.05, 24, '#ff9eb8', 0.2, 'mote', 5.4);
      pushFloat(candidate.x, candidate.y - 0.12, '♥ Tamed!', '#ff8fb0', 1.28);
      spawnGlorms(candidate.x, candidate.y, 3, false);
      onTameMonster?.(candidate.def.name);
      const nextAlive = s.enemies.find((e) => e.hp > 0 && e.state !== 'ko');
      s.targetUid = nextAlive ? nextAlive.uid : null;
    },
    [emitParticles, onTameMonster, pushFloat, pushRing, spawnGlorms]
  );

  const togglePause = useCallback(() => {
    const s = simRef.current;
    if (s.ended || s.pendingResult !== null) return;
    s.paused = !s.paused;
    document.body.dataset.state = s.paused ? 'paused' : 'playing';
    sound.playClick();
    setRenderTick((t) => t + 1);
  }, []);

  // Keyboard bindings + focus-loss hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) {
        e.preventDefault();
      }
      if (
        e.repeat &&
        ['enter', '1', '2', '3', '4', '5', '6', 'shift', 'g', 'f', 't', 'tab', 'escape', 'p'].includes(key)
      ) {
        return;
      }
      keysRef.current.add(key);

      if (key === '1' || key === 'j' || key === 'enter') performAttack();
      if (key === ' ') setDefendState(true);
      if (key === 'shift') performDash();
      if (key === '2') setOpenMenu((m) => (m === 'skills' ? 'none' : 'skills'));
      if (key === '3') setOpenMenu((m) => (m === 'items' ? 'none' : 'items'));
      if (key === '4' || key === '5' || key === '6') {
        const mem = getMemberById(simRef.current.activeId);
        const list = getMemberSkillsWithUnlocks(mem, save.unlockedSpells);
        const skillIdx = Number(key) - 4;
        if (list[skillIdx]) castSkill(list[skillIdx]);
      }
      if (key === 'g') triggerMiracle();
      if (key === 'h') triggerWishAlly();
      if (key === 't') performSerenade();
      if (key === 'tab') cycleTarget();
      if (key === 'q') {
        simRef.current.tactic = 'attack';
        sound.playClick();
      }
      if (key === 'e') {
        simRef.current.tactic = 'defend';
        sound.playClick();
      }
      if (key === 'r') {
        simRef.current.tactic = 'balanced';
        sound.playClick();
      }
      if (key === 'f') {
        const order: PartyMemberDef['id'][] = ['linden', 'bramble', 'pebblefin', 'galewisp'];
        const idx = order.indexOf(simRef.current.activeId);
        switchUnit(order[(idx + 1) % order.length]);
      }
      if (key === 'c') {
        if (!simRef.current.ended && simRef.current.pendingResult === null) {
          simRef.current.paused = true;
          sound.playPageTurn();
          setRuneOpen(true);
        }
      }
      if (key === 'escape' || key === 'p') {
        if (runeOpen) {
          setRuneOpen(false);
          simRef.current.paused = false;
        } else if (openMenu !== 'none') setOpenMenu('none');
        else togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current.delete(key);
      if (key === ' ') setDefendState(false);
    };

    const clearInputs = () => {
      keysRef.current.clear();
      simRef.current.defending = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
    };
  }, [castSkill, cycleTarget, openMenu, performAttack, performDash, performSerenade, runeOpen, save.unlockedSpells, setDefendState, switchUnit, togglePause, triggerMiracle, triggerWishAlly]);

  // ResizeObserver for crisp Canvas2D VFX layer
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = arenaRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Main real-time 60 FPS simulation & Canvas2D VFX loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let uiAcc = 0;

    // Seed initial gentle ambient motes matching regional mood
    const ambientColor =
      chapter.ambientKind === 'leaves'
        ? '#e59d43'
        : chapter.ambientKind === 'lanterns'
        ? '#ffd370'
        : chapter.ambientKind === 'sand'
        ? '#f5cb75'
        : chapter.ambientKind === 'spray'
        ? '#c7f2ff'
        : chapter.ambientKind === 'gears'
        ? '#f0b865'
        : '#fff8c9';
    const ambientParticleKind: PooledParticle['kind'] =
      chapter.ambientKind === 'leaves' || chapter.ambientKind === 'sand' ? 'leaf' : 'mote';
    for (let i = 0; i < 18; i++) {
      emitParticles(
        0.08 + Math.random() * 0.84,
        0.15 + Math.random() * 0.72,
        1,
        ambientColor,
        chapter.ambientKind === 'sand' ? 0.06 : 0.025,
        ambientParticleKind,
        chapter.ambientKind === 'leaves' ? 6.5 : chapter.ambientKind === 'sand' ? 4.2 : 3.5
      );
    }

    const applyDamageToPlayer = (rawDmg: number, isHeavy: boolean, sourceEnemy: EnemyState) => {
      const s = simRef.current;
      if (s.pendingResult !== null) return;
      if (s.dashInvulnTimer > 0) {
        pushFloat(s.playerX, s.playerY - 0.11, 'Evaded!', '#b8f0ff', 1.0);
        emitParticles(s.playerX, s.playerY - 0.04, 10, '#c8f2ff', 0.16, 'spark', 4);
        return;
      }
      const stats = getPlayerStats(s.activeId);
      const timingWindow = s.defending && s.elapsedSec - s.defendPressedAt <= 0.95;
      const { damage, niceGuard } = computeIncomingDamage({
        rawDmg,
        playerDef: stats.def,
        defending: s.defending,
        timingWindow,
        isHeavy,
        tactic: s.tactic,
        shieldActive: s.shieldTimer > 0,
      });

      s.hp = Math.max(0, s.hp - damage);

      if (s.defending) {
        if (niceGuard) {
          s.niceBlocks += 1;
          s.niceBanner = 'NICE! Guarded';
          s.niceBannerTimer = 1.15;
          s.hitstopTimer = 0.055;
          s.trauma = Math.min(1, s.trauma + 0.35);
          sound.playNiceBlock();
          spawnGlorms(sourceEnemy.x, sourceEnemy.y, 2, false);
          emitParticles(s.playerX, s.playerY - 0.04, 18, '#ffe67a', 0.22, 'spark', 5);
          pushFloat(s.playerX, s.playerY - 0.12, `NICE! -${damage}`, '#ffe275', 1.2);
        } else {
          emitParticles(s.playerX, s.playerY - 0.04, 8, '#f5dea4', 0.14, 'spark', 3.5);
          pushFloat(s.playerX, s.playerY - 0.1, `Guard -${damage}`, '#f0dca0', 0.96);
        }
        pushRing(s.playerX, s.playerY, '#f7d56a', 0.12, 0.38);
      } else {
        s.playerHitFlash = 0.18;
        s.trauma = Math.min(1, s.trauma + (isHeavy ? 0.6 : 0.32));
        s.shakeTimer = isHeavy ? 0.28 : 0.14;
        if (isHeavy) s.hitstopTimer = 0.045;
        sound.playHurt();
        emitParticles(s.playerX, s.playerY - 0.04, isHeavy ? 16 : 8, '#ff7866', 0.18, 'spark', 4.4);
        pushFloat(s.playerX, s.playerY - 0.1, `-${damage}`, '#ff7866', isHeavy ? 1.18 : 1);
      }

      if (s.hp <= 0) {
        s.pendingResult = false;
        s.victoryDelay = 0.58;
      }
    };

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      lastTime = now;
      const s = simRef.current;

      // Render-time timers keep ticking smoothly during hitstop
      s.shakeTimer = Math.max(0, s.shakeTimer - dt);
      s.trauma = Math.max(0, s.trauma - dt * 2.1);
      s.playerHitFlash = Math.max(0, s.playerHitFlash - dt);

      if (!s.paused && !s.ended) {
        // Sim-level hitstop freeze for weighty AAA impact
        const inHitstop = s.hitstopTimer > 0;
        if (inHitstop) {
          s.hitstopTimer = Math.max(0, s.hitstopTimer - dt);
        }

        const simDt = inHitstop ? 0 : dt;

        // Pending victory / defeat beat before modal freeze
        if (s.pendingResult !== null) {
          s.victoryDelay -= dt;
          if (s.victoryDelay <= 0) {
            finalizeBattle(s.pendingResult);
          }
        }

        // Ambient world particle emission
        ambientSpawnAccRef.current += dt;
        const spawnCadence =
          chapter.ambientKind === 'leaves' ? 0.34 : chapter.ambientKind === 'sand' ? 0.18 : 0.24;
        if (ambientSpawnAccRef.current >= spawnCadence) {
          ambientSpawnAccRef.current = 0;
          emitParticles(
            chapter.ambientKind === 'sand' ? -0.02 : Math.random(),
            chapter.ambientKind === 'leaves'
              ? -0.02
              : chapter.ambientKind === 'sand'
              ? 0.2 + Math.random() * 0.75
              : 0.88 + Math.random() * 0.12,
            1,
            ambientColor,
            chapter.ambientKind === 'sand' ? 0.08 : 0.032,
            ambientParticleKind,
            chapter.ambientKind === 'leaves' ? 6.2 : chapter.ambientKind === 'sand' ? 4.4 : 3.4
          );
        }

        // Always tick ghost bars smoothly
        s.ghostHp = stepGhostBar(s.ghostHp, s.hp, dt * 1.4);

        if (simDt > 0 && s.pendingResult === null) {
          s.elapsedSec += simDt;
          const { cx, cy, rx, ry } = chapter.arenaBounds;
          const member = getMemberById(s.activeId);

          s.attackCooldown = Math.max(0, s.attackCooldown - simDt);
          s.playerAttackSwing = Math.max(0, s.playerAttackSwing - simDt);
          s.shieldTimer = Math.max(0, s.shieldTimer - simDt);
          s.dashCooldown = Math.max(0, s.dashCooldown - simDt);
          s.wishAllyCooldown = Math.max(0, s.wishAllyCooldown - simDt);
          s.dashInvulnTimer = Math.max(0, s.dashInvulnTimer - simDt);
          s.dashGhosts = s.dashGhosts
            .map((g) => ({ ...g, ttl: g.ttl - simDt }))
            .filter((g) => g.ttl > 0);
          if (s.comboTimer > 0) {
            s.comboTimer = Math.max(0, s.comboTimer - simDt);
            if (s.comboTimer === 0) s.comboCount = 0;
          }
          if (s.battleBannerTimer > 0) {
            s.battleBannerTimer = Math.max(0, s.battleBannerTimer - simDt);
            if (s.battleBannerTimer === 0) s.battleBannerText = null;
          }
          if (s.niceBannerTimer > 0) {
            s.niceBannerTimer = Math.max(0, s.niceBannerTimer - simDt);
            if (s.niceBannerTimer === 0) s.niceBanner = null;
          }
          if (s.miracleTimer > 0) {
            s.miracleTimer = Math.max(0, s.miracleTimer - simDt);
            if (s.miracleTimer === 0) s.miracleCutIn = null;
          }
          if (s.bossPhaseTimer > 0) {
            s.bossPhaseTimer = Math.max(0, s.bossPhaseTimer - simDt);
            if (s.bossPhaseTimer === 0) s.bossPhaseText = null;
          }
          if (s.spellCircle) {
            s.spellCircle.timer = Math.max(0, s.spellCircle.timer - simDt);
            if (s.spellCircle.timer === 0) s.spellCircle = null;
          }

          Object.keys(s.skillCooldowns).forEach((k) => {
            s.skillCooldowns[k] = Math.max(0, s.skillCooldowns[k] - simDt);
          });

          // Familiar stamina rotation
          PARTY_MEMBERS.forEach((m) => {
            if (m.id === s.activeId && !m.isWizard) {
              s.stamina[m.id] = Math.max(0, s.stamina[m.id] - simDt * 5.2);
              if (s.stamina[m.id] === 0) {
                s.activeId = 'linden';
                pushFloat(s.playerX, s.playerY - 0.11, `${m.name} rests!`, '#f7dfb0', 0.92);
                sound.playSwitch();
              }
            } else {
              s.stamina[m.id] = Math.min(m.maxStamina, s.stamina[m.id] + simDt * 11.5);
            }
          });

          // Passive MP trickle boosted by Swift Solutions Sage Focus perk (8+ stamps)
          s.mp = Math.min(
            s.maxMp,
            s.mp + simDt * (meritPerksRef.current.sageFocus ? 3.08 : 2.2)
          );

          // Gentle Higgledy meadow spirit periodic assist
          s.higgledyTimer -= simDt;
          if (s.higgledyTimer <= 0) {
            s.higgledyTimer = 5.4;
            if (s.hp < s.maxHp * 0.85) {
              s.hp = Math.min(s.maxHp, s.hp + 7);
              pushFloat(s.playerX - 0.04, s.playerY - 0.13, 'Higgledy +7 HP', '#9cf2b2', 0.82);
              emitParticles(s.playerX, s.playerY - 0.04, 8, '#9cf2b2', 0.1, 'mote', 3.6);
            } else {
              const target = getTargetEnemy();
              if (target) {
                s.projectiles.push({
                  id: s.nextId++,
                  fromPlayer: true,
                  x: s.playerX + 0.04,
                  y: s.playerY - 0.04,
                  tx: target.x,
                  ty: target.y,
                  targetId: target.uid,
                  speed: 0.65,
                  damage: 6,
                  sign: 'sun',
                  color: '#ff966e',
                  radius: 0.015,
                  kind: 'orb',
                  age: 0,
                  maxAge: 1.3,
                });
              }
            }
          }

          // Periodic Golden Glim spawn
          s.goldSpawnCooldown -= simDt;
          if (s.goldSpawnCooldown <= 0 && !s.hasGoldGlim && !s.glorms.some((g) => g.kind === 'gold')) {
            s.goldSpawnCooldown = 19;
            const gx = cx + (Math.random() - 0.5) * rx * 1.1;
            const gy = cy + (Math.random() - 0.5) * ry * 1.0;
            spawnGlorms(gx, gy, 1, true);
            pushFloat(gx, gy - 0.08, 'Golden Glim!', '#ffd659', 1.05);
            emitParticles(gx, gy, 14, '#ffe578', 0.14, 'mote', 4.8);
          }

          // Player movement (WASD / Arrows / Click-to-move)
          let mx = 0;
          let my = 0;
          const keys = keysRef.current;
          if (keys.has('w') || keys.has('arrowup')) my -= 1;
          if (keys.has('s') || keys.has('arrowdown')) my += 1;
          if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
          if (keys.has('d') || keys.has('arrowright')) mx += 1;

          if (mx !== 0 || my !== 0) {
            s.clickTarget = null;
            const len = Math.hypot(mx, my);
            mx /= len;
            my /= len;
          } else if (s.clickTarget) {
            const dx = s.clickTarget.x - s.playerX;
            const dy = s.clickTarget.y - s.playerY;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.015) s.clickTarget = null;
            else {
              mx = dx / dist;
              my = dy / dist;
            }
          }

          const speedMult = s.defending ? 0.35 : 1;
          if (mx !== 0 || my !== 0) {
            s.playerMoving = true;
            if (Math.abs(mx) > 0.05) s.playerFacing = mx > 0 ? 1 : -1;
            const next = clampToEllipse(
              s.playerX + mx * member.moveSpeed * speedMult * simDt,
              s.playerY + my * member.moveSpeed * speedMult * simDt,
              cx,
              cy,
              rx,
              ry
            );
            s.playerX = next.x;
            s.playerY = next.y;
          } else {
            s.playerMoving = false;
          }

          // Companion AI orbits behind player
          const targetAllyX = s.playerX - s.playerFacing * 0.095;
          const targetAllyY = s.playerY - 0.04;
          const clampedAlly = clampToEllipse(targetAllyX, targetAllyY, cx, cy, rx, ry);
          s.allyX += (clampedAlly.x - s.allyX) * Math.min(1, simDt * 3.8);
          s.allyY += (clampedAlly.y - s.allyY) * Math.min(1, simDt * 3.8);
          s.allyFacing = s.playerFacing;

          s.allyTimer -= simDt;
          if (s.allyTimer <= 0) {
            s.allyTimer = s.tactic === 'attack' ? 2.1 : s.tactic === 'defend' ? 3.8 : 3.0;
            const target = getTargetEnemy();
            if (target && s.tactic !== 'defend') {
              s.projectiles.push({
                id: s.nextId++,
                fromPlayer: true,
                x: s.allyX,
                y: s.allyY - 0.02,
                tx: target.x,
                ty: target.y,
                targetId: target.uid,
                speed: 0.62,
                damage: s.tactic === 'attack' ? 11 : 7,
                sign: s.activeId === 'linden' ? 'sun' : 'neutral',
                color: '#ffe085',
                radius: 0.018,
                kind: 'orb',
                age: 0,
                maxAge: 1.4,
              });
            } else if (s.tactic === 'defend' && s.hp < s.maxHp) {
              s.hp = Math.min(s.maxHp, s.hp + 9);
              pushFloat(s.playerX, s.playerY - 0.1, '+9 HP', '#79e098', 0.85);
            }
          }

          // Enemy AI with distinct behavior policies & KO transitions
          let aliveCount = 0;
          s.enemies.forEach((enemy) => {
            enemy.ghostHp = stepGhostBar(enemy.ghostHp, enemy.hp, simDt * 1.4);
            enemy.hitFlash = Math.max(0, enemy.hitFlash - simDt);

            if (enemy.state === 'ko') {
              enemy.koTimer = Math.max(0, enemy.koTimer - simDt);
              return;
            }
            if (enemy.hp <= 0) return;

            aliveCount += 1;
            enemy.attackCooldown = Math.max(0, enemy.attackCooldown - simDt);

            const dx = s.playerX - enemy.x;
            const dy = s.playerY - enemy.y;
            const dist = Math.hypot(dx, dy);

            if (enemy.state === 'stagger') {
              enemy.moving = false;
              enemy.stateTimer -= simDt;
              if (enemy.stateTimer <= 0) enemy.state = 'chase';
              return;
            }

            if (enemy.state === 'telegraph') {
              enemy.moving = false;
              enemy.stateTimer -= simDt;
              if (enemy.stateTimer <= 0) {
                pushRing(enemy.x, enemy.y, enemy.def.heavyColor, enemy.def.heavyRange, 0.54);
                emitParticles(enemy.x, enemy.y, 20, enemy.def.heavyColor, 0.25, 'spark', 5);
                s.trauma = Math.min(1, s.trauma + (enemy.def.isBoss ? 0.65 : 0.42));
                s.shakeTimer = enemy.def.isBoss ? 0.35 : 0.2;
                if (enemy.def.isBoss) sound.playBellBoss();
                else sound.playAttack();
                if (dist <= enemy.def.heavyRange + 0.03) {
                  applyDamageToPlayer(enemy.def.atk * 1.65, true, enemy);
                } else {
                  pushFloat(s.playerX, s.playerY - 0.09, 'Dodged!', '#b5e8ff', 0.94);
                }
                enemy.state = 'recover';
                enemy.stateTimer = 0.85;
                enemy.attackCooldown = enemy.def.attackInterval;
              }
              return;
            }

            if (enemy.state === 'recover') {
              enemy.moving = false;
              enemy.stateTimer -= simDt;
              if (enemy.stateTimer <= 0) enemy.state = 'chase';
              return;
            }

            // Distinct steering policy per archetype
            const steer = computeEnemySteering({
              policy: enemy.policy,
              enemyX: enemy.x,
              enemyY: enemy.y,
              playerX: s.playerX,
              playerY: s.playerY,
              moveSpeed: enemy.def.moveSpeed,
              dt: simDt,
              elapsedSec: s.elapsedSec,
              orbitDir: enemy.orbitDir,
              bounds: chapter.arenaBounds,
            });
            enemy.x = steer.x;
            enemy.y = steer.y;
            enemy.facing = steer.facing;
            enemy.moving = steer.moving;

            if (enemy.attackCooldown <= 0 && dist <= Math.max(enemy.def.heavyRange + 0.06, enemy.policy === 'orbiter' ? 0.32 : 0)) {
              if (enemy.nextHeavy || (enemy.def.isBoss && Math.random() < 0.62)) {
                enemy.state = 'telegraph';
                enemy.telegraphDuration = enemy.def.isBoss ? 1.55 : 1.35;
                enemy.stateTimer = enemy.telegraphDuration;
                enemy.telegraphTargetX = s.playerX;
                enemy.telegraphTargetY = s.playerY;
                enemy.nextHeavy = false;
                sound.playTelegraph(Boolean(enemy.def.isBoss));
              } else {
                enemy.attackCooldown = enemy.def.attackInterval * 0.85;
                enemy.nextHeavy = true;
                enemy.state = 'recover';
                enemy.stateTimer = 0.45;
                if (dist <= 0.145) {
                  applyDamageToPlayer(enemy.def.atk, false, enemy);
                } else {
                  s.projectiles.push({
                    id: s.nextId++,
                    fromPlayer: false,
                    x: enemy.x,
                    y: enemy.y - 0.03,
                    tx: s.playerX,
                    ty: s.playerY,
                    speed: 0.44,
                    damage: enemy.def.atk * 0.9,
                    sign: enemy.def.sign,
                    color: enemy.def.heavyColor,
                    radius: 0.025,
                    kind: 'chime',
                    age: 0,
                    maxAge: 2.2,
                  });
                }
              }
            }
          });

          // Projectiles update with trail spark emission
          s.projectiles = s.projectiles.filter((p) => {
            p.age += simDt;
            if (p.age >= p.maxAge) return false;
            if (p.fromPlayer && p.targetId) {
              const t = s.enemies.find((e) => e.uid === p.targetId && e.hp > 0 && e.state !== 'ko');
              if (t) {
                p.tx = t.x;
                p.ty = t.y;
              }
            }
            const dx = p.tx - p.x;
            const dy = p.ty - p.y;
            const dist = Math.hypot(dx, dy);
            if (Math.random() < 0.65) {
              emitParticles(p.x, p.y, 1, p.color, 0.04, 'mote', p.radius * 120);
            }
            if (dist <= p.speed * simDt + 0.025) {
              if (p.fromPlayer) {
                const hit = s.enemies.find(
                  (e) => e.hp > 0 && e.state !== 'ko' && Math.hypot(e.x - p.tx, e.y - p.ty) <= e.def.radius + 0.06
                );
                if (hit) {
                  pushRing(hit.x, hit.y, p.color, 0.075, 0.25);
                  damageEnemy(hit, p.damage, p.sign, true, p.radius > 0.03);
                }
              } else {
                if (Math.hypot(s.playerX - p.tx, s.playerY - p.ty) <= 0.065) {
                  applyDamageToPlayer(p.damage, false, s.enemies[0]);
                }
              }
              return false;
            }
            p.x += (dx / dist) * p.speed * simDt;
            p.y += (dy / dist) * p.speed * simDt;
            return true;
          });

          // Glorms update & magnetic pickup
          s.glorms = s.glorms.filter((g) => {
            g.ttl -= simDt;
            g.bobPhase += simDt * 4.5;
            if (g.ttl <= 0) return false;
            g.vx *= Math.pow(0.08, simDt);
            g.vy *= Math.pow(0.08, simDt);
            const next = clampToEllipse(g.x + g.vx * simDt, g.y + g.vy * simDt, cx, cy, rx * 0.96, ry * 0.96);
            g.x = next.x;
            g.y = next.y;

            const dist = Math.hypot(s.playerX - g.x, s.playerY - g.y);
            const pullRadius = meritPerksRef.current.glimmerMagnet ? 0.255 : 0.145;
            if (dist < pullRadius) {
              g.x += ((s.playerX - g.x) / Math.max(0.01, dist)) * 0.42 * simDt;
              g.y += ((s.playerY - g.y) / Math.max(0.01, dist)) * 0.42 * simDt;
            }
            if (dist < 0.048) {
              s.glormsCollected += 1;
              if (g.kind === 'hp') {
                const gain = 26;
                s.hp = Math.min(s.maxHp, s.hp + gain);
                pushFloat(s.playerX, s.playerY - 0.1, `+${gain} HP`, '#7cf0a0', 0.94);
                emitParticles(g.x, g.y, 10, '#6ee68f', 0.12, 'mote', 4.2);
                sound.playGlorm(false);
              } else if (g.kind === 'mp') {
                const gain = 18;
                s.mp = Math.min(s.maxMp, s.mp + gain);
                pushFloat(s.playerX, s.playerY - 0.1, `+${gain} MP`, '#7acfff', 0.94);
                emitParticles(g.x, g.y, 10, '#6ec6f5', 0.12, 'mote', 4.2);
                sound.playGlorm(false);
              } else {
                s.hasGoldGlim = true;
                pushFloat(s.playerX, s.playerY - 0.12, 'Miracle Ready!', '#ffe066', 1.2);
                emitParticles(g.x, g.y, 20, '#ffe066', 0.22, 'spark', 5.2);
                sound.playGlorm(true);
              }
              return false;
            }
            return true;
          });

          if (aliveCount === 0 && s.enemies.every((e) => e.state !== 'ko' || e.koTimer <= 0)) {
            if (trial && s.waveIndex + 1 < trial.waves.length) {
              if (s.waveTransitionTimer <= 0) {
                s.waveTransitionTimer = 1.05;
                sound.playGlorm(true);
                s.battleBannerText = `Wave ${s.waveIndex + 2} Approaching!`;
                s.battleBannerTimer = 1.8;
              } else {
                s.waveTransitionTimer -= simDt;
                if (s.waveTransitionTimer <= 0) {
                  s.waveIndex += 1;
                  const nextDefs = trial.waves[s.waveIndex];
                  const nextEnemies = buildEnemyStates(nextDefs, s.waveIndex, chapter.arenaBounds);
                  s.enemies = nextEnemies;
                  s.targetUid = nextEnemies[0]?.uid ?? null;
                  s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.25));
                  s.mp = Math.min(s.maxMp, s.mp + Math.round(s.maxMp * 0.3));
                  pushFloat(s.playerX, s.playerY - 0.13, 'Wave Restored!', '#7cf0a0', 1.15);
                  sound.playBellBoss();
                  emitParticles(cx, cy, 24, '#ffe58c', 0.24, 'mote', 5);
                }
              }
            } else {
              s.pendingResult = true;
              s.victoryDelay = 0.45;
            }
          }
        }

        // Tick floats & rings smoothly even during hitstop
        s.floats = s.floats.filter((f) => {
          f.ttl -= dt;
          return f.ttl > 0;
        });
        s.rings = s.rings.filter((r) => {
          r.age += dt;
          return r.age < r.duration;
        });
      }

      // Draw Canvas2D pooled particle VFX layer
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const rect = arenaRef.current?.getBoundingClientRect();
        if (ctx && rect) {
          const w = rect.width;
          const h = rect.height;
          ctx.clearRect(0, 0, w, h);

          const pool = particlePoolRef.current;
          for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
            const p = pool[i];
            if (!p.active) continue;
            if (!s.paused) {
              p.life += dt;
              if (p.life >= p.maxLife) {
                p.active = false;
                continue;
              }
              if (p.kind === 'leaf') {
                p.x += (p.vx * 0.45 + Math.sin(p.life * 2.8 + i) * 0.025) * dt;
                p.y += (0.09 + Math.abs(p.vy) * 0.1) * dt;
              } else if (p.kind === 'mote') {
                p.x += (p.vx + Math.sin(p.life * 2 + i) * 0.012) * dt;
                p.y += p.vy * dt;
              } else {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vx *= Math.pow(0.18, dt);
                p.vy *= Math.pow(0.18, dt);
              }
            }
            const t = p.life / p.maxLife;
            const alpha =
              p.kind === 'mote' || p.kind === 'leaf'
                ? Math.sin(t * Math.PI) * 0.85
                : (1 - t) * 0.92;
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.fillStyle = p.color;
            const px = p.x * w;
            const py = p.y * h;
            if (p.kind === 'leaf') {
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(p.life * 2.4 + i);
              ctx.beginPath();
              ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else {
              ctx.beginPath();
              ctx.arc(px, py, p.size * (p.kind === 'spark' ? 1 - t * 0.45 : 1), 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.globalAlpha = 1;

          // Draw projectiles with luminous comet tails on Canvas2D
          for (let i = 0; i < s.projectiles.length; i++) {
            const p = s.projectiles[i];
            const px = p.x * w;
            const py = p.y * h;
            const tx = p.tx * w;
            const ty = p.ty * h;
            const ang = Math.atan2(ty - py, tx - px);
            const rad = Math.max(7, p.radius * 360);

            // Comet tail smear
            const tailLen = rad * 3.4;
            const tailX = px - Math.cos(ang) * tailLen;
            const tailY = py - Math.sin(ang) * tailLen;
            const tailGrad = ctx.createLinearGradient(px, py, tailX, tailY);
            tailGrad.addColorStop(0, p.color);
            tailGrad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = tailGrad;
            ctx.lineWidth = rad * 0.9;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            const grad = ctx.createRadialGradient(px - rad * 0.25, py - rad * 0.25, 1, px, py, rad * 1.45);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.45, p.color);
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, rad * 1.45, 0, Math.PI * 2);
            ctx.fill();
          }

          // Hand-painted tapered crescent slash arcs
          const arcs = slashArcsRef.current;
          for (let i = arcs.length - 1; i >= 0; i--) {
            const a = arcs[i];
            if (!s.paused) a.age += dt;
            if (a.age >= a.duration) {
              arcs.splice(i, 1);
              continue;
            }
            const t = a.age / a.duration;
            const ease = 1 - Math.pow(1 - t, 3);
            const cx = a.x * w;
            const cy = a.y * h;
            const r = a.radius * Math.min(w, h) * (0.78 + ease * 0.48);
            const startAng = a.angle - 1.15 + ease * 0.35;
            const endAng = a.angle + 1.15 - ease * 0.15;

            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - t);
            ctx.strokeStyle = a.color;
            ctx.lineWidth = Math.max(2, (1 - t) * 18);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(cx, cy, r, startAng, endAng);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1, (1 - t) * 6.5);
            ctx.beginPath();
            ctx.arc(cx, cy, r, startAng + 0.12, endAng - 0.12);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      uiAcc += dt;
      if (uiAcc >= 0.05) {
        uiAcc = 0;
        setRenderTick((t) => (t + 1) % 100000);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    chapter.ambientKind,
    chapter.arenaBounds,
    damageEnemy,
    emitParticles,
    finalizeBattle,
    getPlayerStats,
    getTargetEnemy,
    pushFloat,
    pushRing,
    spawnGlorms,
    trial,
  ]);

  const handleArenaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!arenaRef.current || simRef.current.paused || simRef.current.ended) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const s = simRef.current;

    const clickedEnemy = s.enemies.find(
      (en) => en.hp > 0 && en.state !== 'ko' && Math.hypot(en.x - nx, en.y - ny) <= en.def.radius + 0.045
    );
    if (clickedEnemy) {
      s.targetUid = clickedEnemy.uid;
      sound.playClick();
      performAttack();
      return;
    }

    const clamped = clampToEllipse(
      nx,
      ny,
      chapter.arenaBounds.cx,
      chapter.arenaBounds.cy,
      chapter.arenaBounds.rx,
      chapter.arenaBounds.ry
    );
    s.clickTarget = clamped;
    setOpenMenu('none');
  };

  // Snapshot for HUD render
  const s = simRef.current;
  const activeMember = getMemberById(s.activeId);
  const activeEvolved = save.evolvedMembers.includes(activeMember.id);
  const activeDisplayName = getMemberDisplayName(activeMember, save.evolvedMembers);
  const activeSkills = getMemberSkillsWithUnlocks(activeMember, save.unlockedSpells);
  const targetEnemy =
    s.enemies.find((e) => e.uid === s.targetUid && e.hp > 0 && e.state !== 'ko') ?? null;

  const lowHpRatio = s.hp / s.maxHp;

  const hud: BattleHudSnapshot = {
    hp: Math.round(s.hp),
    ghostHp: Math.round(s.ghostHp),
    maxHp: s.maxHp,
    mp: Math.round(s.mp),
    maxMp: s.maxMp,
    activeId: s.activeId,
    activeName: activeDisplayName,
    activeEvolved,
    stamina: { ...s.stamina },
    skillCooldowns: { ...s.skillCooldowns },
    defending: s.defending,
    shieldTimer: s.shieldTimer,
    hasGoldGlim: s.hasGoldGlim,
    tactic: s.tactic,
    targetUid: s.targetUid,
    targetEnemy: targetEnemy
      ? {
          name: targetEnemy.def.name,
          genus: targetEnemy.def.genus,
          hp: Math.round(targetEnemy.hp),
          ghostHp: Math.round(targetEnemy.ghostHp),
          maxHp: targetEnemy.def.maxHp,
          sign: targetEnemy.def.sign,
          doubleSign: targetEnemy.def.doubleSign,
          isBoss: targetEnemy.def.isBoss,
          casting: targetEnemy.state === 'telegraph' ? targetEnemy.def.heavyName : null,
          castProgress:
            targetEnemy.state === 'telegraph'
              ? Math.max(0, Math.min(1, 1 - targetEnemy.stateTimer / targetEnemy.telegraphDuration))
              : 0,
        }
      : null,
    tameableName:
      s.enemies.find(
        (e) =>
          e.state !== 'ko' &&
          canSerenadeTarget(e.hp, e.def.maxHp, e.def.isBoss, meritPerks.masterTamer)
      )?.def.name ?? null,
    spellCircle: s.spellCircle
      ? {
          x: s.spellCircle.x,
          y: s.spellCircle.y,
          color: s.spellCircle.color,
          name: s.spellCircle.name,
        }
      : null,
    comboCount: s.comboCount,
    comboRank: computeComboMultiplier(s.comboCount).rank,
    dashCooldown: s.dashCooldown,
    waveLabel: trial ? `Wave ${s.waveIndex + 1}/${trial.waves.length}` : null,
    enemiesAlive: s.enemies.filter((e) => e.hp > 0 && e.state !== 'ko').length,
    elapsedSec: s.elapsedSec,
    niceBanner: s.niceBanner,
    pipTip:
      lowHpRatio < 0.34 && !s.ended
        ? 'Hold fast, mun! Grab a green Glim or guard with Space — proper tidy!'
        : null,
    miracleCutIn: s.miracleCutIn,
    bossPhaseText: s.bossPhaseText,
    paused: s.paused,
  };

  const battleItems = (['meadow_sandwich', 'mint_tea', 'strong_coffee', 'honey_tart'] as const)
    .map((id) => ({ def: getItemById(id)!, qty: save.inventory[id] ?? 0 }))
    .filter((entry) => entry.def);
  const shakeOffset = s.trauma > 0.02 ? s.trauma * s.trauma * 7 : 0;
  const shakeX = shakeOffset ? (Math.sin(s.elapsedSec * 90 + renderTick) * shakeOffset) : 0;
  const shakeY = shakeOffset ? (Math.cos(s.elapsedSec * 77 + renderTick) * shakeOffset * 0.7) : 0;

  void renderTick;

  return (
    <div
      ref={arenaRef}
      data-testid="battle-arena"
      onClick={handleArenaClick}
      className="relative w-full h-full overflow-hidden select-none bg-[#231d17]"
      style={shakeOffset ? { transform: `translate3d(${shakeX}px, ${shakeY}px, 0)` } : undefined}
    >
      {/* Painted Battle Arena Background */}
      <img
        src={chapter.arenaImage}
        alt={chapter.title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Warm subtle sunlit vignette + low-HP crimson peripheral warning */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background:
            lowHpRatio < 0.3
              ? 'radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(160,36,28,0.5) 100%)'
              : 'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(24,18,10,0.42) 100%)',
        }}
      />

      {/* Soft painted light beam for meadow/bridge/shrine mood */}
      <div
        className="absolute -top-24 left-[12%] w-[36%] h-[135%] pointer-events-none animate-sunbeam"
        style={{
          background:
            chapter.ambientKind === 'lanterns'
              ? 'linear-gradient(180deg, rgba(255,212,120,0.16) 0%, rgba(255,212,120,0) 72%)'
              : 'linear-gradient(180deg, rgba(255,248,204,0.20) 0%, rgba(255,248,204,0) 68%)',
          maskImage:
            'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 42%, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 42%, rgba(0,0,0,1) 58%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Canvas2D Pooled Particle VFX Layer */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* Faint ornate ground arena ring (whisper subtle since arenas have painted rings) */}
      <div
        className="absolute pointer-events-none rounded-full"
        style={{
          left: `${chapter.arenaBounds.cx * 100}%`,
          top: `${chapter.arenaBounds.cy * 100}%`,
          width: `${chapter.arenaBounds.rx * 200}%`,
          height: `${chapter.arenaBounds.ry * 200}%`,
          transform: 'translate(-50%, -50%)',
          border: '1px dashed rgba(255, 244, 212, 0.14)',
        }}
      />

      {/* Click destination marker */}
      {s.clickTarget && (
        <div
          className="absolute pointer-events-none w-5 h-5 rounded-full border-2 border-[#ffe28a] opacity-85"
          style={{
            left: `${s.clickTarget.x * 100}%`,
            top: `${s.clickTarget.y * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}

      {/* Spinning golden Nazcaän Spell Rune Circle laid flat on ground perspective */}
      {s.spellCircle && (
        <div
          className="absolute pointer-events-none z-10 flex items-center justify-center"
          style={{
            left: `${s.spellCircle.x * 100}%`,
            top: `${s.spellCircle.y * 100}%`,
            width: 196,
            height: 196,
            transform: 'translate(-50%, -56%) rotateX(64deg)',
            opacity: Math.min(1, (s.spellCircle.timer / s.spellCircle.maxTimer) * 1.5),
          }}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full animate-spin"
            style={{ animationDuration: '5.5s', filter: `drop-shadow(0 0 10px ${s.spellCircle.color})` }}
          >
            <circle cx="60" cy="60" r="52" fill="none" stroke="#ffea99" strokeWidth="2.4" />
            <circle
              cx="60"
              cy="60"
              r="42"
              fill="none"
              stroke={s.spellCircle.color}
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <polygon
              points="60,12 102,84 18,84"
              fill="none"
              stroke="#fff3c2"
              strokeWidth="1.8"
            />
            <polygon
              points="60,108 18,36 102,36"
              fill="none"
              stroke="#ffdf7a"
              strokeWidth="1.5"
              opacity="0.85"
            />
          </svg>
        </div>
      )}

      {/* Enemy heavy attack telegraph rings */}
      {s.enemies
        .filter((e) => e.hp > 0 && e.state === 'telegraph')
        .map((e) => (
          <div
            key={`tele_${e.uid}`}
            className="absolute pointer-events-none rounded-full animate-telegraph"
            style={{
              left: `${e.x * 100}%`,
              top: `${e.y * 100}%`,
              width: `${e.def.heavyRange * 200}%`,
              height: `${e.def.heavyRange * 160}%`,
              border: `3px solid ${e.def.heavyColor}`,
              background: `radial-gradient(circle, ${e.def.heavyColor}24 0%, ${e.def.heavyColor}58 88%, ${e.def.heavyColor}95 100%)`,
            }}
          />
        ))}

      {/* Expanding impact rings */}
      {s.rings.map((r) => {
        const progress = r.age / r.duration;
        const size = r.maxRadius * (0.35 + progress * 0.85) * 200;
        return (
          <div
            key={r.id}
            className="absolute pointer-events-none rounded-full"
            style={{
              left: `${r.x * 100}%`,
              top: `${r.y * 100}%`,
              width: `${size}%`,
              height: `${size * 0.72}%`,
              transform: 'translate(-50%, -50%)',
              border: `3px solid ${r.color}`,
              opacity: 1 - progress,
              boxShadow: `0 0 18px ${r.color}`,
            }}
          />
        );
      })}

      {/* Glorm Orbs */}
      {s.glorms.map((g) => {
        const bob = Math.sin(g.bobPhase) * 5;
        const isGold = g.kind === 'gold';
        const color =
          g.kind === 'hp'
            ? 'radial-gradient(circle at 35% 32%, #e8fff0, #3fcf6f 55%, #166e35 100%)'
            : g.kind === 'mp'
            ? 'radial-gradient(circle at 35% 32%, #ebf8ff, #42a4e8 55%, #155387 100%)'
            : 'radial-gradient(circle at 35% 32%, #fffce0, #ffd44d 55%, #b87a0f 100%)';
        return (
          <div
            key={g.id}
            className="absolute pointer-events-none rounded-full z-20"
            style={{
              left: `${g.x * 100}%`,
              top: `${g.y * 100}%`,
              width: isGold ? 28 : 20,
              height: isGold ? 28 : 20,
              transform: `translate(-50%, calc(-50% + ${bob}px))`,
              background: color,
              boxShadow: isGold
                ? '0 0 24px rgba(255, 212, 77, 0.98), 0 0 8px #ffffff'
                : g.kind === 'hp'
                ? '0 0 14px rgba(63, 207, 111, 0.85)'
                : '0 0 14px rgba(66, 164, 232, 0.85)',
              border: '1.5px solid rgba(255,255,255,0.9)',
            }}
          />
        );
      })}

      {/* Depth-sorted characters & enemies */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {/* Companion Support Unit */}
        <div
          className="absolute"
          style={{
            left: `${s.allyX * 100}%`,
            top: `${s.allyY * 100}%`,
            transform: 'translate(-50%, -82%)',
            zIndex: Math.round(s.allyY * 100),
            opacity: 0.94,
          }}
        >
          <CharacterSprite
            id={s.activeId === 'linden' ? 'bramble' : 'linden'}
            size={84}
            facing={s.allyFacing}
            moving={s.playerMoving}
          />
        </div>

        {/* Dash watercolor afterimages */}
        {s.dashGhosts.map((g) => (
          <div
            key={`ghost_${g.id}`}
            className="absolute pointer-events-none animate-dash-ghost"
            style={{
              left: `${g.x * 100}%`,
              top: `${g.y * 100}%`,
              zIndex: Math.round(g.y * 100),
            }}
          >
            <CharacterSprite id={g.spriteId} size={g.size} facing={g.facing} />
          </div>
        ))}

        {/* Active Player Controlled Unit */}
        <div
          className="absolute"
          style={{
            left: `${s.playerX * 100}%`,
            top: `${s.playerY * 100}%`,
            transform: 'translate(-50%, -82%)',
            zIndex: Math.round(s.playerY * 100) + 1,
          }}
        >
          <CharacterSprite
            id={activeMember.spriteId}
            size={activeEvolved ? 128 : 114}
            facing={s.playerFacing}
            moving={s.playerMoving}
            defending={s.defending || s.shieldTimer > 0}
            hitFlash={s.playerHitFlash > 0}
            attackSwing={s.playerAttackSwing > 0}
            pose={
              s.spellCircle
                ? 'cast'
                : s.playerAttackSwing > 0
                ? 'attack'
                : s.defending || s.shieldTimer > 0
                ? 'defend'
                : s.playerMoving
                ? 'move'
                : 'idle'
            }
            elementColor={s.spellCircle?.color ?? SIGN_META[activeMember.sign].color}
          />
        </div>

        {/* Two cheerful bouncing Higgledy meadow spirits orbiting near player */}
        {[
          { ox: -0.052, oy: -0.008, phase: 0, fill: '#f27857', accent: '#ffe18c' },
          { ox: -0.028, oy: 0.032, phase: 2.1, fill: '#6ccfa8', accent: '#e7fff3' },
        ].map((h, idx) => {
          const hx = s.playerX + h.ox + Math.sin(s.elapsedSec * 2.4 + h.phase) * 0.012;
          const hy = s.playerY + h.oy + Math.cos(s.elapsedSec * 4.2 + h.phase) * 0.014;
          return (
            <div
              key={`higgledy_${idx}`}
              className="absolute pointer-events-none"
              style={{
                left: `${hx * 100}%`,
                top: `${hy * 100}%`,
                transform: 'translate(-50%, -70%)',
                zIndex: Math.round(hy * 100) + 2,
              }}
            >
              <svg viewBox="0 0 36 36" className="w-7 h-7 drop-shadow-[0_3px_4px_rgba(20,14,8,0.45)]">
                <ellipse cx="18" cy="31" rx="8" ry="2.6" fill="rgba(22,16,8,0.28)" />
                <path
                  d="M18 6 C25 6 29 14 28 22 C27 28 23 30 18 30 C13 30 9 28 8 22 C7 14 11 6 18 6 Z"
                  fill={h.fill}
                  stroke="#3b2618"
                  strokeWidth="1.8"
                />
                <circle cx="14.5" cy="18" r="1.8" fill="#2b1b12" />
                <circle cx="21.5" cy="18" r="1.8" fill="#2b1b12" />
                <path d="M16 21.5 Q18 23.2 20 21.5" fill="none" stroke="#2b1b12" strokeWidth="1.3" strokeLinecap="round" />
                <circle cx="18" cy="7" r="3" fill={h.accent} stroke="#3b2618" strokeWidth="1.2" />
              </svg>
            </div>
          );
        })}

        {/* Enemies (including dissolving KO actors) */}
        {s.enemies
          .filter((e) => e.hp > 0 || (e.state === 'ko' && e.koTimer > 0))
          .map((enemy) => {
            const isLocked = enemy.uid === s.targetUid && enemy.state !== 'ko';
            const spriteSize = Math.round(114 * enemy.def.scale);
            const koProgress = enemy.state === 'ko' ? 1 - enemy.koTimer / 0.48 : 0;
            return (
              <div
                key={enemy.uid}
                className="absolute"
                style={{
                  left: `${enemy.x * 100}%`,
                  top: `${enemy.y * 100}%`,
                  transform: 'translate(-50%, -82%)',
                  zIndex: Math.round(enemy.y * 100),
                }}
              >
                {/* Rotating golden target lock ring */}
                {isLocked && (
                  <div
                    className="absolute bottom-[1%] left-1/2 -translate-x-1/2 rounded-full"
                    style={{
                      width: spriteSize * 0.94,
                      height: spriteSize * 0.28,
                      border: '2.5px solid #ffd86b',
                      boxShadow: '0 0 12px rgba(255, 216, 107, 0.72)',
                    }}
                  />
                )}

                {/* Overhead heavy telegraph banner */}
                {enemy.state === 'telegraph' && (
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#2a1a12] border border-[#f5c156] text-[#ffe7a3] text-xs font-semibold whitespace-nowrap shadow-lg">
                    <span>!</span>
                    <span>{enemy.def.heavyName}</span>
                  </div>
                )}

                {/* Serenade / Tame heart badge when weakened */}
                {enemy.state !== 'ko' &&
                  canSerenadeTarget(
                    enemy.hp,
                    enemy.def.maxHp,
                    enemy.def.isBoss,
                    meritPerks.masterTamer
                  ) && (
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation();
                        performSerenade(enemy.uid);
                      }}
                      className="pointer-events-auto absolute -top-11 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#d44d72] hover:bg-[#e86186] border border-[#ffe0ea] text-[#fff8fa] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shadow-[0_0_16px_rgba(255,112,150,0.85)] animate-float-soft cursor-pointer"
                    >
                      <Heart className="w-3 h-3 fill-current" />
                      <span>Tame (T)</span>
                    </button>
                  )}

                {/* Non-boss HP bar with trailing damage ghost bar & sign icon */}
                {!enemy.def.isBoss && enemy.state !== 'ko' && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1">
                    <SignIcon sign={enemy.def.sign} className="w-3.5 h-3.5 shrink-0" />
                    <div className="relative w-16 h-2 rounded-full bg-black/70 border border-white/30 overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-[#ffe599]/80"
                        style={{ width: `${(enemy.ghostHp / enemy.def.maxHp) * 100}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0"
                        style={{
                          width: `${(enemy.hp / enemy.def.maxHp) * 100}%`,
                          background: SIGN_META[enemy.def.sign].color,
                        }}
                      />
                    </div>
                  </div>
                )}

                <CharacterSprite
                  id={enemy.def.spriteId}
                  size={spriteSize}
                  facing={enemy.facing}
                  moving={enemy.moving}
                  hitFlash={enemy.hitFlash > 0}
                  pose={
                    enemy.state === 'ko'
                      ? 'ko'
                      : enemy.state === 'stagger'
                      ? 'stagger'
                      : enemy.state === 'telegraph'
                      ? 'telegraph'
                      : enemy.moving
                      ? 'move'
                      : 'idle'
                  }
                  isBoss={enemy.def.isBoss}
                  koProgress={koProgress}
                />
              </div>
            );
          })}
      </div>

      {/* Projectiles rendered smoothly inside Canvas2D VFX layer above */}

      {/* Floating Damage / Status Numbers */}
      {s.floats.map((f) => (
        <div
          key={f.id}
          className="absolute pointer-events-none z-50 font-display font-bold tabular-nums animate-damage whitespace-nowrap brass-text-shadow"
          style={{
            left: `${f.x * 100}%`,
            top: `${f.y * 100}%`,
            color: f.color,
            fontSize: `${Math.round(19 * (f.scale ?? 1))}px`,
          }}
        >
          {f.text}
        </div>
      ))}

      {/* Dramatic Miracle Move Cut-In with Painted Ghibli Portrait */}
      {hud.miracleCutIn && (
        <div
          className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center animate-miracle-flash"
          style={{
            background: `radial-gradient(circle, ${hud.miracleCutIn.color}55 0%, rgba(22,14,7,0.72) 100%)`,
          }}
        >
          <div className="animate-miracle-slide flex items-center gap-6 px-8 py-4 border-y-2 border-[#ffe7a0] bg-[#1e150e]/95 shadow-2xl">
            <img
              src={hud.miracleCutIn.portrait}
              alt={hud.miracleCutIn.speaker}
              referrerPolicy="no-referrer"
              className="w-24 h-24 md:w-28 md:h-28 rounded-xl object-cover border-2 border-[#ffe396] shadow-lg"
            />
            <div className="text-left">
              <div className="text-xs font-medium tracking-wider text-[#f5d380]">
                Miracle Move · {hud.miracleCutIn.speaker}
              </div>
              <div className="font-display text-3xl md:text-5xl font-bold text-[#fff8e1] mt-1">
                {hud.miracleCutIn.name}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dramatic Battle Entry / Wave Banner */}
      {s.battleBannerText && !hud.miracleCutIn && (
        <div
          key={s.battleBannerText}
          className="absolute top-24 left-1/2 z-40 pointer-events-none animate-battle-banner"
        >
          <div className="storybook-dark-panel rounded-xl px-7 py-2.5 border-2 border-[#f2c868]/85 text-center shadow-2xl">
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e6c47a]">
              {trial ? 'Solosseum Gauntlet' : chapter.region}
            </div>
            <div className="font-display text-2xl md:text-3xl font-bold text-[#fff5da] brass-text-shadow whitespace-nowrap">
              {s.battleBannerText}
            </div>
          </div>
        </div>
      )}

      {/* Boss Phase Banner */}
      {hud.bossPhaseText && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-5 py-2 rounded-lg storybook-dark-panel text-[#ffe49e] text-sm font-medium whitespace-nowrap">
          {hud.bossPhaseText}
        </div>
      )}

      {/* NICE! Guard Banner */}
      {hud.niceBanner && (
        <div className="absolute top-32 left-1/2 -translate-x-1/2 z-40 pointer-events-none font-display text-3xl font-bold text-[#ffe57f] brass-text-shadow">
          {hud.niceBanner}
        </div>
      )}

      {/* Live Combo Counter Badge */}
      {hud.comboCount >= 2 && (
        <div
          key={hud.comboCount}
          className="absolute top-[106px] right-4 z-40 pointer-events-none animate-combo-pop text-right"
        >
          <div className="storybook-dark-panel rounded-xl px-3.5 py-2 border border-[#f5c860]/80 inline-flex flex-col items-end">
            <div className="font-display text-2xl md:text-3xl font-bold leading-none text-[#ffe278] tabular-nums brass-text-shadow">
              {hud.comboCount} <span className="text-sm font-semibold text-[#f7e7be]">Hits</span>
            </div>
            {hud.comboRank && (
              <div className="text-[10px] font-bold tracking-[0.18em] text-[#ff9f4d] mt-0.5">
                {hud.comboRank}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Solosseum Wave Indicator */}
      {hud.waveLabel && (
        <div className="absolute top-[74px] left-1/2 -translate-x-1/2 z-30 pointer-events-none px-4 py-1 rounded-md rpg-plate text-[11px] font-semibold tracking-wider uppercase text-[#f5d57f]">
          {hud.waveLabel}
        </div>
      )}

      {/* Pip's Tidy Tears Low-HP Encouragement Banner */}
      {hud.pipTip && !hud.miracleCutIn && (
        <div className="absolute top-[116px] left-4 z-40 pointer-events-none storybook-dark-panel rounded-xl px-3 py-2 flex items-center gap-2.5 max-w-[290px]">
          <img
            src={ASSETS.portraitPip}
            alt="Pip"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-lg object-cover border border-[#e0ae52]/70 shrink-0"
          />
          <p className="text-[11px] text-[#ffe9b5] leading-snug">{hud.pipTip}</p>
        </div>
      )}

      {/* TOP HUD */}
      <div className="absolute top-0 left-0 right-0 z-30 p-3 md:p-4 flex items-start justify-between gap-4 pointer-events-none">
        {/* Party HP / MP Frame with live Active Portrait & Stamina Ring */}
        <div className="pointer-events-auto storybook-dark-panel rounded-xl p-2.5 flex items-center gap-3 min-w-[260px]">
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
              <circle cx="32" cy="32" r="29" fill="none" stroke="rgba(255,232,175,0.18)" strokeWidth="3.5" />
              <circle
                cx="32"
                cy="32"
                r="29"
                fill="none"
                stroke={activeMember.isWizard ? '#e0ae52' : SIGN_META[activeMember.sign].color}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={`${Math.PI * 58}`}
                strokeDashoffset={`${
                  Math.PI *
                  58 *
                  (1 -
                    (activeMember.isWizard
                      ? 1
                      : (hud.stamina[activeMember.id] ?? 100) / activeMember.maxStamina))
                }`}
              />
            </svg>
            <img
              src={getMemberPortrait(activeMember.id)}
              alt={activeMember.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-[#e0ae52]/75 bg-[#f6ebd3]"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2 text-xs text-[#f6ead0]">
              <span className="font-display font-semibold text-sm truncate">
                {hud.activeName}
              </span>
              <span className="text-[#e0c48a] tabular-nums">
                {hud.activeEvolved ? '★ ' : ''}Lv. {save.level}
              </span>
            </div>
            {/* HP Bar with delayed trailing ghost bar */}
            <div className="mt-1">
              <div className="flex justify-between text-[11px] text-[#e7f7ea] tabular-nums leading-none mb-0.5">
                <span>HP</span>
                <span>
                  {hud.hp}/{hud.maxHp}
                </span>
              </div>
              <div className="relative h-2.5 rounded-full bg-black/65 overflow-hidden border border-white/15">
                <div
                  className="absolute inset-y-0 left-0 bg-[#ffe599]/80"
                  style={{ width: `${(hud.ghostHp / hud.maxHp) * 100}%` }}
                />
                <div
                  className="absolute inset-y-0 left-0 transition-[width] duration-75"
                  style={{
                    width: `${(hud.hp / hud.maxHp) * 100}%`,
                    background:
                      lowHpRatio < 0.28
                        ? 'linear-gradient(90deg, #c94435, #ea715e)'
                        : 'linear-gradient(90deg, #3c9b5a, #70df90)',
                  }}
                />
              </div>
            </div>
            {/* MP Bar */}
            <div className="mt-1.5">
              <div className="flex justify-between text-[11px] text-[#e0f2fc] tabular-nums leading-none mb-0.5">
                <span>MP</span>
                <span>
                  {hud.mp}/{hud.maxMp}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-black/65 overflow-hidden border border-white/15">
                <div
                  className="h-full transition-[width] duration-75"
                  style={{
                    width: `${(hud.mp / hud.maxMp) * 100}%`,
                    background: 'linear-gradient(90deg, #2d7ea8, #66c5f5)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Target Enemy / Boss Bar with trailing damage ghost bar */}
        {hud.targetEnemy && (
          <div className="pointer-events-auto storybook-dark-panel rounded-xl px-4 py-2.5 min-w-[240px] max-w-[390px] flex-1 mx-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {hud.targetEnemy.isBoss && (
                  <img
                    src={ASSETS.portraitVesper}
                    alt={hud.targetEnemy.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-md object-cover border border-[#e0ae52]/70 shrink-0"
                  />
                )}
                <DoubleSignIcon
                  sign={hud.targetEnemy.sign}
                  doubleSign={hud.targetEnemy.doubleSign}
                  className="w-4 h-4 shrink-0"
                />
                <span className="font-display text-sm md:text-base font-semibold text-[#fdf4df] truncate">
                  {hud.targetEnemy.name}
                </span>
                <span className="text-[11px] text-[#cbb894] whitespace-nowrap">
                  {hud.targetEnemy.genus}
                </span>
              </div>
              <span className="text-xs text-[#ecd9b4] tabular-nums shrink-0">
                {hud.targetEnemy.hp}/{hud.targetEnemy.maxHp}
              </span>
            </div>
            <div className="relative mt-1.5 h-2.5 rounded-full bg-black/65 overflow-hidden border border-white/15">
              <div
                className="absolute inset-y-0 left-0 bg-[#ffe9a8]/80"
                style={{ width: `${(hud.targetEnemy.ghostHp / hud.targetEnemy.maxHp) * 100}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 transition-[width] duration-75"
                style={{
                  width: `${(hud.targetEnemy.hp / hud.targetEnemy.maxHp) * 100}%`,
                  background: hud.targetEnemy.isBoss
                    ? 'linear-gradient(90deg, #9c3830, #e36f4b)'
                    : 'linear-gradient(90deg, #c77b2a, #eda94c)',
                }}
              />
            </div>
            {hud.targetEnemy.casting ? (
              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#ffdd85]">
                <span className="whitespace-nowrap font-semibold">
                  Incoming: {hud.targetEnemy.casting}
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-black/65 overflow-hidden">
                  <div
                    className="h-full bg-[#ffd059]"
                    style={{ width: `${(hud.targetEnemy.castProgress ?? 0) * 100}%` }}
                  />
                </div>
                <span className="whitespace-nowrap text-[#e6c98c]">Space to guard</span>
              </div>
            ) : (
              <div className="mt-1 flex items-center justify-between text-[11px] text-[#c7b698]">
                <span>Sun &gt; Moon &gt; Star &gt; Sun</span>
                {hud.enemiesAlive > 1 && (
                  <button
                    onClick={cycleTarget}
                    className="underline hover:text-[#ffe399] whitespace-nowrap"
                  >
                    Next target (Tab)
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right utility controls */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {onOpenTutorial && (
            <button
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenTutorial();
              }}
              aria-label="Open Battle Field Guide"
              title="Pip's Battle Guide"
              className="w-10 h-10 rounded-lg storybook-dark-panel flex items-center justify-center text-[#f4e4c1] hover:text-[#ffd978] transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          )}
          <button
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="w-10 h-10 rounded-lg storybook-dark-panel flex items-center justify-center text-[#f4e4c1] hover:text-[#ffd978] transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              togglePause();
            }}
            aria-label={hud.paused ? 'Resume' : 'Pause'}
            className="w-10 h-10 rounded-lg storybook-dark-panel flex items-center justify-center text-[#f4e4c1] hover:text-[#ffd978] transition-colors"
          >
            {hud.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Pip's Gentle Live Battle Coach (first battle / Ch. 1 until dismissed) */}
      {!coachDismissed &&
        !hud.paused &&
        ((chapter.id === 1 && !save.clearedChapters.includes(1)) ||
          !save.seenTutorials.includes('battle')) && (
          <div className="pointer-events-none absolute left-4 top-[120px] z-20 max-w-xs">
            <div className="pointer-events-auto flex items-start gap-2.5 rounded-xl storybook-dark-panel px-3 py-2 text-[#fff4d8] shadow-lg border border-[#e6c16c]/45">
              <img
                src={ASSETS.portraitPip}
                alt="Pip"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#e6c16c]/70 shrink-0 mt-0.5"
              />
              <div className="text-[11px] leading-snug min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#ffd978]">Pip&apos;s Coaching</span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setCoachDismissed(true);
                    }}
                    className="text-[10px] text-[#d6c29d] hover:text-white"
                  >
                    Hide
                  </button>
                </div>
                <p className="mt-0.5 text-[#f7ebd2]">
                  {hud.hasGoldGlim
                    ? 'A golden Glim appeared! Dash (Shift) through it for a party Miracle burst!'
                    : hud.comboCount === 0
                    ? 'WASD move · 1 attack · F switch familiars!'
                    : hud.defending
                    ? 'Nice guard! Watch the warning ring and strike back right after!'
                    : 'Hold Space when a warning “!” flashes for a Nice! block—or press C to draw a rune!'}
                </p>
              </div>
            </div>
          </div>
        )}

      {/* BOTTOM HUD */}
      <div className="absolute bottom-0 left-0 right-0 z-30 p-3 md:p-4 flex flex-wrap items-end justify-between gap-3 pointer-events-none">
        {/* Familiar Switch Strip with painted mini-portraits */}
        <div className="pointer-events-auto flex items-center gap-1.5 storybook-dark-panel rounded-xl p-1.5">
          {PARTY_MEMBERS.map((m) => {
            const active = m.id === hud.activeId;
            const stam = hud.stamina[m.id] ?? 100;
            return (
              <button
                key={m.id}
                onClick={() => switchUnit(m.id)}
                className={`relative p-1.5 rounded-lg text-left transition-all flex items-center gap-2 min-w-[92px] ${
                  active
                    ? 'bg-[#e0ae52]/25 border border-[#f2c872] text-[#fff6e0]'
                    : 'bg-transparent border border-transparent text-[#cbb99b] hover:bg-white/5 hover:text-[#f6ead0]'
                }`}
              >
                <img
                  src={getMemberPortrait(m.id)}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-md object-cover border border-[#e0ae52]/40 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold truncate">{m.name}</span>
                    <SignIcon sign={m.sign} className="w-3 h-3 shrink-0" />
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-black/55 overflow-hidden">
                    <div
                      className="h-full transition-[width] duration-100"
                      style={{
                        width: `${m.isWizard ? 100 : (stam / m.maxStamina) * 100}%`,
                        background: m.isWizard ? '#e0ae52' : SIGN_META[m.sign].color,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Command Bar & Popups */}
        <div className="pointer-events-auto relative flex flex-col items-center gap-2">
          {/* Skills Popup */}
          {openMenu === 'skills' && (
            <div className="relative storybook-panel rounded-xl p-3 w-[325px] grid gap-1.5 mb-1">
              <CornerFiligree className="absolute top-1 left-1 w-4 h-4 text-[#a97828]/70 pointer-events-none" />
              <CornerFiligree flipX className="absolute top-1 right-1 w-4 h-4 text-[#a97828]/70 pointer-events-none" />
              <div className="flex items-center justify-between px-1 pb-1 border-b border-[#7a603e]/20 text-xs text-[#61503b]">
                <span className="font-semibold">{hud.activeName} Skills</span>
                <button onClick={() => setOpenMenu('none')} className="hover:text-[#2b221a]">
                  Close
                </button>
              </div>
              {activeSkills.map((sk) => {
                const cd = hud.skillCooldowns[sk.id] ?? 0;
                const cantAfford = hud.mp < sk.mpCost;
                return (
                  <button
                    key={sk.id}
                    disabled={cd > 0 || cantAfford}
                    onClick={() => castSkill(sk)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-[#7a603e]/28 bg-[#fffbf2] hover:bg-[#fff0cc] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <SignIcon sign={sk.sign} className="w-3.5 h-3.5" />
                        <span className="text-xs font-semibold text-[#2b221a]">{sk.name}</span>
                      </div>
                      <span className="text-[11px] font-medium text-[#2d6f91] tabular-nums">
                        {cd > 0 ? `${cd.toFixed(1)}s` : `${sk.mpCost} MP`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#665848] mt-0.5 leading-snug">{sk.description}</p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Items Popup */}
          {openMenu === 'items' && (
            <div className="relative storybook-panel rounded-xl p-3 w-[295px] grid gap-1.5 mb-1">
              <div className="flex items-center justify-between px-1 pb-1 border-b border-[#7a603e]/20 text-xs text-[#61503b]">
                <span className="font-semibold">Provisions</span>
                <button onClick={() => setOpenMenu('none')} className="hover:text-[#2b221a]">
                  Close
                </button>
              </div>
              {battleItems.map(({ def, qty }) => (
                <button
                  key={def.id}
                  disabled={qty <= 0}
                  onClick={() => useBattleItem(def.id)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-[#7a603e]/28 bg-[#fffbf2] hover:bg-[#fff0cc] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2b221a]">{def.name}</span>
                    <span className="text-[11px] text-[#665848] tabular-nums">x{qty}</span>
                  </div>
                  <p className="text-[11px] text-[#665848] mt-0.5">{def.shortDesc}</p>
                </button>
              ))}
            </div>
          )}

          {/* Summoned Ally Assist Plate */}
          {equippedAlly && (
            <button
              onClick={triggerWishAlly}
              disabled={s.wishAllyCooldown > 0}
              className="rpg-plate px-4 py-1.5 rounded-md text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                borderColor:
                  s.wishAllyCooldown > 0 ? 'rgba(214,168,78,0.28)' : equippedAlly.accentColor,
                color: '#f8f0dc',
              }}
            >
              <span
                className="text-[10px] leading-none"
                style={{ color: equippedAlly.accentColor }}
              >
                ◆
              </span>
              <span>
                {s.wishAllyCooldown > 0
                  ? `${equippedAlly.name} · ${s.wishAllyCooldown.toFixed(0)}s`
                  : `${equippedAlly.name}: ${equippedAlly.abilityName} (H)`}
              </span>
            </button>
          )}

          {/* Miracle Glim Button */}
          {hud.hasGoldGlim && (
            <button
              onClick={triggerMiracle}
              className="rpg-plate-gold px-5 py-2 rounded-md font-display font-bold text-sm animate-shimmer-gold flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Miracle: {activeMember.miracleName} (G)</span>
            </button>
          )}

          {/* Main Command Buttons */}
          <div className="storybook-dark-panel rounded-xl p-1.5 flex items-center gap-1.5">
            <button
              onClick={performAttack}
              className="px-3.5 py-2 rounded-lg bg-[#b84a35] hover:bg-[#cf5942] text-[#fff6ea] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Attack (1)</span>
            </button>
            <button
              onClick={() => setOpenMenu((m) => (m === 'skills' ? 'none' : 'skills'))}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                openMenu === 'skills'
                  ? 'bg-[#e0ae52] text-[#241a0d]'
                  : 'bg-[#364d63] hover:bg-[#425f7a] text-[#eef6fc]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Skills (2)</span>
            </button>
            <button
              onClick={() => {
                if (!simRef.current.ended && simRef.current.pendingResult === null) {
                  simRef.current.paused = true;
                  sound.playPageTurn();
                  setRuneOpen(true);
                }
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors bg-[#4a395c] hover:bg-[#5b4770] text-[#f5eefc] border border-[#b8a2d4]/40"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Rune (C)</span>
            </button>
            <button
              onMouseDown={() => setDefendState(true)}
              onMouseUp={() => setDefendState(false)}
              onMouseLeave={() => setDefendState(false)}
              onTouchStart={() => setDefendState(true)}
              onTouchEnd={() => setDefendState(false)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                hud.defending
                  ? 'bg-[#f0c558] text-[#261a0a]'
                  : 'bg-[#5c4a32] hover:bg-[#705a3d] text-[#fbf2de]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Guard</span>
            </button>
            <button
              onClick={performDash}
              disabled={hud.dashCooldown > 0}
              className="px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors bg-[#2f6c78] hover:bg-[#3b8492] disabled:opacity-45 disabled:cursor-not-allowed text-[#ecfbff]"
            >
              <Wind className="w-3.5 h-3.5" />
              <span>{hud.dashCooldown > 0 ? `${hud.dashCooldown.toFixed(1)}s` : 'Dash (Shift)'}</span>
            </button>
            <button
              onClick={() => setOpenMenu((m) => (m === 'items' ? 'none' : 'items'))}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                openMenu === 'items'
                  ? 'bg-[#e0ae52] text-[#241a0d]'
                  : 'bg-[#3b5c43] hover:bg-[#487052] text-[#eefaf0]'
              }`}
            >
              <Backpack className="w-3.5 h-3.5" />
              <span>Items (3)</span>
            </button>
          </div>
        </div>

        {/* Party Tactics Switch */}
        <div className="pointer-events-auto storybook-dark-panel rounded-xl p-1 flex items-center gap-1 text-xs">
          {(['attack', 'balanced', 'defend'] as TacticMode[]).map((mode) => {
            const label =
              mode === 'attack' ? 'All-Out (Q)' : mode === 'defend' ? 'Guard (E)' : 'Steady (R)';
            return (
              <button
                key={mode}
                onClick={() => {
                  simRef.current.tactic = mode;
                  sound.playClick();
                }}
                className={`px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  hud.tactic === mode
                    ? 'bg-[#e0ae52] text-[#261a0a]'
                    : 'text-[#cdb999] hover:text-[#fff2d4]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle control hint in corner */}
      <div className="hidden lg:block absolute bottom-[88px] left-4 pointer-events-none px-2.5 py-1 rounded-md bg-[#1e150c]/72 text-[11px] text-[#f9ebd0] border border-[#e0ae52]/25">
        {hud.tameableName
          ? `Press T to Serenade & tame ${hud.tameableName}!`
          : 'WASD move · Shift dash · Space guard · C draw spell rune · 4/5/6 skills · F switch · T tame'}
      </div>

      {/* DS-style mid-battle mouse/touch rune drawer */}
      {runeOpen && (
        <RuneCastModal
          runeId="fireball"
          title="Empowered Rune"
          subtitle="Trace a sigil across the slate to cast an empowered spell."
          allowSwitchRunes={['fireball', 'frost_shard', 'pulse_heal', 'astra', 'mornstar']}
          onCastSuccess={(rid: RuneId, res: RuneMatchResult) => {
            setRuneOpen(false);
            const s = simRef.current;
            s.paused = false;
            const mult = res.grade === 'BRILLIANT' ? 1.55 : 1.3;
            const mpCost = rid === 'astra' || rid === 'mornstar' ? 18 : 10;
            if (s.mp < mpCost) {
              pushFloat(s.playerX, s.playerY - 0.12, 'Low MP', '#72b7e6', 0.95);
              return;
            }
            s.mp -= mpCost;
            s.spellCircle = {
              x: s.playerX,
              y: s.playerY,
              color: rid === 'frost_shard' ? '#63b8e8' : rid === 'pulse_heal' ? '#76cf86' : rid === 'astra' ? '#bc8dff' : '#ffd052',
              name: `${res.grade}!`,
              timer: 1.0,
              maxTimer: 1.0,
            };
            if (rid === 'pulse_heal') {
              const amt = Math.round(52 * mult);
              s.hp = Math.min(s.maxHp, s.hp + amt);
              sound.playHeal();
              pushRing(s.playerX, s.playerY, '#76cf86', 0.2, 0.65);
              pushFloat(s.playerX, s.playerY - 0.13, `+${amt} HP ${res.grade}!`, '#6de38f', 1.25);
              return;
            }
            const sign = rid === 'frost_shard' ? 'moon' : rid === 'astra' ? 'star' : 'sun';
            const power = Math.round((rid === 'astra' || rid === 'mornstar' ? 54 : 38) * mult);
            const target = getTargetEnemy();
            if (!target) return;
            if (rid === 'astra' || rid === 'mornstar') {
              pushRing(target.x, target.y, rid === 'astra' ? '#bc8dff' : '#ffd052', 0.32, 0.7);
              s.enemies.forEach((e) => {
                if (e.hp > 0 && e.state !== 'ko') {
                  damageEnemy(e, power, sign, true, true);
                }
              });
            } else {
              pushRing(target.x, target.y, sign === 'moon' ? '#63b8e8' : '#f08238', 0.18, 0.55);
              damageEnemy(target, power, sign, true, true);
            }
            pushFloat(s.playerX, s.playerY - 0.14, `${res.grade} CAST!`, '#ffe585', 1.2);
          }}
          onClose={() => {
            setRuneOpen(false);
            simRef.current.paused = false;
          }}
        />
      )}

      {/* Pause Overlay (solid atmospheric scrim, zero backdrop-blur) */}
      {hud.paused && !runeOpen && (
        <div className="absolute inset-0 z-50 bg-[#1a140e]/78 flex items-center justify-center p-4">
          <div className="relative storybook-panel rounded-2xl p-6 max-w-sm w-full text-center">
            <CornerFiligree className="absolute top-2 left-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <CornerFiligree flipX className="absolute top-2 right-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <CornerFiligree flipY className="absolute bottom-2 left-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <CornerFiligree flipX flipY className="absolute bottom-2 right-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <h2 className="font-display text-2xl font-bold text-[#2b221a]">Journey Paused</h2>
            <p className="text-sm text-[#665848] mt-1">{chapter.title}</p>
            <div className="mt-5 grid gap-2.5">
              <button
                onClick={togglePause}
                className="w-full py-2.5 px-4 rounded-lg bg-[#2e5538] hover:bg-[#386945] text-[#f8f5ed] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Resume Battle</span>
              </button>
              <button
                onClick={() => {
                  simRef.current.paused = false;
                  onRetreat();
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-[#8a6d45]/40 bg-[#fffbf2] hover:bg-[#f2e8d0] text-[#2b221a] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Return to Map</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BattleResultModal({
  result,
  chapter,
  onContinue,
  onRetry,
}: {
  result: BattleResult;
  chapter: ChapterDef;
  onContinue: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-[#1a130d]/76 flex items-center justify-center p-4">
      <div className="relative storybook-panel rounded-2xl p-7 max-w-md w-full text-center">
        <CornerFiligree className="absolute top-2 left-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipX className="absolute top-2 right-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipY className="absolute bottom-2 left-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipX flipY className="absolute bottom-2 right-2 w-5 h-5 text-[#a97828]/80 pointer-events-none" />

        <div className="text-xs font-medium text-[#7b6343]">
          {chapter.id >= 100 ? `${chapter.region} · ${chapter.title}` : `Chapter ${chapter.id} · ${chapter.title}`}
        </div>
        <h2 className="font-display text-3xl font-bold text-[#2b221a] mt-1">
          {result.won ? 'Victory!' : 'Defeated'}
        </h2>
        <p className="text-sm text-[#665848] mt-1.5">
          {result.won
            ? result.heartPieceAwarded
              ? `Piece of Heart restored: ${result.heartPieceAwarded}.`
              : 'The road ahead stays warm and quiet.'
            : 'Rest by the lantern campfire and try again.'}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 py-4 border-y border-[#7d6340]/20 tabular-nums">
          <div>
            <div className="text-xl font-display font-bold text-[#2b221a]">
              {result.durationSec}s
            </div>
            <div className="text-[11px] text-[#665848]">Time</div>
          </div>
          <div>
            <div className="text-xl font-display font-bold text-[#2e5538]">
              {result.niceBlocks}
            </div>
            <div className="text-[11px] text-[#665848]">Nice Guards</div>
          </div>
          <div>
            <div className="text-xl font-display font-bold text-[#b8842e]">
              {result.glormsCollected}
            </div>
            <div className="text-[11px] text-[#665848]">Glims</div>
          </div>
        </div>

        {result.won && (
          <div className="mt-4 text-left space-y-1.5 text-sm text-[#3d3125]">
            <div className="flex justify-between tabular-nums">
              <span>Experience earned</span>
              <span className="font-semibold">+{result.xpEarned} XP</span>
            </div>
            {result.leveledUp && (
              <div className="flex justify-between text-[#2e5538] font-semibold">
                <span>Level Up</span>
                <span>Lv. {result.newLevel}</span>
              </div>
            )}
            {result.rewards.map((r) => {
              const item = getItemById(r.id);
              return (
                <div key={r.id} className="flex justify-between tabular-nums">
                  <span>{item?.name ?? r.id}</span>
                  <span className="font-semibold">+{r.qty}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-3">
          {result.won ? (
            <button
              onClick={onContinue}
              className="w-full py-2.5 px-5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#fdfaf2] text-sm font-semibold transition-colors"
            >
              Continue Journey
            </button>
          ) : (
            <>
              <button
                onClick={onContinue}
                className="flex-1 py-2.5 px-4 rounded-lg border border-[#7d6340]/35 bg-[#fffbf2] hover:bg-[#f2e8d0] text-[#2b221a] text-sm font-semibold transition-colors"
              >
                World Map
              </button>
              <button
                data-start="true"
                onClick={onRetry}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#b84a35] hover:bg-[#cf5942] text-[#fff6ea] text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
