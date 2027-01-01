export type TutorialId =
  | 'map'
  | 'battle'
  | 'companion'
  | 'kingdom'
  | 'bloomwalker'
  | 'town'
  | 'explore'
  | 'shrine';

export type TutorialDiagramKind = 'sign_triangle' | 'heart_flow' | 'none';

export interface TutorialStepDef {
  heading: string;
  body: string;
  controlHint?: string;
}

export interface TutorialGuideDef {
  id: TutorialId;
  chapterTag: string;
  title: string;
  pipIntro: string;
  diagram?: TutorialDiagramKind;
  steps: TutorialStepDef[];
  proTip: string;
}

export const TUTORIAL_ORDER: TutorialId[] = [
  'map',
  'battle',
  'companion',
  'town',
  'kingdom',
  'bloomwalker',
  'explore',
  'shrine',
];

export const TUTORIAL_GUIDES: Record<TutorialId, TutorialGuideDef> = {
  map: {
    id: 'map',
    chapterTag: 'First Steps',
    title: 'Finding Your Way Across Oakhaven Valley',
    pipIntro:
      'Welcome to The Second Country, mun! Everything wakes up gently as you heal the valley—so start with the glowing red pin right on the map.',
    diagram: 'heart_flow',
    steps: [
      {
        heading: 'Follow the Glowing Chapter Pin',
        body: 'Click Whispering Meadow (Ch. 1) on the painted map to begin. Each chapter restores a stolen Virtue—like Courage or Kindness—to a neighbor whose heart went gray under Vesper’s Hush.',
        controlHint: 'Click Pin → Travel & Battle',
      },
      {
        heading: 'New Systems Open as the Story Grows',
        body: 'Clearing Chapter 1 reopens Oakhaven Square, New Oakhaven Kingdom, Hearthstrider’s Walking House, Alchemy, and Rune Exploration. Chapter 2 awakens the Starlight Shrine, and Chapter 3 lifts the mist over the Great Atlas.',
        controlHint: 'Top Bar · Locked items show their Chapter',
      },
      {
        heading: 'Feed Familiars & Grab Sparkles',
        body: 'Keep an eye out for twinkling stars on the map—click them for free coins and alchemy goods! Use the Party Camp tab on the right to feed your familiars their favorite treats for permanent stat boosts.',
        controlHint: 'Sparkles = Forage · Party Camp = Treats',
      },
    ],
    proTip:
      'Ever feel turned around? Tap the Book button anytime—Pip’s Field Guide keeps every rule right inside your Wizard’s Companion.',
  },

  battle: {
    id: 'battle',
    chapterTag: 'Field Combat',
    title: 'Real-Time Battles, Guards & Astral Signs',
    pipIntro:
      'Don’t freeze up when a grumpy beast charges, mun! You’re nimble on yer feet—dodge, swap familiars, and watch for that cheeky “!” warning before a big swing.',
    diagram: 'sign_triangle',
    steps: [
      {
        heading: 'Move, Strike & Watch Stamina',
        body: 'Steer around the meadow freely with WASD or Arrow keys. Press 1 for quick attacks, Shift to dash, and F to swap between Linden, Bramble, Pebblefin, and Galewisp whenever a familiar’s stamina bar dips low.',
        controlHint: 'WASD Move · 1 Attack · Shift Dash · F Switch',
      },
      {
        heading: 'Play the Sun > Moon > Star Triangle',
        body: 'Sun beats Moon, Moon beats Star, and Star beats Sun for bonus damage! Planet stays balanced against all three. Matching the right familiar turns tough fights breezy.',
        controlHint: 'Sun > Moon > Star > Sun',
      },
      {
        heading: 'Time Your Guard for a “Nice!” Chime',
        body: 'When an enemy glows or flashes a warning ring, hold Space right before impact. A clean timed block softens the blow and shakes loose floating golden, green, or blue Glim orbs!',
        controlHint: 'Space Guard · Grab Glims to Heal & Burst',
      },
      {
        heading: 'Cast Spells, Runes & Assist Allies',
        body: 'Spend MP on Skills (2 or 4/5/6) or press C to draw a spell rune directly with your mouse or finger—cleaner strokes hit harder. Press 3 for Items, T to tame softened foes, and H for a Starlight Ally assist.',
        controlHint: 'C Draw Rune · 3 Items · T Tame',
      },
    ],
    proTip:
      'Golden Glims supercharge your Miracle burst! Dash right through them to unleash a party-wide finisher that restores warmth.',
  },

  companion: {
    id: 'companion',
    chapterTag: 'Your Grimoire',
    title: 'Reading The Wizard’s Companion',
    pipIntro:
      'This leather-bound book was handed down from the old sages! Think of it as yer satchel, encyclopedia, heart-chart, and recipe book all stitched together.',
    diagram: 'heart_flow',
    steps: [
      {
        heading: 'Chronicle & Story So Far',
        body: 'Track which book and chapter you’re on, see the live sum of every stat blessing from your gear, kingdom, and walking house, and peek ahead at the living saga roadmap.',
        controlHint: 'Tab: Chronicle · Story So Far',
      },
      {
        heading: 'The Heart Locket & Eight Virtues',
        body: 'When Vesper’s Hush steals someone’s Courage or Belief, they grow Brokenhearted. Use Take Heart to borrow spare virtue from a generous villager, then Give Heart to mend the one in need.',
        controlHint: 'Tab: Heart Locket · 8 Virtues',
      },
      {
        heading: 'Spells, Alchemy & Horace’s Riddles',
        body: 'Practice drawing rune gestures inside Spells & Runes, stir fresh remedies in the Alchemy cauldron after Chapter 1, claim Merit Stamps at Swift Solutions, and answer Horace’s riddles for secret spells.',
        controlHint: 'Practice Runes & Stirring Risk-Free',
      },
    ],
    proTip:
      'Open the Field Guide tab inside this book anytime to review diagrams or replay any of Pip’s walkthroughs.',
  },

  kingdom: {
    id: 'kingdom',
    chapterTag: 'Revenant Kingdom',
    title: 'Building New Oakhaven & Life Jobs',
    pipIntro:
      'A proper hero needs a cozy town at their back! Build workshops across the terraced hillside, assign residents to run them, and master craft jobs right alongside them.',
    steps: [
      {
        heading: 'Construct & Upgrade 6 Terraced Plots',
        body: 'Pick any plot on the hillside—from the Guild Hall to the Bakery, Lumber Mill, Quarry, Herb Garden, or Apothecary. Each upgrade raises passive Kingsguilders (KG) income and party bonuses.',
        controlHint: 'Click Plot → Build / Upgrade',
      },
      {
        heading: 'Assign Resident Stewards',
        body: 'Every building produces faster when a villager or summoned Starlight Ally minds the counter! Residents with matching specialties boost yields even further.',
        controlHint: 'Assign Steward → Faster Harvest',
      },
      {
        heading: 'Practice 6 Life Jobs (Fledgling → Master)',
        body: 'Switch to the Life Jobs tab to chop timber, mine stone, farm herbs, brew tonics, bake treats, or weave flora. Ranking up permanently boosts Linden’s Attack, Defense, Magic, and Max HP in battle.',
        controlHint: 'Collect Coffers · Enact Realm Decrees',
      },
    ],
    proTip:
      'All upgrades and Life Job ranks carry directly into real-time combat—check “Active Party Blessings” in the Companion to see them add up.',
  },

  bloomwalker: {
    id: 'bloomwalker',
    chapterTag: 'Bloomwalker Grove',
    title: 'Hearthstrider, Your Walking Sanctuary',
    pipIntro:
      'Hearthstrider’s a cottage on wooden legs that chases away ash blight! Take a gentle step to gather Bloom Dew, wake sleepy Higgledy spirits, and tend your cozy indoor workshop.',
    steps: [
      {
        heading: 'Walk Forward & Gather Bloom Dew',
        body: 'Tap Walk Forward outside to make Hearthstrider stride through the mist. Every step awards Bloom Dew (and bonus herbs every other stride) for purifying the surrounding grove.',
        controlHint: 'Grove Outside · Walk Forward (+1 Dew)',
      },
      {
        heading: 'Purify Blight & Wake 6 Higgledies',
        body: 'Click dimmed blight patches to spend Bloom Dew and burst them into wildflowers! Each awakened Higgledy permanently increases your kingdom’s income, happiness, and combat Magic & HP.',
        controlHint: 'Click Blight Patch → Bloom & Rewards',
      },
      {
        heading: 'Step Inside the Pocket Cottage',
        body: 'Switch to Inside House to tend your skylight garden (Plant → Water → Ripen → Harvest), simmer cozy hearth meals for happiness and Chef XP, weave cloth on the loom, or jump straight to Alchemy.',
        controlHint: 'Inside House · Garden · Stove · Loom',
      },
    ],
    proTip:
      'Woven cloth and extra herbs from Hearthstrider feed right into New Oakhaven’s higher-tier building upgrades!',
  },

  town: {
    id: 'town',
    chapterTag: 'Town Life',
    title: 'Exploring Oakhaven Square',
    pipIntro:
      'After the first ember returns, the town lamps flicker back to life! Click any glowing lantern pin around the cobblestone square to gear up, rest, or visit wandering guests.',
    steps: [
      {
        heading: 'Bakery, Hootique & Relics',
        body: 'Spend Guilders (G) at the Bakery & Hootique on sandwiches, genus-favorite treats for your familiars, alchemy supplies, and stronger weapons, armor, or charms.',
        controlHint: 'Click Shop & Gear Pins',
      },
      {
        heading: 'Rest at The Green Dragon Inn',
        body: 'Stopping by the inn calms your familiars’ fullness so they can enjoy even more stat-boosting treats on the road, and lets you listen in on cozy fireside banter.',
        controlHint: 'Rest = Clears Familiar Fullness',
      },
      {
        heading: 'Visiting Guests & Solosseum Trials',
        body: 'Meet travelers from across the wider Second Country for one-time welcome gifts. Once Chapter 2 opens the Solosseum Gate, test your mettle in wave trials for rare rewards.',
        controlHint: 'Guests = Free Gifts · Solosseum = Ch. 2+',
      },
    ],
    proTip:
      'Always check the Hootique before a boss chapter—one new charm or wand can swing a tough duel in seconds.',
  },

  explore: {
    id: 'explore',
    chapterTag: 'Touch & Cast',
    title: 'Exploration & Hand-Drawn Spell Runes',
    pipIntro:
      'Just like the old pocket grimoires, some secrets only answer a steady hand! Follow shimmering hotspots across painted scenes and trace their rune right with your mouse or finger.',
    steps: [
      {
        heading: 'Scan for Hidden Shimmers',
        body: 'Move your eyes over lanterns, moss stones, and bridges to spot glowing interaction icons. Each hotspot hides guilders, rare ingredients, or a bonus Starlight Ticket.',
        controlHint: 'Click Glowing Hotspot',
      },
      {
        heading: 'Trace the Rune in One Clean Stroke',
        body: 'Follow the pale dotted guide on the parchment slate using your mouse or touchscreen. Smooth, accurate strokes earn a BRILLIANT rating and extra bonus Guilders!',
        controlHint: 'Hold & Drag Along Guide Lines',
      },
    ],
    proTip:
      'The exact same runes work during combat when you press C—mastering them here makes battle casting feel effortless.',
  },

  shrine: {
    id: 'shrine',
    chapterTag: 'Starlight Shrine',
    title: 'Summoning Allies Across Realms',
    pipIntro:
      'Stories travel far beyond Oakhaven, mun! Spend Starlight Tickets at the Shrine to call legends from across the Second Country to fight at your side and mind your kingdom.',
    steps: [
      {
        heading: 'Choose a Banner & Make a Wish',
        body: 'Spend 1 or 10 Starlight Tickets earned from chapters, exploration, and Horace’s riddles. A built-in pity guarantee ensures a 5-Star legend answers your call over time.',
        controlHint: 'Wish ×1 or ×10 · Guaranteed Pity',
      },
      {
        heading: 'Double Duty: Battle Assist & Kingdom Steward',
        body: 'Equip your favorite summoned ally to press H for their signature strike or heal during combat! Every hero you summon also moves into New Oakhaven as a building steward.',
        controlHint: 'Battle Key H · Passive Kingdom Boost',
      },
      {
        heading: 'Duplicates Awaken Strength',
        body: 'Pulling an ally who already joined raises their Awakening rank (up to +5), boosting their battle effect and granting bonus Guilders.',
        controlHint: 'Up to +5 Awakening Power',
      },
    ],
    proTip:
      'Even without spending tickets, story chapters, riddles, and exploration spots award a steady stream of free wishes.',
  },
};

export function hasSeenTutorial(seenTutorials: string[], id: TutorialId): boolean {
  return seenTutorials.includes(id);
}

export function markTutorialSeen(seenTutorials: string[], id: TutorialId): string[] {
  return seenTutorials.includes(id) ? seenTutorials : [...seenTutorials, id];
}
