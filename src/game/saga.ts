import { SaveData } from './types';

/**
 * Living Narrative Saga & Content Update Registry.
 * Future story updates are added by appending a new book, chapter entry,
 * story thread reveal, or content update card below.
 */

export const SAGA_VERSION = 'v1.0';
export const SAGA_EDITION_LABEL = 'Books I–III Playable · Next Update: Yule Fjord';

export interface SagaChapterEntry {
  chapterId: number;
  title: string;
  region: string;
  virtueLabel: string;
  epigraph: string;
  activePrompt: string;
  clearedChronicle: string;
  sealedHint: string;
}

export interface SagaBook {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  summary: string;
  chapters: SagaChapterEntry[];
}

export interface StoryThread {
  id: string;
  title: string;
  question: string;
  entries: {
    unlockChapterId: number; // 0 = unlocked from the beginning (after prologue)
    text: string;
  }[];
}

export interface ContentUpdateEntry {
  version: string;
  id: string;
  title: string;
  realmName: string;
  status: 'playable' | 'upcoming';
  seasonLabel: string;
  teaser: string;
  highlights: string[];
}

export const SAGA_BOOKS: SagaBook[] = [
  {
    id: 'book_i',
    numeral: 'Book I',
    title: 'The Bell of Oakhaven',
    subtitle: 'Where a Quiet Wind Stole the Evening Chime',
    summary:
      'When the Great Bell above Oakhaven falls silent, Linden lifts the Heart Locket and sets out with Bramble, Pebblefin, and Galewisp to kindle warmth across the valley.',
    chapters: [
      {
        chapterId: 1,
        title: 'Whispering Meadow',
        region: 'Oakhaven Outskirts',
        virtueLabel: 'Courage',
        epigraph: '“Every brave road begins the moment a lantern meets tall grass.”',
        activePrompt:
          'Meet the restless Mossboar beyond the wooden gate and return Courage to the sunlit meadow.',
        clearedChronicle:
          'With Bramble’s oak blade beside him, Linden calmed the Hush-stricken Mossboar and gathered the first ember of Courage into the Locket. Outside the gate, dandelions turned toward the sun again.',
        sealedHint: 'Open the Great Atlas to begin your journey.',
      },
      {
        chapterId: 2,
        title: 'Lantern Bridge',
        region: 'Cerulean Crossing',
        virtueLabel: 'Kindness',
        epigraph: '“Hold your lamp steady—another traveler is walking through the dark.”',
        activePrompt:
          'Cross the river archway and restore the flickering lanterns guarded by Cinder Toad and Mist Moth.',
        clearedChronicle:
          'Warm amber light spilled across Cerulean Crossing once more. As Kindness settled into the Locket, the rushing water echoed a gentle lullaby carried from a mirrored kingdom far away.',
        sealedHint: 'Clear Whispering Meadow to mend the crossing.',
      },
      {
        chapterId: 3,
        title: 'Hollow Bell Shrine',
        region: 'Cedar Crown Ridge',
        virtueLabel: 'Belief',
        epigraph: '“A silenced bell does not forget its song; it only waits to be remembered.”',
        activePrompt:
          'Climb to Cedar Crown Ridge and offer Belief back to the sorrowful bellkeeper, Sir Vesper.',
        clearedChronicle:
          'Sir Vesper laid down his heavy clapper as laughter drifted up from Oakhaven. When the Great Bell finally rang, a second, fainter chime answered back from high above the northern clouds.',
        sealedHint: 'Mend Lantern Bridge to unlock the ridge path.',
      },
    ],
  },
  {
    id: 'book_ii',
    numeral: 'Book II',
    title: 'Across the Sunlit Sea',
    subtitle: 'Caravans, Coral Piers & Clockwork Skies',
    summary:
      'Following the answering chime beyond the valley, Linden charts a course across golden sands, turquoise lagoons, and sky-high brass viaducts.',
    chapters: [
      {
        chapterId: 4,
        title: 'Sunlit Oasis Terrace',
        region: 'Al Mamoon Sands',
        virtueLabel: 'Enthusiasm',
        epigraph: '“Even in the noon glare, a singing fountain keeps the whole caravan alive.”',
        activePrompt:
          'Calm the spice-puffing Saffron Toad and wandering Sandhorn Boar beside Al Mamoon’s fountain.',
        clearedChronicle:
          'Cool turquoise water rippled through the sandstone terrace again, and the market traders strung golden lanterns overhead to celebrate the return of Enthusiasm.',
        sealedHint: 'Ring the Hollow Bell in Book I to chart southern seas.',
      },
      {
        chapterId: 5,
        title: 'Coral Pier Lagoon',
        region: 'Castaway Cove',
        virtueLabel: 'Restraint',
        epigraph: '“The tide knows both when to rush forward and when to rest upon the shore.”',
        activePrompt:
          'Quiet the harbor squall stirring above Castaway Cove’s coral pier.',
        clearedChronicle:
          'Mist Moths retreated into the sea breeze, and the painted fishing boats rocked softly in harmony. Restoring Restraint opened the compass bearing toward the autumn sky-gate.',
        sealedHint: 'Visit Al Mamoon Sands to follow the salt wind.',
      },
      {
        chapterId: 6,
        title: 'Clockwork Sky Terrace',
        region: 'Hamelin Highlands',
        virtueLabel: 'Ambition',
        epigraph: '“Lift your compass above the soot and dare to draw a brighter sky.”',
        activePrompt:
          'Face Aurelius Vesper beneath the soaring airships of Hamelin’s brass terrace.',
        clearedChronicle:
          'Gears spun in calm golden rhythm as Aurelius Vesper bowed and unsealed the upper sky-gate. Through the parted clouds, faint northern lights pulsed over Yule Fjord.',
        sealedHint: 'Quiet the tide at Castaway Cove to ascend the terrace.',
      },
    ],
  },
  {
    id: 'book_iii',
    numeral: 'Book III',
    title: 'Echoes of the Mirror Sky',
    subtitle: 'Kindred Kingdoms Across Every Tale',
    summary:
      'Beyond the sky-gate, echoes of heroes from Ding Dong Dell, Evermore, Tokyo, and Estabania gather beneath one shared starlight.',
    chapters: [
      {
        chapterId: 7,
        title: 'Ding Dong Dell Courtyard',
        region: 'Revenant Kingdom · Evermore',
        virtueLabel: 'Confidence',
        epigraph: '“A young king’s dream and an old cat’s hearth beat beneath the very same banner.”',
        activePrompt:
          'Spar across the sunlit royal courtyard where Ding Dong Dell and Evermore meet.',
        clearedChronicle:
          'Cherry blossoms floated over the restored banners as the royal guards saluted Linden. Even the quiet bridge felt proud with renewed Confidence.',
        sealedHint: 'Complete Book II or explore the royal gate on the Great Atlas.',
      },
      {
        chapterId: 8,
        title: 'Evermore Mirror Gate',
        region: 'Twin Worlds',
        virtueLabel: 'Love',
        epigraph: '“When two skies share one lake, courage shines on both sides at once.”',
        activePrompt:
          'Disperse the twilight veil guarding the Mirror Gate between Evermore and Tokyo.',
        clearedChronicle:
          'The Lake of Mirrors gleamed like spun glass, carrying smiles between Kotona, Yu, Haru, and Princess Astrid as the starlight of Love warmed both worlds.',
        sealedHint: 'Restore the banners of Ding Dong Dell Courtyard.',
      },
      {
        chapterId: 9,
        title: 'Estabania Heartlands',
        region: 'Cross Worlds · Soul Divers',
        virtueLabel: 'Fellowship',
        epigraph: '“No chronicle is written alone—every friend adds a bright page.”',
        activePrompt:
          'Stand the Soul Diver trial before the Estabania Vanguard at the royal guild gate.',
        clearedChronicle:
          'Cheers echoed from Motorville to Estabania as the Vanguard lowered its blade. Every bell across the known realms answered together—waking the distant northern aurora for the next chapter.',
        sealedHint: 'Clear Evermore Mirror Gate to answer Cluu’s invitation.',
      },
    ],
  },
];

