import { Sign } from './types';
import { UniverseEra } from './universe';

/**
 * Starlight Wish Shrine (Multi-Era Crossover Gacha System).
 * Unites Wrath of the White Witch, Revenant Kingdom, the 2019 Movie, and Cross Worlds
 * into summonable, playable Battle Allies with real combat abilities & Awakening ranks.
 */

export type WishRarity = 3 | 4 | 5;
export type WishBannerId = 'all_star' | UniverseEra;
export type AllyAbilityKind = 'aoe_blast' | 'heal_party' | 'shield_burst' | 'mp_surge' | 'strike_barrage';

export interface WishHeroDef {
  id: string;
  name: string;
  title: string;
  era: UniverseEra;
  rarity: WishRarity;
  sign: Sign;
  color: string;
  accentColor: string;
  portraitKind: 'linden' | 'bramble' | 'pebblefin' | 'galewisp' | 'pip' | 'elder' | 'vesper';
  initials: string;
  quote: string;
  mapChatter: string;
  abilityName: string;
  abilityKind: AllyAbilityKind;
  abilityPower: number; // base damage or heal scaling
  abilityCooldown: number; // seconds
  abilityDesc: string;
  secondaryNote?: string;
}

export interface WishBannerDef {
  id: WishBannerId;
  name: string;
  subtitle: string;
  featuredEra?: UniverseEra;
  color: string;
  featuredHeroIds: string[];
}

export const WISH_PITY_LIMIT = 25;
export const TICKET_SINGLE_PRICE = 120;
export const TICKET_TEN_PRICE = 1000;
export const MAX_AWAKENING = 5;

export const WISH_BANNERS: WishBannerDef[] = [
  {
    id: 'all_star',
    name: 'All-Star Mirror Sky',
    subtitle: 'All 4 Eras · Equal Mythic Rates',
    color: '#c8922f',
    featuredHeroIds: ['oliver', 'evan', 'astrid', 'rania'],
  },
  {
    id: 'white_witch',
    name: 'Motorville & Fairyground',
    subtitle: 'White Witch Focus · Rate-Up',
    featuredEra: 'white_witch',
    color: '#c87228',
    featuredHeroIds: ['oliver', 'drippy', 'esther', 'swaine'],
  },
  {
    id: 'revenant',
    name: 'Crown of Evermore',
    subtitle: 'Revenant Kingdom Focus · Rate-Up',
    featuredEra: 'revenant',
    color: '#2e6da4',
    featuredHeroIds: ['evan', 'roland', 'tani', 'lofty'],
  },
  {
    id: 'movie_2019',
    name: 'Lake of Mirrors',
    subtitle: '2019 Animated Film Focus · Rate-Up',
    featuredEra: 'movie_2019',
    color: '#7c52a3',
    featuredHeroIds: ['astrid', 'yu', 'haru', 'kotona'],
  },
  {
    id: 'cross_worlds',
    name: 'Soul Divers’ Accord',
    subtitle: 'Cross Worlds Focus · Rate-Up',
    featuredEra: 'cross_worlds',
    color: '#2b8a6b',
    featuredHeroIds: ['rania', 'cluu', 'swordsman'],
  },
];

