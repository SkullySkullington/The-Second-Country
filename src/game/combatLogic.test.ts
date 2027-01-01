import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCraftRecipe,
  canCraftRecipe,
  canPurchaseShopItem,
  canSerenadeTarget,
  clampToEllipse,
  computeComboMultiplier,
  computeEnemySteering,
  computeEquipmentBonus,
  computeIncomingDamage,
  computePlayerDamage,
  computeTreatGain,
  computeXpGain,
  getEnemyBehaviorPolicy,
  getErrandProgress,
  getMeritPerks,
  getSignMultiplier,
  stepGhostBar,
} from './combatLogic';
import { findRecipeByPair, matchRuneStroke, RUNE_TEMPLATES } from './runeLogic';
import { ALCHEMY_RECIPES } from './lore';
import { getSagaProgress } from './saga';
import { getAllyEffectPower, performWishPull, WISH_PITY_LIMIT } from './gacha';
import {
  CHAPTER_UNLOCK_MILESTONES,
  getNextObjectiveLabel,
  getUnlockedFeatures,
  isChapterUnlocked,
} from './progression';
import {
  canPurifyPatch,
  canUpgradePlot,
  computeKingdomYieldPerMin,
  computePendingHarvest,
  getLifeRank,
} from './kingdom';
import {
  hasSeenTutorial,
  markTutorialSeen,
  TUTORIAL_GUIDES,
  TUTORIAL_ORDER,
} from './tutorials';

test('sign triangle multipliers follow Sun > Moon > Star > Sun and Planet stays balanced', () => {
  assert.equal(getSignMultiplier('sun', 'moon').mult, 1.45);
  assert.equal(getSignMultiplier('sun', 'moon').tag, 'STRONG');
  assert.equal(getSignMultiplier('moon', 'star').mult, 1.45);
  assert.equal(getSignMultiplier('star', 'sun').mult, 1.45);
  assert.equal(getSignMultiplier('moon', 'sun').mult, 0.72);
  assert.equal(getSignMultiplier('moon', 'sun').tag, 'RESIST');
  assert.equal(getSignMultiplier('planet', 'sun').mult, 1);
  assert.equal(getSignMultiplier('sun', 'planet').mult, 1);
  assert.equal(getSignMultiplier('sun', 'moon', true, false).mult, 1.58);
  assert.equal(getSignMultiplier('sun', 'moon', true, false).tag, 'DOUBLE');
});

test('clampToEllipse keeps positions strictly inside arena boundary', () => {
  const inside = clampToEllipse(0.5, 0.56, 0.5, 0.56, 0.29, 0.21);
  assert.equal(inside.x, 0.5);
  assert.equal(inside.y, 0.56);

  const far = clampToEllipse(2.0, 2.0, 0.5, 0.56, 0.29, 0.21);
  const norm = Math.hypot((far.x - 0.5) / 0.29, (far.y - 0.56) / 0.21);
  assert.ok(norm <= 1.0001, `expected normalized distance <= 1, got ${norm}`);
});

test('computePlayerDamage rewards sign advantage, evolution, and attack tactic', () => {
  const base = computePlayerDamage({
    rawPower: 25,
    atkStat: 20,
    enemyDef: 8,
    attackerSign: 'sun',
    defenderSign: 'sun',
    tactic: 'balanced',
    variance: 0.5,
  });
  const strong = computePlayerDamage({
    rawPower: 25,
    atkStat: 20,
    enemyDef: 8,
    attackerSign: 'sun',
    defenderSign: 'moon',
    tactic: 'attack',
    evolved: true,
    variance: 0.5,
  });
  assert.ok(strong.damage > base.damage);
  assert.equal(strong.tag, 'STRONG');
});

test('computeTreatGain doubles stat and bond gain for Genus favorite treats', () => {
  const fav = computeTreatGain('chocolate', 'chocolate', 3);
  assert.equal(fav.isFavorite, true);
  assert.equal(fav.statGain, 6);
  assert.equal(fav.bondGain, 2);

  const normal = computeTreatGain('pie', 'chocolate', 3);
  assert.equal(normal.isFavorite, false);
  assert.equal(normal.statGain, 3);
  assert.equal(normal.bondGain, 1);
});

