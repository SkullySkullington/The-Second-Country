import { SaveData } from './types';

const STORAGE_KEY = 'wandering_star_nnk_save_v2';

export function createDefaultSave(): SaveData {
  return {
    level: 1,
    xp: 0,
    guilders: 120,
    clearedChapters: [],
    heartPieces: [],
    heartVirtues: [],
    takenVirtues: [],
    evolvedMembers: [],
    unlockedSpells: [],
    solvedRiddles: [],
    fullness: {
      linden: 0,
      bramble: 2,
      pebblefin: 2,
      galewisp: 2,
    },
    inventory: {
      // Classic Ni no Kuni Provisions
      meadow_sandwich: 3,
      mint_tea: 2,
      honey_tart: 1,
      strong_coffee: 1,
      // Genus Favorite Treats
      cinnamon_roll: 2, // Fairy Chocolate (Milites favorite)
      blue_pudding: 2, // Starlight Pie (Aquatica favorite)
      star_biscuit: 2, // Cloud Ice Cream (Aves favorite)
      // Metamorphosis Drops
      sundrop: 1,
      moondrop: 0,
      stardrop: 0,
      // Alchemy Ingredients
      pixie_dew: 3,
      babana_bunch: 2,
      sunlit_amber: 2,
      moonberry: 2,
      starshard: 2,
      wild_cocoa: 2,
    },
    boosts: {
      linden: { atk: 0, def: 0, mag: 0, bond: 1 },
      bramble: { atk: 0, def: 0, mag: 0, bond: 1 },
      pebblefin: { atk: 0, def: 0, mag: 0, bond: 1 },
      galewisp: { atk: 0, def: 0, mag: 0, bond: 1 },
    },
    bestTimeByChapter: {},
    totalNiceBlocks: 0,
    totalGlorms: 0,
    tamedSpecies: [],
    meritStampsClaimed: [],
    ownedEquipment: ['twig_wand', 'acorn_buckler'],
    equipped: {
      weapon: 'twig_wand',
      armor: 'acorn_buckler',
      charm: null,
    },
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
      kingsguilders: 260,
      materials: {
        timber: 12,
        stone: 10,
        herb: 8,
        bloomDew: 6,
        cloth: 2,
      },
      plots: {
        guild_hall: { level: 1, assignedId: 'elder_mara' },
        bakery: { level: 0, assignedId: null },
        lumber_mill: { level: 0, assignedId: null },
        quarry: { level: 0, assignedId: null },
        herb_garden: { level: 0, assignedId: null },
        apothecary: { level: 0, assignedId: null },
      },
      lifeXp: {
        woodcutter: 0,
        miner: 0,
        farmer: 0,
        alchemist: 0,
        chef: 0,
        florist: 0,
      },
      decrees: [],
      lastHarvestMs: Date.now(),
      happiness: 56,
    },
    oakhavenProgress: {
      elderMaraMet: false,
      oldBellRung: false,
    },
    bloomwalker: {
      purifiedPatches: [],
      stepsTaken: 0,
      gardenStage: 1,
      gardenCrop: 'Sunpetal Daisy',
      houseName: 'Hearthstrider',
      mealsSimmered: 0,
      clothWoven: 0,
    },
    seenTutorials: [],
    muted: false,
  };
}