export const WISH_HEROES: WishHeroDef[] = [
  // === ★5 MYTHIC HEROES ===
  {
    id: 'oliver',
    name: 'Oliver',
    title: 'Pure-Hearted Apprentice',
    era: 'white_witch',
    rarity: 5,
    sign: 'sun',
    color: '#cf5a32',
    accentColor: '#ffe08a',
    portraitKind: 'linden',
    initials: 'OL',
    quote: 'I’ll keep going until every broken heart is whole again!',
    mapChatter: 'Oakhaven’s green hills remind me right of Motorville!',
    abilityName: 'Mornstar Dawn',
    abilityKind: 'aoe_blast',
    abilityPower: 98,
    abilityCooldown: 14,
    abilityDesc: 'Blazing wand starlight scorches every foe and mends 36 HP.',
    secondaryNote: 'Bonus heal: 36 HP',
  },
  {
    id: 'evan',
    name: 'King Evan',
    title: 'Dreamer of Evermore',
    era: 'revenant',
    rarity: 5,
    sign: 'planet',
    color: '#2f6ca8',
    accentColor: '#ffe69e',
    portraitKind: 'bramble',
    initials: 'EV',
    quote: 'We’ll build a kingdom where every heart can smile without fear!',
    mapChatter: 'A united realm starts with listening to every small town.',
    abilityName: 'Evermore Banner',
    abilityKind: 'shield_burst',
    abilityPower: 84,
    abilityCooldown: 15,
    abilityDesc: 'Royal shockwave strikes foes and shields the party for 6s.',
    secondaryNote: 'Party guard: 6s',
  },
  {
    id: 'astrid',
    name: 'Princess Astrid',
    title: 'Star of the Mirror Gate',
    era: 'movie_2019',
    rarity: 5,
    sign: 'star',
    color: '#8055ad',
    accentColor: '#f5d2ff',
    portraitKind: 'galewisp',
    initials: 'AS',
    quote: 'Even across two different worlds, a promise still shines bright.',
    mapChatter: 'I can feel Tokyo’s evening lights echoing right behind those clouds.',
    abilityName: 'Lake of Mirrors',
    abilityKind: 'mp_surge',
    abilityPower: 90,
    abilityCooldown: 14,
    abilityDesc: 'Twin starlight damages all foes and restores 48 MP.',
    secondaryNote: 'Restores 48 MP',
  },
  {
    id: 'rania',
    name: 'Queen Rania',
    title: 'Sovereign of Estabania',
    era: 'cross_worlds',
    rarity: 5,
    sign: 'moon',
    color: '#2c8f73',
    accentColor: '#b8ffe8',
    portraitKind: 'pebblefin',
    initials: 'RN',
    quote: 'Rise, Soul Divers! Our fellowship defends every timeline.',
    mapChatter: 'The sky-roads between Estabania and Oakhaven hum cleanly today.',
    abilityName: 'Soul Diver Accord',
    abilityKind: 'heal_party',
    abilityPower: 88,
    abilityCooldown: 14,
    abilityDesc: 'Restores 88 HP & 24 MP while washing nearby foes in moon-tide.',
    secondaryNote: 'Heals HP + MP',
  },

  // === ★4 EPIC COMPANIONS ===
  {
    id: 'drippy',
    name: 'Drippy',
    title: 'Lord High Lord of the Fairies',
    era: 'white_witch',
    rarity: 4,
    sign: 'sun',
    color: '#d99626',
    accentColor: '#fff0ad',
    portraitKind: 'pip',
    initials: 'DR',
    quote: 'Tidy work, mun! Let old Drippy light up the whole ruddy field!',
    mapChatter: 'Now don’t forget to stock up on pies before heading into battle, mun!',
    abilityName: 'Lantern Flare',
    abilityKind: 'aoe_blast',
    abilityPower: 74,
    abilityCooldown: 12,
    abilityDesc: 'Flashes his glowing nose lantern to dazzle and scorch every foe.',
  },
  {
    id: 'esther',
    name: 'Esther',
    title: 'Singer of the Heart',
    era: 'white_witch',
    rarity: 4,
    sign: 'moon',
    color: '#4e9654',
    accentColor: '#ccf7cf',
    portraitKind: 'pebblefin',
    initials: 'ES',
    quote: 'A gentle song can calm even the fiercest storm.',
    mapChatter: 'Hear the birds over the meadow? Every note sounds peaceful today.',
    abilityName: 'Harp Lullaby',
    abilityKind: 'heal_party',
    abilityPower: 76,
    abilityCooldown: 13,
    abilityDesc: 'Plays a soothing melody restoring 76 HP and calming enemies.',
  },
  {
    id: 'swaine',
    name: 'Swaine',
    title: 'Clever Trickster of Hamelin',
    era: 'white_witch',
    rarity: 4,
    sign: 'star',
    color: '#6b5a47',
    accentColor: '#f2dfb8',
    portraitKind: 'vesper',
    initials: 'SW',
    quote: 'Relax—I brought extra luck and a shiny new gadget.',
    mapChatter: 'Those brass viaducts in Hamelin still make a grand hideout.',
    abilityName: 'Tricksy Barrage',
    abilityKind: 'strike_barrage',
    abilityPower: 82,
    abilityCooldown: 11,
    abilityDesc: 'Fires 3 swift Star shots punching straight through foe armor.',
  },
  {
    id: 'roland',
    name: 'Roland',
    title: 'Visitor from Another Sky',
    era: 'revenant',
    rarity: 4,
    sign: 'planet',
    color: '#3f5670',
    accentColor: '#cfe4ff',
    portraitKind: 'vesper',
    initials: 'RO',
    quote: 'I’ll guard the front line so young Evan can chase his dream.',
    mapChatter: 'Keep your eyes on enemy telegraphs—clean timing wins wars.',
    abilityName: 'Two-Worlds Cleave',
    abilityKind: 'shield_burst',
    abilityPower: 76,
    abilityCooldown: 13,
    abilityDesc: 'Steadfast steel arc striking enemies and raising a 4.5s guard.',
  },
  {
    id: 'yu',
    name: 'Yu',
    title: 'Quiet Protector of Tokyo',
    era: 'movie_2019',
    rarity: 4,
    sign: 'star',
    color: '#5f69b0',
    accentColor: '#dfe3ff',
    portraitKind: 'linden',
    initials: 'YU',
    quote: 'No matter how far apart we are, I’ll find the way back to you.',
    mapChatter: 'Evermore’s sunsets feel warmer than any city skyline I knew.',
    abilityName: 'Mirror Leap',
    abilityKind: 'mp_surge',
    abilityPower: 72,
    abilityCooldown: 12,
    abilityDesc: 'Radiant dash bursts foes and restores 34 MP to Linden.',
  },
  {
    id: 'cluu',
    name: 'Cluu',
    title: 'Mascot of the Soul Divers',
    era: 'cross_worlds',
    rarity: 4,
    sign: 'moon',
    color: '#2e9e8e',
    accentColor: '#ccf7ef',
    portraitKind: 'pip',
    initials: 'CL',
    quote: 'Cluu’s cheering for you! Let’s make Estabania proud.',
    mapChatter: 'Watch for glinting stars along the coast—old travelers often leave keepsakes behind.',
    abilityName: 'Estabania Cheer',
    abilityKind: 'heal_party',
    abilityPower: 68,
    abilityCooldown: 12,
    abilityDesc: 'Restores 68 HP & 20 MP in a sparkling mint breeze.',
  },

  // === ★3 RARE ALLIES ===
  {
    id: 'marcassin',
    name: 'Marcassin',
    title: 'Prince of Hamelin',
    era: 'white_witch',
    rarity: 3,
    sign: 'star',
    color: '#735a9c',
    accentColor: '#e4d6ff',
    portraitKind: 'elder',
    initials: 'MA',
    quote: 'Knowledge shines brighter than iron or brass.',
    mapChatter: 'Old Horace’s riddles hide stronger spells than any vault.',
    abilityName: 'Astral Spark',
    abilityKind: 'aoe_blast',
    abilityPower: 58,
    abilityCooldown: 10,
    abilityDesc: 'Rings an arcane spark across nearby enemies.',
  },
  {
    id: 'tani',
    name: 'Tani',
    title: 'Skypirate Sharpshooter',
    era: 'revenant',
    rarity: 3,
    sign: 'sun',
    color: '#cc7431',
    accentColor: '#ffe0ba',
    portraitKind: 'bramble',
    initials: 'TA',
    quote: 'Bullseye from fifty paces—wind willing!',
    mapChatter: 'See that airship drifting over Hamelin? Brings back good memories.',
    abilityName: 'Skypirate Volley',
    abilityKind: 'strike_barrage',
    abilityPower: 62,
    abilityCooldown: 10,
    abilityDesc: 'Launches 2 crisp Sun arrows directly at the target.',
  },
  {
    id: 'lofty',
    name: 'Lofty',
    title: 'Kingmaker Sprite',
    era: 'revenant',
    rarity: 3,
    sign: 'planet',
    color: '#e0a938',
    accentColor: '#fff5c7',
    portraitKind: 'pip',
    initials: 'LO',
    quote: 'Proper kingmaker magic coming right up, aye!',
    mapChatter: 'A kingmaker’s best tool is a good snack and steady pals!',
    abilityName: 'Kingmaker Gust',
    abilityKind: 'shield_burst',
    abilityPower: 52,
    abilityCooldown: 11,
    abilityDesc: 'Puffs a warm gale dealing damage and shielding for 3.5s.',
  },
  {
    id: 'haru',
    name: 'Haru',
    title: 'Fierce Friend of Kotona',
    era: 'movie_2019',
    rarity: 3,
    sign: 'sun',
    color: '#b84232',
    accentColor: '#ffc9bd',
    portraitKind: 'bramble',
    initials: 'HA',
    quote: 'Stand back—nobody touches my friends!',
    mapChatter: 'Keep swinging strong and don’t let up once you build a combo!',
    abilityName: 'Blaze Charge',
    abilityKind: 'strike_barrage',
    abilityPower: 66,
    abilityCooldown: 10,
    abilityDesc: 'Swift twin embers strike your locked target hard.',
  },
  {
    id: 'kotona',
    name: 'Kotona',
    title: 'Light Between Two Worlds',
    era: 'movie_2019',
    rarity: 3,
    sign: 'moon',
    color: '#3f84a8',
    accentColor: '#cdeeff',
    portraitKind: 'galewisp',
    initials: 'KO',
    quote: 'Thank you for keeping both of our skies safe.',
    mapChatter: 'I love watching the paper lanterns glow over Oakhaven bridge.',
    abilityName: 'Gentle Dew',
    abilityKind: 'heal_party',
    abilityPower: 58,
    abilityCooldown: 11,
    abilityDesc: 'Mends 58 HP with cool twilight serenity.',
  },
  {
    id: 'swordsman',
    name: 'Estabania Vanguard',
    title: 'Guild Blade of Cross Worlds',
    era: 'cross_worlds',
    rarity: 3,
    sign: 'sun',
    color: '#2d7a64',
    accentColor: '#c2f2e4',
    portraitKind: 'vesper',
    initials: 'EV',
    quote: 'Guild formation ready—charge on your mark!',
    mapChatter: 'Solosseum trials are the quickest way to earn more Starlight Tickets.',
    abilityName: 'Vanguard Slash',
    abilityKind: 'aoe_blast',
    abilityPower: 60,
    abilityCooldown: 10,
    abilityDesc: 'Broad sunlit sweep cleaving nearby monsters.',
  },
];

