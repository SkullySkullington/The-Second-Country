export type UniverseEra =
  | 'white_witch'
  | 'revenant'
  | 'movie_2019'
  | 'cross_worlds';

export interface EraMeta {
  id: UniverseEra;
  label: string;
  shortLabel: string;
  year: string;
  color: string;
  accentBg: string;
  summary: string;
}

export interface UniverseCharacterDef {
  id: string;
  name: string;
  title: string;
  era: UniverseEra;
  role: 'Hero' | 'Companion' | 'Party' | 'Royalty' | 'Sage' | 'Antagonist' | 'Guide';
  origin: string;
  weaponOrGift: string;
  soulmateNote?: string;
  quote: string;
  bio: string;
  color: string;
  guestGift?: { guilders: number; itemId: string; qty: number; greeting: string };
}

export interface UniverseLocationDef {
  id: string;
  name: string;
  era: UniverseEra;
  kind: 'Kingdom' | 'City' | 'Capital' | 'Village' | 'Sanctum' | 'Parallel Earth' | 'Wilds';
  atlasX: number;
  atlasY: number;
  residents: string[];
  parallelLink?: string;
  description: string;
  signatureTrait: string;
  color: string;
  linkedChapterId?: number;
}

export const UNIVERSE_ERAS: EraMeta[] = [
  {
    id: 'white_witch',
    label: 'Wrath of the White Witch',
    shortLabel: 'White Witch',
    year: '2010–2013',
    color: '#c87228',
    accentBg: '#fff1de',
    summary:
      'Includes Dominion of the Dark Djinn (DS) & Wrath of the White Witch — Oliver’s heartfelt journey with Drippy to mend broken hearts across the Another World.',
  },
  {
    id: 'revenant',
    label: 'Ni no Kuni II: Revenant Kingdom',
    shortLabel: 'Revenant Kingdom',
    year: '2018',
    color: '#2e6da4',
    accentBg: '#e8f3fc',
    summary:
      'Centuries later, young King Evan and visitor Roland unite Ding Dong Dell, Goldpaw, Hydropolis, and Broadleaf beneath the banner of Evermore.',
  },
  {
    id: 'movie_2019',
    label: 'Ni no Kuni (Animated Film)',
    shortLabel: '2019 Movie',
    year: '2019',
    color: '#7c52a3',
    accentBg: '#f3ebfc',
    summary:
      'High school friends Yu and Haru slip between Tokyo and the kingdom of Evermore to protect Kotona and her mirror-world soulmate, Princess Astrid.',
  },
  {
    id: 'cross_worlds',
    label: 'Ni no Kuni: Cross Worlds',
    shortLabel: 'Cross Worlds',
    year: '2021',
    color: '#2b8a6b',
    accentBg: '#e4f7f0',
    summary:
      'Soul Divers arrive inside a virtual mirror of the Another World alongside Cluu and Queen Rania to rebuild the fallen kingdom of Evermore and protect Estabania.',
  },
];

export const UNIVERSE_ERA_MAP: Record<UniverseEra, EraMeta> = UNIVERSE_ERAS.reduce(
  (acc, e) => {
    acc[e.id] = e;
    return acc;
  },
  {} as Record<UniverseEra, EraMeta>
);