export const STORY_THREADS: StoryThread[] = [
  {
    id: 'silent_bell',
    title: 'The Silent Bell & Sir Vesper',
    question: 'Why did the bellkeeper of Oakhaven seal away the evening chime?',
    entries: [
      {
        unlockChapterId: 0,
        text: 'When the Hush rolled down Cedar Crown Ridge, the Great Bell stopped mid-swing—and the warmth drained from Oakhaven’s hearths.',
      },
      {
        unlockChapterId: 3,
        text: 'Sir Vesper was not cruel, only brokenhearted—convinced the valley had forgotten how to listen. Restoring Belief woke an answering echo from far above the clouds.',
      },
      {
        unlockChapterId: 6,
        text: 'In Hamelin, Aurelius Vesper revealed a matching clockwork cadence. Someone—or something—high above the Ivory Tower keeps the twin bells linked.',
      },
    ],
  },
  {
    id: 'twin_worlds',
    title: 'The Twin Worlds Covenant',
    question: 'What connects Oakhaven to Ding Dong Dell, Evermore, and Tokyo?',
    entries: [
      {
        unlockChapterId: 0,
        text: 'Elder Mara’s grimoire speaks of mirrored worlds sharing one sky, where healing a sorrow here eases a soulmate’s burden across the veil.',
      },
      {
        unlockChapterId: 2,
        text: 'Along Cerulean Crossing, the river hummed the exact lullaby sung along Evermore’s lantern bridges.',
      },
      {
        unlockChapterId: 8,
        text: 'Standing before the Mirror Gate confirmed it: every realm—from Oliver’s journey to Yu’s and Cluu’s—anchors one great tapestry of starlight.',
      },
    ],
  },
  {
    id: 'apprentice_locket',
    title: 'The Wandering Apprentice’s Locket',
    question: 'Why does the brass Heart Locket glow brighter with every virtue restored?',
    entries: [
      {
        unlockChapterId: 0,
        text: 'Linden’s cedar wand and brass locket hold space for the Eight Virtues, allowing spells traced by hand to stir sleeping hearts.',
      },
      {
        unlockChapterId: 5,
        text: 'By Castaway Cove, the locket began humming on its own—pointing like a compass needle toward the northern aurora of Yule Fjord.',
      },
      {
        unlockChapterId: 9,
        text: 'Now brimming with fellowship across nine chapters, the locket resonates softly with a hidden seal etched into the base of the Ivory Tower.',
      },
    ],
  },
];