export function getWishHeroById(id: string | null | undefined): WishHeroDef | undefined {
  if (!id) return undefined;
  return WISH_HEROES.find((h) => h.id === id);
}

export function getAllyEffectPower(basePower: number, awakeningRank = 0): number {
  const rank = Math.max(0, Math.min(MAX_AWAKENING, awakeningRank));
  return Math.round(basePower * (1 + rank * 0.18));
}

export interface WishPullResultItem {
  hero: WishHeroDef;
  isNew: boolean;
  newAwakening: number;
  duplicateGuilders: number;
}

export interface WishBatchResult {
  items: WishPullResultItem[];
  nextPityCount: number;
  nextRoster: Record<string, number>;
  bonusGuilders: number;
}

function pickFromPool(pool: WishHeroDef[], banner: WishBannerDef, rng: () => number): WishHeroDef {
  if (banner.featuredEra) {
    const featured = pool.filter((h) => h.era === banner.featuredEra);
    if (featured.length > 0 && rng() < 0.6) {
      return featured[Math.floor(rng() * featured.length)];
    }
  }
  return pool[Math.floor(rng() * pool.length)];
}

/**
 * Pure, deterministic-testable gacha pull engine with real pity (★5 guaranteed at 25),
 * guaranteed ★4+ inside every 10-pull, and automatic Duplicate Awakening bonuses.
 */