export const UNIVERSE_CHARACTERS: UniverseCharacterDef[] = [
  // --- WRATH OF THE WHITE WITCH / DARK DJINN ---
  {
    id: 'oliver',
    name: 'Oliver',
    title: 'Pure-Hearted Apprentice',
    era: 'white_witch',
    role: 'Hero',
    origin: 'Motorville',
    weaponOrGift: 'Mornstar Wand & Wizard’s Companion',
    soulmateNote: 'Linked with the purity of heart bridging Motorville and the Another World.',
    quote: 'I’ll keep going until every broken heart is whole again!',
    bio: 'A kind 13-year-old boy from Motorville who enters the Another World with Drippy to find hope after losing his mother, Allie.',
    color: '#cf5a32',
    guestGift: {
      guilders: 80,
      itemId: 'meadow_sandwich',
      qty: 2,
      greeting:
        'Gosh, Oakhaven reminds me of Motorville’s hills! Take a couple of sandwiches — Drippy insists they’re proper tidy for the road.',
    },
  },
  {
    id: 'drippy',
    name: 'Drippy',
    title: 'Lord High Lord of the Fairies',
    era: 'white_witch',
    role: 'Companion',
    origin: 'Fairyground',
    weaponOrGift: 'Nose Lantern & Tear of Hope',
    soulmateNote: 'Curse-doll form in Motorville awakened by Oliver’s heartfelt tears.',
    quote: 'Now listen up, mun — cryin’ ain’t gonna mend a single soul!',
    bio: 'A warm-hearted, straight-talking fairy steward whose glowing lantern lights Oliver’s path across sea, sand, and sky.',
    color: '#d99a26',
  },
  {
    id: 'esther',
    name: 'Esther',
    title: 'Singer of the Heart',
    era: 'white_witch',
    role: 'Party',
    origin: 'Al Mamoon',
    weaponOrGift: 'Magical Harp & Serenade',
    soulmateNote: 'Soulmate to Myrtle in Motorville; daughter of Great Sage Alicia.',
    quote: 'When a melody reaches a creature’s heart, it listens.',
    bio: 'A compassionate young musician who uses her harp to calm unruly monsters and invite them to join the party as familiars.',
    color: '#5fa34e',
  },
  {
    id: 'swaine',
    name: 'Swaine',
    title: 'Clever Trickster of Hamelin',
    era: 'white_witch',
    role: 'Party',
    origin: 'Hamelin',
    weaponOrGift: 'Tricksy Shot & Mugshot',
    soulmateNote: 'Brother to Prince Marcassin, once known as Gascon.',
    quote: 'Don’t worry about the odds — I brought my own lockpicks.',
    bio: 'A witty, worldly rogue who protects his friends with clever gadgets, ranged shots, and unexpected loyalty.',
    color: '#6b5b47',
  },
  {
    id: 'marcassin',
    name: 'Marcassin',
    title: 'Young Emperor of Hamelin',
    era: 'white_witch',
    role: 'Party',
    origin: 'Hamelin',
    weaponOrGift: 'Ancient Runes & Astral Spells',
    soulmateNote: 'Struggled under the shadow of a broken heart before reconciling with Swaine.',
    quote: 'True strength comes from the courage to ask for help.',
    bio: 'The gifted young ruler of Hamelin whose clockwork nation stands proudly between autumn forests and open sky.',
    color: '#4e6f9c',
  },
  {
    id: 'alicia',
    name: 'Great Sage Alicia',
    title: 'Guardian of the Wizard’s Companion',
    era: 'white_witch',
    role: 'Sage',
    origin: 'Old Smoky / Across Realms',
    weaponOrGift: 'Locket & Forbidden Star Lore',
    soulmateNote: 'Soulmate to Oliver’s mother, Allie, across the veil.',
    quote: 'Keep faith in the quiet strength inside your own heart.',
    bio: 'A legendary sage who hid the Wizard’s Companion and entrusted her dream of peace to the next generation.',
    color: '#9c78bd',
  },
  {
    id: 'shadar',
    name: 'Shadar',
    title: 'The Dark Djinn',
    era: 'white_witch',
    role: 'Antagonist',
    origin: 'Miasma Marshes',
    weaponOrGift: 'Sable Mantle & Brokenheart',
    soulmateNote: 'Bound to Oliver’s own heart in a mirror of grief and redemption.',
    quote: 'A world without hope feels no more sorrow.',
    bio: 'A tragic knight draped in shadow who steals virtues from townsfolk — until compassion reminds him of who he once was.',
    color: '#3f384f',
  },
  {
    id: 'cassiopeia',
    name: 'Queen Cassiopeia',
    title: 'The White Witch',
    era: 'white_witch',
    role: 'Antagonist',
    origin: 'The Ivory Tower',
    weaponOrGift: 'Starlight Glass & Mana Storms',
    soulmateNote: 'Once the benevolent ruler of Nazcaä, isolated by fear of loss.',
    quote: 'If time itself stood still, nothing precious could ever fade.',
    bio: 'Sovereign of the floating Ivory Tower whose sorrow led her to unleash ash across the Another World.',
    color: '#889ec4',
  },
  {
    id: 'horace',
    name: 'Horace',
    title: 'Ghostly Scholar of Ding Dong Dell',
    era: 'white_witch',
    role: 'Sage',
    origin: 'Ding Dong Dell',
    weaponOrGift: 'Riddles of the Tales of Wonder',
    quote: 'Read carefully, young wizard — every fable holds a spell.',
    bio: 'An ancient spectral boy who rewards curious travelers with lost spells whenever they solve his riddles.',
    color: '#6ca6c2',
  },
  {
    id: 'king_tom',
    name: 'King Tom Tildrum XIV',
    title: 'Grimalkin Monarch',
    era: 'white_witch',
    role: 'Royalty',
    origin: 'Ding Dong Dell',
    weaponOrGift: 'Royal Decree & Golden Fish',
    soulmateNote: 'Counterpart to Timmy, the plump tabby cat in Motorville.',
    quote: 'A king’s duty begins with the warmest saucer of Enthusiasm!',
    bio: 'The cheerful, cat-eared king of Ding Dong Dell who loves afternoon naps and loyal citizens alike.',
    color: '#d48d2a',
  },

  // --- NI NO KUNI II: REVENANT KINGDOM ---
  {
    id: 'evan',
    name: 'Evan Pettiwhisker Tildrum',
    title: 'Founder & King of Evermore',
    era: 'revenant',
    role: 'Hero',
    origin: 'Ding Dong Dell / Evermore',
    weaponOrGift: 'Royal Broadsword & King’s Bond',
    quote: 'I want to build a kingdom where everyone can live happily ever after!',
    bio: 'Deposed from Ding Dong Dell as a young boy, Evan sets out with Roland and Lofty to unite every realm under the flag of Evermore.',
    color: '#2e72ad',
    guestGift: {
      guilders: 110,
      itemId: 'sunlit_amber',
      qty: 2,
      greeting:
        'What a welcoming square! Evermore began just like this — small, hopeful, and bright with lanterns. Please accept this amber for your cauldron.',
    },
  },
  {
    id: 'roland',
    name: 'Roland Crane',
    title: 'Mentor from Another World',
    era: 'revenant',
    role: 'Party',
    origin: 'Parallel Earth / Evermore',
    weaponOrGift: 'Longsword & Flintlock Pistol',
    quote: 'A good leader listens before drawing a blade.',
    bio: 'A former president transported from another world who becomes Evan’s steadfast protector, strategist, and royal advisor.',
    color: '#3c536e',
  },
  {
    id: 'lofty',
    name: 'Lofty',
    title: 'Kingmaker of Evermore',
    era: 'revenant',
    role: 'Companion',
    origin: 'Cradle of Light',
    weaponOrGift: 'Golden Higgledy Summons',
    quote: 'Oi, Your Majesty! Stand tall — a kingmaker never picks a dud!',
    bio: 'A cheeky, big-hearted spirit who watches over Evan’s crown and rallies elemental Higgledies across the battlefield.',
    color: '#d4a62a',
  },
  {
    id: 'tani',
    name: 'Tani',
    title: 'Sky Pirate Archer',
    era: 'revenant',
    role: 'Party',
    origin: 'Cloudcoil Canyon',
    weaponOrGift: 'Spear & Gale Bow',
    quote: 'Nobody tells a sky pirate what the wind can or can’t do!',
    bio: 'Fierce adopted daughter of Batu who trades canyon raids for a sworn vow to defend young King Evan.',
    color: '#c95f3c',
  },
  {
    id: 'batu',
    name: 'Batu',
    title: 'Boss of the Sky Pirates',
    era: 'revenant',
    role: 'Party',
    origin: 'Cloudcoil Canyon',
    weaponOrGift: 'Heavy Hammer & Cleaver',
    quote: 'Heh! A king with guts earns the whole crew’s loyalty.',
    bio: 'Boisterous, warm-hearted captain whose fierce exterior hides unwavering devotion to Tani and Evan.',
    color: '#8f472e',
  },
  {
    id: 'bracken',
    name: 'Bracken Meadows',
    title: 'Prodigy Engineer of Broadleaf',
    era: 'revenant',
    role: 'Party',
    origin: 'Broadleaf',
    weaponOrGift: 'Clockwork Hammer & Bot Drone',
    quote: 'If a problem won’t budge, invent a smarter gear!',
    bio: 'A bright young inventor whose mechanical brilliance bridges Broadleaf’s skyscrapers with Evermore’s magic.',
    color: '#2d8c96',
  },
  {
    id: 'leander',
    name: 'Leander Aristides',
    title: 'Junior Consul of Hydropolis',
    era: 'revenant',
    role: 'Party',
    origin: 'Hydropolis',
    weaponOrGift: 'Spear & Tidewater Sorcery',
    quote: 'Wisdom flows best when tempered by kindness.',
    bio: 'An eloquent young diplomat from the sunlit sea-city of Hydropolis who aids Evan in forging the global accord.',
    color: '#347fa8',
  },
  {
    id: 'nerea',
    name: 'Queen Nerea',
    title: 'Sovereign of Hydropolis',
    era: 'revenant',
    role: 'Royalty',
    origin: 'Hydropolis',
    weaponOrGift: 'Staff of the Tides',
    quote: 'Even strict laws must bend when they forget the people they serve.',
    bio: 'Ruler of the underwater-ringed city of Hydropolis who learns to trust hope over rigid prophecy.',
    color: '#2a9db5',
  },

  // --- NI NO KUNI (2019 ANIMATED FILM) ---
  {
    id: 'yu',
    name: 'Yu Ninomiya',
    title: 'Scholar of Two Worlds',
    era: 'movie_2019',
    role: 'Hero',
    origin: 'Tokyo',
    weaponOrGift: 'Starlight Insight & Loyal Heart',
    soulmateNote: 'Deeply linked to the fate of Evermore and his dear friends.',
    quote: 'Even across two worlds, I’ll find the truth that saves them both.',
    bio: 'A thoughtful, courageous high school student who uses a wheelchair in Tokyo and stands boldly beside his friends inside Evermore.',
    color: '#6b4ea8',
    guestGift: {
      guilders: 95,
      itemId: 'starshard',
      qty: 2,
      greeting:
        'Haru and I followed a glowing lantern gate straight from Tokyo! Take these starshards — Astrid said they shine brightest near kind wizards.',
    },
  },
  {
    id: 'haru',
    name: 'Haru Ichihara',
    title: 'Protector of Kotona',
    era: 'movie_2019',
    role: 'Companion',
    origin: 'Tokyo',
    weaponOrGift: 'Iron Will & Blade of Friendship',
    quote: 'Yu, whatever happens — we face both worlds together.',
    bio: 'Yu’s athletic, devoted best friend whose love for Kotona is tested when Tokyo’s illness mirrors a curse in Evermore.',
    color: '#b84f3d',
  },
  {
    id: 'kotona',
    name: 'Kotona Takashina',
    title: 'Girl Between Mirrors',
    era: 'movie_2019',
    role: 'Companion',
    origin: 'Tokyo',
    weaponOrGift: 'Bond of Hope',
    soulmateNote: 'Soulmate to Princess Astrid of Evermore — what harms one echoes in the other.',
    quote: 'Don’t forget to smile for both of us.',
    bio: 'Cheerful Tokyo student whose mysterious connection to Princess Astrid bridges the real and parallel worlds.',
    color: '#d46b8e',
  },
  {
    id: 'astrid',
    name: 'Princess Astrid',
    title: 'Princess of Evermore (Film)',
    era: 'movie_2019',
    role: 'Royalty',
    origin: 'Evermore (2019 Film)',
    weaponOrGift: 'Mirror Pendant & Royal Light',
    soulmateNote: 'Identical soulmate to Kotona Takashina across the dimensional mirror.',
    quote: 'Two skies share one star when hearts refuse to give up.',
    bio: 'Gentle, resilient princess of Evermore targeted by a shadowy plot whose ripples reach straight into Tokyo.',
    color: '#8f5ec2',
  },
  {
    id: 'danpa',
    name: 'Danpa',
    title: 'Mischievous Royal Sprite',
    era: 'movie_2019',
    role: 'Guide',
    origin: 'Evermore (2019 Film)',
    weaponOrGift: 'Paws & Palace Shortcuts',
    quote: 'Keep up, slowpokes — the castle bells won’t wait!',
    bio: 'A plump, panda-like companion sprite devoted to watching over Princess Astrid.',
    color: '#4f5d6b',
  },

  // --- NI NO KUNI: CROSS WORLDS ---
  {
    id: 'cluu',
    name: 'Cluu',
    title: 'Guide Spirit of Soul Divers',
    era: 'cross_worlds',
    role: 'Guide',
    origin: 'Evermore (Cross Worlds)',
    weaponOrGift: 'Pocket Compass & Kingdom Bells',
    quote: 'New skies, new friends — let’s brighten Evermore together!',
    bio: 'A cheerful, floating woodland guide who greets every Soul Diver stepping through the virtual gate into the Another World.',
    color: '#2b8a6b',
    guestGift: {
      guilders: 120,
      itemId: 'moonberry',
      qty: 2,
      greeting:
        'Oooh, shiny new Soul Divers in Oakhaven! Queen Rania sends moonberries and best wishes from Estabania!',
    },
  },
  {
    id: 'rania',
    name: 'Queen Rania',
    title: 'Sovereign of Evermore (Cross Worlds)',
    era: 'cross_worlds',
    role: 'Royalty',
    origin: 'Evermore (Cross Worlds)',
    weaponOrGift: 'Crown of Light & Ancient Pact',
    quote: 'Whenever a world trembles, travelers from beyond arrive to rebuild it.',
    bio: 'The resolute young queen leading the defense and restoration of Evermore alongside arriving Soul Divers.',
    color: '#348e82',
  },
  {
    id: 'soul_diver',
    name: 'The Five Soul Divers',
    title: 'Swordsman · Witch · Rogue · Engineer · Destroyer',
    era: 'cross_worlds',
    role: 'Hero',
    origin: 'Parallel Earth / Estabania',
    weaponOrGift: 'Soul Gear & Familiars',
    quote: 'Every role fights in harmony when the kingdom calls.',
    bio: 'Five distinct archetypes drawn from a high-tech world into the hand-painted beauty of Estabania and the Southern Heartlands.',
    color: '#4c7ca8',
  },
];

