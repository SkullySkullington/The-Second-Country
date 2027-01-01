import { SaveData } from './types';

/**
 * Story-Gated Progression & Unlock Registry for The Second Country.
 * Players begin intimately in Oakhaven Valley with Chapter 1, then unlock
 * town features, alchemy, the Starlight Shrine, the Great Atlas, and
 * cross-era chapters naturally as the narrative unfolds.
 */

export interface UnlockedFeatures {
  town: boolean; // Ch. 1 cleared -> Oakhaven Square (Bakery, Inn, Armory)
  kingdom: boolean; // Ch. 1 cleared -> New Oakhaven Kingdom Builder & Life Jobs
  bloomwalker: boolean; // Ch. 1 cleared -> Hearthstrider Walking House Sanctuary
  explore: boolean; // Ch. 1 cleared -> Explore & Cast rune hunting
  alchemy: boolean; // Ch. 1 cleared -> Cauldron & Swift Solutions
  swift: boolean; // Ch. 1 cleared -> Errand board
  shrine: boolean; // Ch. 2 cleared -> Starlight Shrine (echo summoning)
  trials: boolean; // Ch. 2 cleared -> Solosseum wave trials
  atlas: boolean; // Ch. 3 cleared -> Full Great Atlas & Book II (Ch. 4–6)
  realms: boolean; // Ch. 3 cleared -> Realms & Sages encyclopedia
  tales: boolean; // Ch. 3 cleared -> Tales & Horace riddles
  mirrorArc: boolean; // Ch. 6 cleared -> Book III (Ch. 7–9 crossover arc)
}

export interface ChapterUnlockMilestone {
  chapterId: number;
  title: string;
  headline: string;
  description: string;
  unlockedLabels: string[];
  bonusTickets?: number;
}

export const CHAPTER_UNLOCK_MILESTONES: Record<number, ChapterUnlockMilestone> = {
  1: {
    chapterId: 1,
    title: 'Whispering Meadow',
    headline: 'Oakhaven Awakens',
    description:
      'Returning Courage to the meadow rekindles the village lanterns. New Oakhaven’s terraced kingdom, your Walking House sanctuary, alchemy cauldron, and errand board are now open.',
    unlockedLabels: [
      'New Oakhaven Kingdom & Life Jobs',
      'Hearthstrider Walking House (Bloomwalker)',
      'Oakhaven Square, Explore & Alchemy',
      'Chapter 2 · Lantern Bridge',
    ],
  },
  2: {
    chapterId: 2,
    title: 'Lantern Bridge',
    headline: 'The Starlight Shrine Stirs',
    description:
      'As Kindness warms Cerulean Crossing, an echoing lullaby awakens the hilltop shrine and opens the Solosseum gates.',
    unlockedLabels: [
      'Starlight Shrine (Echo Summoning)',
      'Solosseum Trials',
      'Chapter 3 · Hollow Bell Shrine',
    ],
    bonusTickets: 5,
  },
  3: {
    chapterId: 3,
    title: 'Hollow Bell Shrine',
    headline: 'Beyond the Valley Mist',
    description:
      'The Great Bell rings across the clouds for the first time in years—opening the Great Atlas, Book II, and the full Wizard’s Companion.',
    unlockedLabels: [
      'The Great Atlas & Book II (Ch. 4–6)',
      'Realms & Sages Codex',
      'Tales & Horace’s Riddles',
    ],
  },
  6: {
    chapterId: 6,
    title: 'Clockwork Sky Terrace',
    headline: 'The Mirror Sky Opens',
    description:
      'Hamelin’s brass sky-gate parts to reveal the mirrored kingdoms beyond the clouds. Book III awaits.',
    unlockedLabels: [
      'Book III · Mirror Sky (Ch. 7–9)',
      'Ding Dong Dell, Evermore & Estabania',
    ],
  },
};

export function getUnlockedFeatures(save: Pick<SaveData, 'clearedChapters'>): UnlockedFeatures {
  const cleared = new Set(save.clearedChapters);
  const ch1 = cleared.has(1);
  const ch2 = cleared.has(2);
  const ch3 = cleared.has(3);
  const ch6 = cleared.has(6);

  return {
    town: ch1,
    kingdom: ch1,
    bloomwalker: ch1,
    explore: ch1,
    alchemy: ch1,
    swift: ch1,
    shrine: ch2,
    trials: ch2,
    atlas: ch3,
    realms: ch3,
    tales: ch3,
    mirrorArc: ch6,
  };
}

/**
 * Determines whether a specific story chapter is unlocked for entry.
 * Ch. 1 is always playable; each subsequent chapter unlocks after clearing the previous one.
 */
export function isChapterUnlocked(
  chapterId: number,
  save: Pick<SaveData, 'clearedChapters'>
): boolean {
  if (chapterId <= 1) return true;
  return save.clearedChapters.includes(chapterId - 1);
}

export function getChapterUnlockRequirementLabel(chapterId: number): string {
  if (chapterId <= 1) return '';
  return `Clear Ch. ${chapterId - 1} to unlock`;
}

/**
 * Returns the next single-sentence narrative goal shown gently on the map.
 */
export function getNextObjectiveLabel(save: Pick<SaveData, 'clearedChapters'>): string {
  const cleared = new Set(save.clearedChapters);
  if (!cleared.has(1)) return 'Restore Courage in Whispering Meadow';
  if (!cleared.has(2)) return 'Mend the lanterns on Cerulean Crossing';
  if (!cleared.has(3)) return 'Ring the Hollow Bell atop Cedar Crown Ridge';
  if (!cleared.has(4)) return 'Journey south to Al Mamoon’s sunlit oasis';
  if (!cleared.has(5)) return 'Quiet the harbor squall at Castaway Cove';
  if (!cleared.has(6)) return 'Ascend Hamelin’s Clockwork Sky Terrace';
  if (!cleared.has(7)) return 'Answer the royal summons at Ding Dong Dell';
  if (!cleared.has(8)) return 'Unseal the Evermore Mirror Gate';
  if (!cleared.has(9)) return 'Stand trial in the Estabania Heartlands';
  return 'All playable chapters cleared · Awaiting Book IV';
}