export function performWishPull(opts: {
  count: 1 | 10;
  bannerId: WishBannerId;
  currentPity: number;
  currentRoster: Record<string, number>;
  rng?: () => number;
}): WishBatchResult {
  const rng = opts.rng ?? Math.random;
  const banner = WISH_BANNERS.find((b) => b.id === opts.bannerId) ?? WISH_BANNERS[0];

  const pool5 = WISH_HEROES.filter((h) => h.rarity === 5);
  const pool4 = WISH_HEROES.filter((h) => h.rarity === 4);
  const pool3 = WISH_HEROES.filter((h) => h.rarity === 3);

  const nextRoster = { ...opts.currentRoster };
  let pity = opts.currentPity;
  let bonusGuilders = 0;
  const rawHeroes: WishHeroDef[] = [];

  for (let i = 0; i < opts.count; i++) {
    pity += 1;
    let rarity: WishRarity;

    if (pity >= WISH_PITY_LIMIT) {
      rarity = 5;
      pity = 0;
    } else {
      const roll = rng();
      if (roll < 0.06) {
        rarity = 5;
        pity = 0;
      } else if (roll < 0.34) {
        rarity = 4;
      } else {
        rarity = 3;
      }
    }

    const pool = rarity === 5 ? pool5 : rarity === 4 ? pool4 : pool3;
    rawHeroes.push(pickFromPool(pool, banner, rng));
  }

  // Guarantee at least one ★4 or ★5 on every 10-pull
  if (opts.count === 10 && !rawHeroes.some((h) => h.rarity >= 4)) {
    rawHeroes[rawHeroes.length - 1] = pickFromPool(pool4, banner, rng);
  }

  const items: WishPullResultItem[] = rawHeroes.map((hero) => {
    const ownedRank = nextRoster[hero.id];
    if (ownedRank === undefined) {
      nextRoster[hero.id] = 0;
      return { hero, isNew: true, newAwakening: 0, duplicateGuilders: 0 };
    }
    const nextRank = Math.min(MAX_AWAKENING, ownedRank + 1);
    nextRoster[hero.id] = nextRank;
    const dupGold = hero.rarity === 5 ? 90 : hero.rarity === 4 ? 45 : 25;
    bonusGuilders += dupGold;
    return { hero, isNew: false, newAwakening: nextRank, duplicateGuilders: dupGold };
  });

  return {
    items,
    nextPityCount: pity,
    nextRoster,
    bonusGuilders,
  };
}