export function loadSave(): SaveData | null {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem('wandering_star_nnk_save_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSave();
    const pk = parsed.kingdom;
    const pb = parsed.bloomwalker;
    return {
      ...defaults,
      ...parsed,
      heartVirtues: parsed.heartVirtues ?? defaults.heartVirtues,
      takenVirtues: parsed.takenVirtues ?? defaults.takenVirtues,
      evolvedMembers: parsed.evolvedMembers ?? defaults.evolvedMembers,
      unlockedSpells: parsed.unlockedSpells ?? defaults.unlockedSpells,
      solvedRiddles: parsed.solvedRiddles ?? defaults.solvedRiddles,
      tamedSpecies: parsed.tamedSpecies ?? defaults.tamedSpecies,
      meritStampsClaimed: parsed.meritStampsClaimed ?? defaults.meritStampsClaimed,
      ownedEquipment: parsed.ownedEquipment ?? defaults.ownedEquipment,
      equipped: { ...defaults.equipped, ...(parsed.equipped ?? {}) },
      forageClaimed: parsed.forageClaimed ?? defaults.forageClaimed,
      trialsCleared: parsed.trialsCleared ?? defaults.trialsCleared,
      lastRegionId: parsed.lastRegionId ?? defaults.lastRegionId,
      battlesWon: parsed.battlesWon ?? defaults.battlesWon,
      visitedGuests: parsed.visitedGuests ?? defaults.visitedGuests,
      exploredSpots: parsed.exploredSpots ?? defaults.exploredSpots,
      starlightTickets: parsed.starlightTickets ?? defaults.starlightTickets,
      wishPityCount: parsed.wishPityCount ?? defaults.wishPityCount,
      totalWishes: parsed.totalWishes ?? defaults.totalWishes,
      wishRoster: parsed.wishRoster ?? defaults.wishRoster,
      equippedAllyId: parsed.equippedAllyId ?? defaults.equippedAllyId,
      kingdom: {
        kingsguilders: pk?.kingsguilders ?? defaults.kingdom.kingsguilders,
        materials: { ...defaults.kingdom.materials, ...(pk?.materials ?? {}) },
        plots: {
          guild_hall: { ...defaults.kingdom.plots.guild_hall, ...(pk?.plots?.guild_hall ?? {}) },
          bakery: { ...defaults.kingdom.plots.bakery, ...(pk?.plots?.bakery ?? {}) },
          lumber_mill: { ...defaults.kingdom.plots.lumber_mill, ...(pk?.plots?.lumber_mill ?? {}) },
          quarry: { ...defaults.kingdom.plots.quarry, ...(pk?.plots?.quarry ?? {}) },
          herb_garden: { ...defaults.kingdom.plots.herb_garden, ...(pk?.plots?.herb_garden ?? {}) },
          apothecary: { ...defaults.kingdom.plots.apothecary, ...(pk?.plots?.apothecary ?? {}) },
        },
        lifeXp: { ...defaults.kingdom.lifeXp, ...(pk?.lifeXp ?? {}) },
        decrees: pk?.decrees ?? defaults.kingdom.decrees,
        lastHarvestMs: pk?.lastHarvestMs ?? defaults.kingdom.lastHarvestMs,
        happiness: pk?.happiness ?? defaults.kingdom.happiness,
      },
      oakhavenProgress: {
        elderMaraMet: parsed.oakhavenProgress?.elderMaraMet ?? false,
        oldBellRung: parsed.oakhavenProgress?.oldBellRung ?? false,
        foundMoonpetals: parsed.oakhavenProgress?.foundMoonpetals ?? false,
        readSignpost: parsed.oakhavenProgress?.readSignpost ?? false,
        madeWellWish: parsed.oakhavenProgress?.madeWellWish ?? false,
      },
      bloomwalker: {
        purifiedPatches: pb?.purifiedPatches ?? defaults.bloomwalker.purifiedPatches,
        stepsTaken: pb?.stepsTaken ?? defaults.bloomwalker.stepsTaken,
        gardenStage: pb?.gardenStage ?? defaults.bloomwalker.gardenStage,
        gardenCrop: pb?.gardenCrop ?? defaults.bloomwalker.gardenCrop,
        houseName: pb?.houseName ?? defaults.bloomwalker.houseName,
        mealsSimmered: pb?.mealsSimmered ?? defaults.bloomwalker.mealsSimmered,
        clothWoven: pb?.clothWoven ?? defaults.bloomwalker.clothWoven,
      },
      fullness: { ...defaults.fullness, ...(parsed.fullness ?? {}) },
      inventory: { ...defaults.inventory, ...(parsed.inventory ?? {}) },
      boosts: {
        linden: { ...defaults.boosts.linden, ...(parsed.boosts?.linden ?? {}) },
        bramble: { ...defaults.boosts.bramble, ...(parsed.boosts?.bramble ?? {}) },
        pebblefin: { ...defaults.boosts.pebblefin, ...(parsed.boosts?.pebblefin ?? {}) },
        galewisp: { ...defaults.boosts.galewisp, ...(parsed.boosts?.galewisp ?? {}) },
      },
      bestTimeByChapter: { ...(parsed.bestTimeByChapter ?? {}) },
      seenTutorials: Array.isArray(parsed.seenTutorials)
        ? parsed.seenTutorials
        : defaults.seenTutorials,
    };
  } catch {
    return null;
  }
}

export function persistSave(save: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('wandering_star_nnk_save_v1');
  } catch {
    // Ignore storage errors
  }
}