export const CONTENT_ROADMAP: ContentUpdateEntry[] = [
  {
    version: 'v1.0',
    id: 'oakhaven_and_realms',
    title: 'The Bell of Oakhaven & Twin Realms',
    realmName: 'Oakhaven · Al Mamoon · Castaway Cove · Hamelin · Evermore',
    status: 'playable',
    seasonLabel: 'Available Now',
    teaser:
      'Experience the full 9-chapter opening saga, DS-style rune drawing, walkable towns, hands-on cauldron stirring, and the complete Wizard’s Companion.',
    highlights: [
      'Books I–III (9 playable story chapters & 3 Solosseum trials)',
      'Animated opening prologue with live voice blips & auto-play',
      'Mouse & touch spell rune drawing inside combat and exploration',
    ],
  },
  {
    version: 'v1.1',
    id: 'yule_fjord',
    title: 'Book IV: Hearths Beneath the Aurora',
    realmName: 'Yule Fjord',
    status: 'upcoming',
    seasonLabel: 'Next Content Update',
    teaser:
      'Sail north into the lantern-lit winter fjords where the Tomte folk guard a hearth-fire that never freezes—and uncover who muted the Great Bell.',
    highlights: [
      'Snowy pine village hub with hearth-side crafting & winter treats',
      'New frost-attuned familiars and Ice Rune tracings',
      'Story arc continuing Sir Vesper’s northern melody',
    ],
  },
  {
    version: 'v1.2',
    id: 'ivory_tower',
    title: 'Book V: The Frozen Timepiece',
    realmName: 'The Ivory Tower',
    status: 'upcoming',
    seasonLabel: 'Planned Expansion',
    teaser:
      'Ascend past cloud banks into the gleaming marble spire where Queen Cassiopeia’s stopped clock holds the secret behind the Twin Worlds.',
    highlights: [
      'Sky-spire multi-floor exploration with hidden Horace riddles',
      'New Star & Planet secret spells added to the Companion',
      'Dramatic finale linking both echoing bells',
    ],
  },
  {
    version: 'v1.3',
    id: 'perdida_ridge',
    title: 'Book VI: Horn of the Wizard King',
    realmName: 'Perdida Ridge',
    status: 'upcoming',
    seasonLabel: 'Future Chapter',
    teaser:
      'Walk ancient wind-carved terraces overlooking the clouds to wake the lost horn and unite every kindred hero in one grand chorus.',
    highlights: [
      'High-altitude ruin exploration & cooperative relay trials',
      'Final Relic crafts & evolved legendary companion forms',
      'Epilogue chronicle pages expanding the living saga',
    ],
  },
];

export interface SagaProgressSummary {
  totalChapters: number;
  clearedCount: number;
  completionPct: number;
  currentBook: SagaBook;
  currentChapter: SagaChapterEntry | null;
  allPlayableCleared: boolean;
}

/**
 * Pure helper computing current saga position for UI headers, the Companion Chronicle,
 * and Title Screen progress teasers.
 */
export function getSagaProgress(save: Pick<SaveData, 'clearedChapters'>): SagaProgressSummary {
  const clearedSet = new Set(save.clearedChapters);
  const flat: { book: SagaBook; chapter: SagaChapterEntry }[] = [];

  for (const book of SAGA_BOOKS) {
    for (const chapter of book.chapters) {
      flat.push({ book, chapter });
    }
  }

  const totalChapters = flat.length;
  const clearedCount = flat.filter((entry) => clearedSet.has(entry.chapter.chapterId)).length;
  const next = flat.find((entry) => !clearedSet.has(entry.chapter.chapterId)) ?? null;
  const lastEntry = flat[flat.length - 1];

  return {
    totalChapters,
    clearedCount,
    completionPct: totalChapters === 0 ? 0 : Math.round((clearedCount / totalChapters) * 100),
    currentBook: next ? next.book : lastEntry.book,
    currentChapter: next ? next.chapter : null,
    allPlayableCleared: next === null,
  };
}