export const UNIVERSE_LOCATIONS: UniverseLocationDef[] = [
  // --- WHITE WITCH ---
  {
    id: 'loc_motorville',
    name: 'Motorville',
    era: 'white_witch',
    kind: 'Parallel Earth',
    atlasX: 11,
    atlasY: 32,
    residents: ['Oliver', 'Allie', 'Myrtle', 'Philip'],
    parallelLink: 'Mirrors Ding Dong Dell & the Heart of the Another World',
    description:
      'A cozy 1950s-inspired hillside town of vintage roadsters, checkered diners, and warm streetlights where Oliver’s journey begins.',
    signatureTrait: 'Gateway between worlds',
    color: '#b86838',
  },
  {
    id: 'loc_ding_dong_dell_ww',
    name: 'Ding Dong Dell',
    era: 'white_witch',
    kind: 'Kingdom',
    atlasX: 25,
    atlasY: 48,
    residents: ['King Tom Tildrum XIV', 'Horace', 'Oliver'],
    parallelLink: 'Connected across time to Evan’s kingdom in Revenant Kingdom',
    description:
      'A joyful storybook capital of winding brick lanes, emerald fountains, catfolk guards, and the towering royal castle.',
    signatureTrait: 'Swift Solutions & Royal Gate',
    color: '#d48d2a',
    linkedChapterId: 7,
  },
  {
    id: 'loc_al_mamoon_ww',
    name: 'Al Mamoon',
    era: 'white_witch',
    kind: 'City',
    atlasX: 34,
    atlasY: 72,
    residents: ['Esther', 'Cowlipha', 'Merchant Caravans'],
    description:
      'A golden sandstone oasis glowing with spice bazaars, aqueduct arches, and the grand temple of the sun-baked desert.',
    signatureTrait: 'Desert Oasis & Spice Market',
    color: '#d9912b',
    linkedChapterId: 4,
  },
  {
    id: 'loc_castaway_cove_ww',
    name: 'Castaway Cove',
    era: 'white_witch',
    kind: 'Village',
    atlasX: 68,
    atlasY: 72,
    residents: ['Swaine', 'Sailing Captains', 'Sea-glass Artisans'],
    description:
      'Turquoise summer bays dotted with red-roofed cottages, timber piers, and gentle breezes carrying gulls out to sea.',
    signatureTrait: 'Lagoon Pier & Sea Cow',
    color: '#2c8eb5',
    linkedChapterId: 5,
  },
  {
    id: 'loc_hamelin_ww',
    name: 'Hamelin',
    era: 'white_witch',
    kind: 'City',
    atlasX: 78,
    atlasY: 43,
    residents: ['Prince Marcassin', 'Swaine'],
    description:
      'An industrial clockwork metropolis nestled amid autumn maples, famed for brass viaducts and soaring steam airships.',
    signatureTrait: 'Airships & Clockwork Foundry',
    color: '#b85035',
    linkedChapterId: 6,
  },
  {
    id: 'loc_yule_ww',
    name: 'Yule',
    era: 'white_witch',
    kind: 'Village',
    atlasX: 28,
    atlasY: 16,
    residents: ['Tomte Folk', 'Winter Guides'],
    description:
      'Lantern-lit timber cottages tucked beneath snow-dusted pines where warm berry tea fends off the northern aurora chill.',
    signatureTrait: 'Snowy Hearth & Auroras',
    color: '#5a94c2',
  },
  {
    id: 'loc_ivory_tower_ww',
    name: 'The Ivory Tower',
    era: 'white_witch',
    kind: 'Sanctum',
    atlasX: 50,
    atlasY: 14,
    residents: ['Queen Cassiopeia', 'Council of Twelve'],
    description:
      'A serene alabaster citadel floating above a sea of sunlit clouds, overlooking every continent of the Another World.',
    signatureTrait: 'Floating Star Citadel',
    color: '#889ec4',
  },
  {
    id: 'loc_perdida_ww',
    name: 'Perdida',
    era: 'white_witch',
    kind: 'Sanctum',
    atlasX: 74,
    atlasY: 17,
    residents: ['Sky Keepers', 'Ancient Guardians'],
    description:
      'Terraced cloud-top stone ruins where travelers blow the sacred horn to honor the lost Wizard King.',
    signatureTrait: 'Highland Cloud Terraces',
    color: '#8c69ab',
  },

  // --- REVENANT KINGDOM ---
  {
    id: 'loc_evermore_rk',
    name: 'Evermore Kingdom',
    era: 'revenant',
    kind: 'Capital',
    atlasX: 46,
    atlasY: 46,
    residents: ['Evan', 'Roland', 'Lofty', 'Tani', 'Batu'],
    description:
      'A bustling kingdom built from scratch in the Rolling Hills — home to spellworks, outfitters, bakeries, and citizens from every land.',
    signatureTrait: 'Flagship United Kingdom',
    color: '#2e72ad',
    linkedChapterId: 7,
  },
  {
    id: 'loc_goldpaw_rk',
    name: 'Goldpaw',
    era: 'revenant',
    kind: 'City',
    atlasX: 56,
    atlasY: 58,
    residents: ['Boddly', 'Fortune Keepers'],
    description:
      'A dazzling red-lantern river city of golden dice, pagoda roofs, and lively festival streets shaped by luck and honesty.',
    signatureTrait: 'Lantern Pagodas & Dice',
    color: '#d4822a',
  },
  {
    id: 'loc_hydropolis_rk',
    name: 'Hydropolis',
    era: 'revenant',
    kind: 'Kingdom',
    atlasX: 60,
    atlasY: 82,
    residents: ['Queen Nerea', 'Leander Aristides'],
    description:
      'A shimmering maritime jewel arched by crystalline aqueducts, coral terraces, and serene coastal libraries.',
    signatureTrait: 'Aquatic Capital & Tides',
    color: '#2a9db5',
    linkedChapterId: 5,
  },
  {
    id: 'loc_broadleaf_rk',
    name: 'Broadleaf',
    era: 'revenant',
    kind: 'City',
    atlasX: 86,
    atlasY: 56,
    residents: ['President Higny', 'Bracken Meadows'],
    description:
      'A towering vertical metropolis powered by turbines, bright monorails, and boundless inventive ambition.',
    signatureTrait: 'Clockwork & Science City',
    color: '#2d8c96',
    linkedChapterId: 6,
  },
  {
    id: 'loc_cloudcoil_rk',
    name: 'Cloudcoil Canyon',
    era: 'revenant',
    kind: 'Wilds',
    atlasX: 21,
    atlasY: 64,
    residents: ['Tani', 'Batu', 'Sky Pirates'],
    description:
      'Sun-drenched redstone spires swept by thermal winds where cheerful sky pirates moor their wooden airships.',
    signatureTrait: 'Airship Hideout',
    color: '#c95f3c',
  },

  // --- 2019 ANIMATED FILM ---
  {
    id: 'loc_tokyo_movie',
    name: 'Tokyo (Parallel Earth)',
    era: 'movie_2019',
    kind: 'Parallel Earth',
    atlasX: 12,
    atlasY: 20,
    residents: ['Yu Ninomiya', 'Haru Ichihara', 'Kotona Takashina'],
    parallelLink: 'Directly mirrored with Evermore Castle and the Lake of Mirrors',
    description:
      'Bustling twilight crossroads, school rooftops, and quiet hospital windows linked to Evermore by an unbreakable soulmate thread.',
    signatureTrait: 'Twin-World Starting Point',
    color: '#6b4ea8',
  },
  {
    id: 'loc_evermore_movie',
    name: 'Evermore Mirror Gate',
    era: 'movie_2019',
    kind: 'Kingdom',
    atlasX: 52,
    atlasY: 32,
    residents: ['Princess Astrid', 'Danpa', 'Yu', 'Haru'],
    parallelLink: 'Every heart here echoes its counterpart in Tokyo',
    description:
      'The radiant castle realm of Princess Astrid where glowing dusk lanterns reflect across a still lakeside gate between two worlds.',
    signatureTrait: 'Mirror Gate of Souls',
    color: '#8f5ec2',
    linkedChapterId: 8,
  },

  // --- CROSS WORLDS ---
  {
    id: 'loc_estabania_cw',
    name: 'Estabania',
    era: 'cross_worlds',
    kind: 'Capital',
    atlasX: 64,
    atlasY: 36,
    residents: ['Cluu', 'Queen Rania', 'Soul Divers'],
    description:
      'The cheerful, sunlit guild capital of Cross Worlds ringed by flower beds, towering statues, and bustling adventurer stalls.',
    signatureTrait: 'Soul Diver Guild Hub',
    color: '#2b8a6b',
    linkedChapterId: 9,
  },
  {
    id: 'loc_southern_heartlands_cw',
    name: 'Southern Heartlands',
    era: 'cross_worlds',
    kind: 'Wilds',
    atlasX: 43,
    atlasY: 82,
    residents: ['Wandering Familiars', 'Higgledy Sprites'],
    description:
      'Golden wheat meadows, windmill hills, and clear brooks where newly arrived Soul Divers tame their very first companions.',
    signatureTrait: 'Meadow Windmills',
    color: '#5fa34e',
  },
  {
    id: 'loc_rainbow_valley_cw',
    name: 'Rainbow Valley',
    era: 'cross_worlds',
    kind: 'Wilds',
    atlasX: 83,
    atlasY: 28,
    residents: ['Prism Spirits', 'Cluu'],
    description:
      'A painterly gorge of pastel sandstone arches and sparkling waterfalls that catch every ray of afternoon light.',
    signatureTrait: 'Prism Falls',
    color: '#4ea3ba',
  },
];