test('alchemy crafting validates ingredients and updates inventory cleanly', () => {
  const recipe = {
    id: 'sundrop',
    outputId: 'sundrop',
    outputQty: 1,
    ingredients: [
      { id: 'sunlit_amber', qty: 2 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Sun drop',
  };
  assert.equal(canCraftRecipe(recipe, { sunlit_amber: 1, pixie_dew: 1 }), false);
  const crafted = applyCraftRecipe(recipe, { sunlit_amber: 3, pixie_dew: 1 });
  assert.ok(crafted !== null);
  assert.equal(crafted!.sunlit_amber, 1);
  assert.equal(crafted!.pixie_dew, 0);
  assert.equal(crafted!.sundrop, 1);
});

test('computeIncomingDamage triggers NICE guard on timed or heavy blocks', () => {
  const unguarded = computeIncomingDamage({
    rawDmg: 40,
    playerDef: 10,
    defending: false,
    timingWindow: false,
    isHeavy: true,
    tactic: 'balanced',
    shieldActive: false,
  });
  const guarded = computeIncomingDamage({
    rawDmg: 40,
    playerDef: 10,
    defending: true,
    timingWindow: true,
    isHeavy: true,
    tactic: 'defend',
    shieldActive: true,
  });
  assert.equal(guarded.niceGuard, true);
  assert.ok(guarded.damage < unguarded.damage);
});

test('computeXpGain handles multi-level wraparound correctly', () => {
  const res = computeXpGain(200, 1, 0, (lv) => 75 + (lv - 1) * 55);
  assert.equal(res.leveledUp, true);
  assert.ok(res.nextLevel >= 2);
});

test('enemy behavior policies differentiate archetypes and keep actors inside bounds', () => {
  assert.equal(getEnemyBehaviorPolicy('mossboar', false), 'charger');
  assert.equal(getEnemyBehaviorPolicy('thornimp', false), 'orbiter');
  assert.equal(getEnemyBehaviorPolicy('cindertoad', false), 'hopper');
  assert.equal(getEnemyBehaviorPolicy('vesper', true), 'boss');

  const res = computeEnemySteering({
    policy: 'orbiter',
    enemyX: 0.65,
    enemyY: 0.56,
    playerX: 0.45,
    playerY: 0.56,
    moveSpeed: 0.16,
    dt: 0.05,
    elapsedSec: 1.0,
    orbitDir: 1,
    bounds: { cx: 0.5, cy: 0.56, rx: 0.29, ry: 0.21 },
  });
  assert.equal(res.moving, true);
});

test('stepGhostBar trails downward smoothly and snaps upward on heal', () => {
  const trailed = stepGhostBar(100, 50, 0.1);
  assert.ok(trailed < 100 && trailed > 50);
  const healed = stepGhostBar(50, 120, 0.1);
  assert.equal(healed, 120);
});

test('canSerenadeTarget enforces non-boss rule and raises threshold with Master Tamer perk', () => {
  assert.equal(canSerenadeTarget(30, 100, false, false), true);
  assert.equal(canSerenadeTarget(42, 100, false, false), false);
  assert.equal(canSerenadeTarget(42, 100, false, true), true);
  assert.equal(canSerenadeTarget(10, 100, true, true), false);
  assert.equal(canSerenadeTarget(0, 100, false, true), false);
});

test('getMeritPerks unlocks Glim Magnet, Sage Focus, and Master Tamer at 4/8/12 stamps', () => {
  const errands = [
    { id: 'a', title: 'A', description: '', stamps: 4, target: 1, kind: 'glims' as const, rewardText: '' },
    { id: 'b', title: 'B', description: '', stamps: 4, target: 1, kind: 'guards' as const, rewardText: '' },
    { id: 'c', title: 'C', description: '', stamps: 4, target: 1, kind: 'tamed' as const, rewardText: '' },
  ];
  assert.deepEqual(getMeritPerks(['a'], errands), {
    totalStamps: 4,
    glimmerMagnet: true,
    sageFocus: false,
    masterTamer: false,
  });
  assert.deepEqual(getMeritPerks(['a', 'b'], errands), {
    totalStamps: 8,
    glimmerMagnet: true,
    sageFocus: true,
    masterTamer: false,
  });
  assert.deepEqual(getMeritPerks(['a', 'b', 'c'], errands), {
    totalStamps: 12,
    glimmerMagnet: true,
    sageFocus: true,
    masterTamer: true,
  });

  const prog = getErrandProgress(errands[0], {
    level: 1,
    xp: 0,
    guilders: 0,
    clearedChapters: [],
    heartPieces: [],
    heartVirtues: [],
    takenVirtues: [],
    evolvedMembers: [],
    unlockedSpells: [],
    solvedRiddles: [],
    fullness: { linden: 0, bramble: 0, pebblefin: 0, galewisp: 0 },
    inventory: {},
    boosts: {
      linden: { atk: 0, def: 0, mag: 0, bond: 1 },
      bramble: { atk: 0, def: 0, mag: 0, bond: 1 },
      pebblefin: { atk: 0, def: 0, mag: 0, bond: 1 },
      galewisp: { atk: 0, def: 0, mag: 0, bond: 1 },
    },
    bestTimeByChapter: {},
    totalNiceBlocks: 0,
    totalGlorms: 5,
    tamedSpecies: [],
    meritStampsClaimed: [],
    ownedEquipment: [],
    equipped: { weapon: null, armor: null, charm: null },
    forageClaimed: [],
    trialsCleared: [],
    lastRegionId: 'oakhaven',
    battlesWon: 0,
    visitedGuests: [],
    exploredSpots: [],
    starlightTickets: 15,
    wishPityCount: 0,
    totalWishes: 0,
    wishRoster: {},
    equippedAllyId: null,
    kingdom: {
      kingsguilders: 200,
      materials: { timber: 10, stone: 8, herb: 6, bloomDew: 4, cloth: 2 },
      plots: {
        guild_hall: { level: 1, assignedId: null },
        bakery: { level: 0, assignedId: null },
        lumber_mill: { level: 0, assignedId: null },
        quarry: { level: 0, assignedId: null },
        herb_garden: { level: 0, assignedId: null },
        apothecary: { level: 0, assignedId: null },
      },
      lifeXp: { woodcutter: 0, miner: 0, farmer: 0, alchemist: 0, chef: 0, florist: 0 },
      decrees: [],
      lastHarvestMs: 0,
      happiness: 50,
    },
    bloomwalker: {
      purifiedPatches: [],
      stepsTaken: 0,
      gardenStage: 0,
      gardenCrop: null,
      houseName: 'Hearthstrider',
      mealsSimmered: 0,
      clothWoven: 0,
    },
    oakhavenProgress: { elderMaraMet: false, oldBellRung: false },
    seenTutorials: [],
    muted: false,
  });
  assert.equal(prog.complete, true);
  assert.equal(prog.claimed, false);
});

test('computeEquipmentBonus sums equipped weapon, armor, and charm stats accurately', () => {
  const catalog = [
    { id: 'w1', atk: 9, def: 1, mag: 4, maxHp: 0, maxMp: 10 },
    { id: 'a1', atk: 0, def: 10, mag: 5, maxHp: 45, maxMp: 15 },
    { id: 'c1', atk: 6, def: 6, mag: 10, maxHp: 35, maxMp: 30 },
  ];
  assert.deepEqual(computeEquipmentBonus({ weapon: 'w1', armor: 'a1', charm: 'c1' }, catalog), {
    atk: 15,
    def: 17,
    mag: 19,
    maxHp: 80,
    maxMp: 55,
  });
  assert.deepEqual(computeEquipmentBonus({ weapon: 'w1', armor: null, charm: null }, catalog), {
    atk: 9,
    def: 1,
    mag: 4,
    maxHp: 0,
    maxMp: 10,
  });
});

test('computeComboMultiplier scales damage and ranks cleanly at 5/10/18 hits', () => {
  assert.deepEqual(computeComboMultiplier(3), { mult: 1, rank: null });
  assert.deepEqual(computeComboMultiplier(5), { mult: 1.12, rank: 'BRISK!' });
  assert.deepEqual(computeComboMultiplier(12), { mult: 1.25, rank: 'SUPERB!' });
  assert.deepEqual(computeComboMultiplier(18), { mult: 1.4, rank: 'BRILLIANT!' });
});

test('canPurchaseShopItem checks guilder balance cleanly', () => {
  assert.equal(canPurchaseShopItem(120, 85), true);
  assert.equal(canPurchaseShopItem(85, 85), true);
  assert.equal(canPurchaseShopItem(40, 85), false);
});

test('matchRuneStroke recognizes accurate rune traces as BRILLIANT and rejects tiny/mismatched strokes', () => {
  const circlePts = RUNE_TEMPLATES.gateway.points.map((p) => ({ x: p.x * 3, y: p.y * 3 }));
  const exact = matchRuneStroke(circlePts, 'gateway');
  assert.equal(exact.passed, true);
  assert.equal(exact.grade, 'BRILLIANT');

  const noisyTriangle = RUNE_TEMPLATES.fireball.points.map((p, i) => ({
    x: p.x * 3 + (i % 2 === 0 ? 10 : -8),
    y: p.y * 3 + (i % 3 === 0 ? 6 : -6),
  }));
  const good = matchRuneStroke(noisyTriangle, 'fireball');
  assert.equal(good.passed, true);

  const tinyTap = [{ x: 10, y: 10 }, { x: 12, y: 12 }];
  assert.equal(matchRuneStroke(tinyTap, 'gateway').passed, false);
});

test('findRecipeByPair matches cauldron ingredient pairs regardless of order', () => {
  assert.equal(findRecipeByPair(ALCHEMY_RECIPES, 'pixie_dew', 'babana_bunch'), 'craft_sandwich');
  assert.equal(findRecipeByPair(ALCHEMY_RECIPES, 'babana_bunch', 'pixie_dew'), 'craft_sandwich');
  assert.equal(findRecipeByPair(ALCHEMY_RECIPES, 'wild_cocoa', 'moonberry'), null);
});

test('getSagaProgress tracks chapter completion and advances current active book/chapter', () => {
  const start = getSagaProgress({ clearedChapters: [] });
  assert.equal(start.clearedCount, 0);
  assert.equal(start.totalChapters, 9);
  assert.equal(start.currentBook.id, 'book_i');
  assert.equal(start.currentChapter?.chapterId, 1);

  const mid = getSagaProgress({ clearedChapters: [1, 2, 3] });
  assert.equal(mid.clearedCount, 3);
  assert.equal(mid.currentBook.id, 'book_ii');
  assert.equal(mid.currentChapter?.chapterId, 4);
  assert.equal(mid.allPlayableCleared, false);

  const done = getSagaProgress({ clearedChapters: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
  assert.equal(done.allPlayableCleared, true);
  assert.equal(done.completionPct, 100);
});

test('performWishPull enforces 10-pull rarity guarantee, pity 5-star, and duplicate awakening', () => {
  // Always roll 0.99 -> should still guarantee at least one 4-star inside a 10-pull
  const ten = performWishPull({
    count: 10,
    bannerId: 'all_star',
    currentPity: 0,
    currentRoster: {},
    rng: () => 0.99,
  });
  assert.equal(ten.items.length, 10);
  assert.ok(ten.items.some((x) => x.hero.rarity >= 4));
  assert.equal(ten.nextPityCount, 10);

  // At pity limit - 1, next single pull MUST yield a 5-star and reset pity
  const pityHit = performWishPull({
    count: 1,
    bannerId: 'white_witch',
    currentPity: WISH_PITY_LIMIT - 1,
    currentRoster: {},
    rng: () => 0.99,
  });
  assert.equal(pityHit.items[0].hero.rarity, 5);
  assert.equal(pityHit.nextPityCount, 0);

  // Duplicate pull increases Awakening rank and awards bonus Guilders
  const firstId = pityHit.items[0].hero.id;
  const dup = performWishPull({
    count: 1,
    bannerId: 'white_witch',
    currentPity: WISH_PITY_LIMIT - 1,
    currentRoster: { [firstId]: 0 },
    rng: () => 0.99,
  });
  if (dup.items[0].hero.id === firstId) {
    assert.equal(dup.items[0].isNew, false);
    assert.equal(dup.items[0].newAwakening, 1);
    assert.ok(dup.bonusGuilders > 0);
  }
});

test('getAllyEffectPower scales cleanly by Awakening rank capped at +5', () => {
  assert.equal(getAllyEffectPower(100, 0), 100);
  assert.equal(getAllyEffectPower(100, 2), 136);
  assert.equal(getAllyEffectPower(100, 5), 190);
  assert.equal(getAllyEffectPower(100, 99), 190);
});

test('story-gated progression unlocks features and chapters step-by-step', () => {
  const fresh = getUnlockedFeatures({ clearedChapters: [] });
  assert.equal(fresh.town, false);
  assert.equal(fresh.kingdom, false);
  assert.equal(fresh.bloomwalker, false);
  assert.equal(fresh.explore, false);
  assert.equal(fresh.shrine, false);
  assert.equal(fresh.atlas, false);
  assert.equal(isChapterUnlocked(1, { clearedChapters: [] }), true);
  assert.equal(isChapterUnlocked(2, { clearedChapters: [] }), false);
  assert.match(getNextObjectiveLabel({ clearedChapters: [] }), /Whispering Meadow/);

  const ch1 = getUnlockedFeatures({ clearedChapters: [1] });
  assert.equal(ch1.town, true);
  assert.equal(ch1.kingdom, true);
  assert.equal(ch1.bloomwalker, true);
  assert.equal(ch1.explore, true);
  assert.equal(ch1.alchemy, true);
  assert.equal(ch1.shrine, false);
  assert.equal(ch1.trials, false);
  assert.equal(isChapterUnlocked(2, { clearedChapters: [1] }), true);
  assert.equal(isChapterUnlocked(3, { clearedChapters: [1] }), false);

  const ch2 = getUnlockedFeatures({ clearedChapters: [1, 2] });
  assert.equal(ch2.shrine, true);
  assert.equal(ch2.trials, true);
  assert.equal(ch2.atlas, false);
  assert.equal(CHAPTER_UNLOCK_MILESTONES[2].bonusTickets, 5);

  const ch3 = getUnlockedFeatures({ clearedChapters: [1, 2, 3] });
  assert.equal(ch3.atlas, true);
  assert.equal(ch3.realms, true);
  assert.equal(ch3.tales, true);
  assert.equal(ch3.mirrorArc, false);

  const ch6 = getUnlockedFeatures({ clearedChapters: [1, 2, 3, 4, 5, 6] });
  assert.equal(ch6.mirrorArc, true);
  assert.equal(isChapterUnlocked(7, { clearedChapters: [1, 2, 3, 4, 5, 6] }), true);
  assert.match(
    getNextObjectiveLabel({ clearedChapters: [1, 2, 3, 4, 5, 6, 7, 8, 9] }),
    /Book IV/
  );
});

test('kingdom builder yields, upgrades, life ranks, and bloomwalker purification behave accurately', () => {
  assert.equal(getLifeRank(0).rank, 'Fledgling');
  assert.equal(getLifeRank(70).rank, 'Apprentice');
  assert.equal(getLifeRank(180).rank, 'Adept');
  assert.equal(getLifeRank(350).rank, 'Master');

  const kingdom = {
    kingsguilders: 200,
    materials: { timber: 10, stone: 8, herb: 6, bloomDew: 4, cloth: 2 },
    plots: {
      guild_hall: { level: 1, assignedId: 'elder_mara' },
      bakery: { level: 0, assignedId: null },
      lumber_mill: { level: 0, assignedId: null },
      quarry: { level: 0, assignedId: null },
      herb_garden: { level: 0, assignedId: null },
      apothecary: { level: 0, assignedId: null },
    },
    lifeXp: { woodcutter: 0, miner: 0, farmer: 0, alchemist: 0, chef: 0, florist: 0 },
    decrees: [],
    lastHarvestMs: 1000,
    happiness: 56,
  };

  assert.equal(canUpgradePlot('bakery', kingdom).canUpgrade, true);
  assert.equal(computeKingdomYieldPerMin(kingdom, 0, 0) > 0, true);
  assert.ok(
    computeKingdomYieldPerMin(kingdom, 3, 2) > computeKingdomYieldPerMin(kingdom, 0, 0)
  );
  const harvest = computePendingHarvest(kingdom, 1000 + 60000 * 5, 0, 0);
  assert.ok(harvest.kg > 100);
  assert.ok(harvest.materials.bloomDew >= 1);

  const bw = {
    purifiedPatches: [],
    stepsTaken: 0,
    gardenStage: 0,
    gardenCrop: null,
    houseName: 'Hearthstrider',
    mealsSimmered: 0,
    clothWoven: 0,
  };
  assert.equal(canPurifyPatch('ashy_hollow', bw, kingdom), true);
  assert.equal(canPurifyPatch('ashy_hollow', { ...bw, purifiedPatches: ['ashy_hollow'] }, kingdom), false);
});

test('tutorial guides cover every system and persist seen status cleanly without duplicates', () => {
  assert.equal(TUTORIAL_ORDER.length, 8);
  for (const id of TUTORIAL_ORDER) {
    const g = TUTORIAL_GUIDES[id];
    assert.ok(g, `missing tutorial guide for ${id}`);
    assert.ok(g.title.length > 5);
    assert.ok(g.steps.length >= 2);
    assert.ok(g.pipIntro.length > 10);
  }
  assert.equal(hasSeenTutorial([], 'map'), false);
  const once = markTutorialSeen([], 'map');
  assert.equal(hasSeenTutorial(once, 'map'), true);
  const twice = markTutorialSeen(once, 'map');
  assert.deepEqual(twice, ['map']);
});
