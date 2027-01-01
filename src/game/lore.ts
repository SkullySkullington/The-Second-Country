import {
  AlchemyRecipe,
  HoraceRiddle,
  RealmCodexEntry,
  SpellEntry,
  SwiftErrandDef,
  TaleOfWonder,
  VirtueDef,
} from './types';

/**
 * The Eight Canonical Virtues of the Heart Locket from Ni no Kuni.
 * Courage, Kindness, and Belief are restored through Chapters 1–3;
 * the remaining five may be gathered via Take Heart & restored via Give Heart!
 */
export const EIGHT_VIRTUES: VirtueDef[] = [
  {
    id: 'courage',
    name: 'Courage',
    opposite: 'Cowardice',
    color: '#d96636',
    sourceName: 'Whispering Meadow',
    sourcePlace: 'Chapter 1 Boss Clear',
    brokenName: 'Timid Miller',
    brokenNote: 'Refuses to step past his porch while the Mossboar roams the meadow.',
    healedNote: 'Grinds wheat with a brave song echoing down the valley road.',
    chapterId: 1,
  },
  {
    id: 'kindness',
    name: 'Kindness',
    opposite: 'Cruelty',
    color: '#3c98c4',
    sourceName: 'Lantern Bridge',
    sourcePlace: 'Chapter 2 Boss Clear',
    brokenName: 'Grumpy Ferryman',
    brokenNote: 'Snuffs out his bridge lanterns before dusk falls.',
    healedNote: 'Lights extra paper lamps so every traveler crosses safely.',
    chapterId: 2,
  },
  {
    id: 'belief',
    name: 'Belief',
    opposite: 'Doubt',
    color: '#936ad4',
    sourceName: 'Hollow Bell Shrine',
    sourcePlace: 'Chapter 3 Boss Clear',
    brokenName: 'Sir Vesper',
    brokenNote: 'Convinced the villagers forgot the evening bell forever.',
    healedNote: 'Rings the cedar bell with steady joy answering every valley lantern.',
    chapterId: 3,
  },
  {
    id: 'enthusiasm',
    name: 'Enthusiasm',
    opposite: 'Apathy',
    color: '#e09a2b',
    sourceName: 'Baker Bram',
    sourcePlace: 'Oakhaven Bakery',
    brokenName: 'Sleepy Apprentice',
    brokenNote: 'Stares blankly at cool ovens without lifting a whisk.',
    healedNote: 'Whips up babana tarts before sunrise with infectious laughter.',
  },
  {
    id: 'restraint',
    name: 'Restraint',
    opposite: 'Recklessness',
    color: '#3a8c6c',
    sourceName: 'River Warden',
    sourcePlace: 'Cerulean Pier',
    brokenName: 'Hurrying Courier',
    brokenNote: 'Dashes headlong into puddles dropping every parchment letter.',
    healedNote: 'Paces each delivery calmly and keeps every wax seal dry.',
  },
  {
    id: 'confidence',
    name: 'Confidence',
    opposite: 'Insecurity',
    color: '#c9a632',
    sourceName: 'Windmill Tuner',
    sourcePlace: 'North Hill',
    brokenName: 'Shy Flutist',
    brokenNote: 'Hides her wooden flute whenever birds gather to listen.',
    healedNote: 'Plays bright meadow melodies from the arched stone bridge.',
  },
  {
    id: 'love',
    name: 'Love',
    opposite: 'Coldness',
    color: '#cf576b',
    sourceName: 'Grandmother Willow',
    sourcePlace: 'Hearth Cottage',
    brokenName: 'Frosty Tailor',
    brokenNote: 'Mends coats silently without stitching a warm word inside.',
    healedNote: 'Weaves scarlet scarves echoing the bond between soulmates.',
  },
  {
    id: 'ambition',
    name: 'Ambition',
    opposite: 'Resignation',
    color: '#5b6ec4',
    sourceName: 'Young Stargazer',
    sourcePlace: 'Clocktower Steps',
    brokenName: 'Weary Tinker',
    brokenNote: 'Leaves his brass spyglass gathering dust in a crate.',
    healedNote: 'Charts distant constellations and dreams of crossing Evermore.',
  },
];

/**
 * Grimoire Spell Entries with hand-drawn SVG rune paths and Nazcaän-inspired epithets.
 */
export const SPELL_ENTRIES: SpellEntry[] = [
  {
    id: 'gateway',
    name: 'Gateway',
    category: 'Everyday',
    sign: 'planet',
    mpLabel: 'Story Rune',
    nazcaan: '✦ Vael · Ori · Na ✦',
    description:
      'Opens a shimmering portal between our ordinary world and The Another World, uniting soulmates across the veil.',
    runePath: 'M50 14 A36 36 0 1 0 50 86 A36 36 0 1 0 50 14 M50 14 L50 86 M22 50 L78 50 M34 34 L66 66',
  },
  {
    id: 'take_heart',
    name: 'Take Heart',
    category: 'Everyday',
    sign: 'neutral',
    mpLabel: 'Locket Rune',
    nazcaan: '✦ Ko · Ira · Sol ✦',
    description:
      'Gently borrows a surplus sliver of a virtue from a generous soul and stores it inside the gilded Heart Locket.',
    runePath: 'M50 80 C24 62 18 36 34 26 C44 20 50 32 50 32 C50 32 56 20 66 26 C82 36 76 62 50 80 M50 32 L50 64 M40 44 L50 32 L60 44',
  },
  {
    id: 'give_heart',
    name: 'Give Heart',
    category: 'Everyday',
    sign: 'neutral',
    mpLabel: 'Locket Rune',
    nazcaan: '✦ Sol · Ira · Ko ✦',
    description:
      'Returns a missing virtue from the Locket to heal a Brokenhearted person and dissolve dark shadow from their soul.',
    runePath: 'M50 80 C24 62 18 36 34 26 C44 20 50 32 50 32 C50 32 56 20 66 26 C82 36 76 62 50 80 M50 66 L50 36 M40 52 L50 66 L60 52',
  },
  {
    id: 'fireball',
    name: 'Fireball',
    category: 'Combat',
    sign: 'sun',
    mpLabel: '12 MP',
    nazcaan: '✦ Ara · Ign · Hel ✦',
    description: 'Calls forth a blazing sphere of Sun fire to sear foes vulnerable to dawn magic.',
    runePath: 'M50 18 L76 74 L24 74 Z M50 40 A14 14 0 1 0 50 68 A14 14 0 1 0 50 40',
  },
  {
    id: 'frost_shard',
    name: 'Frost Shard',
    category: 'Combat',
    sign: 'moon',
    mpLabel: '12 MP',
    nazcaan: '✦ Lun · Gla · Ser ✦',
    description: 'Condenses crisp Moon mist into a lance of silver ice — strongest against Star foes.',
    runePath: 'M50 14 L74 50 L50 86 L26 50 Z M26 50 L74 50 M50 14 L50 86',
  },
  {
    id: 'pulse_heal',
    name: 'Healing Tear',
    category: 'Combat',
    sign: 'neutral',
    mpLabel: '16 MP',
    nazcaan: '✦ Dew · Tid · Pax ✦',
    description: 'A gentle woodland raindrop spell inspired by Pip’s own restorative magic.',
    runePath: 'M50 16 C30 46 24 60 50 84 C76 60 70 46 50 16 M38 56 H62 M50 44 V68',
  },
  {
    id: 'astra',
    name: 'Astra',
    category: 'Legendary',
    sign: 'star',
    mpLabel: '24 MP',
    nazcaan: '✦ Ast · Naz · Lum ✦',
    description: 'The crowning incantation of Nazcaä. Rains radiant starfire over every enemy on the field.',
    runePath: 'M50 12 L58 38 L86 38 L63 54 L72 82 L50 64 L28 82 L37 54 L14 38 L42 38 Z M50 28 A22 22 0 1 0 50 72 A22 22 0 1 0 50 28',
    unlockByRiddleId: 'riddle_nazcaa',
  },
  {
    id: 'mornstar',
    name: 'Mornstar',
    category: 'Legendary',
    sign: 'sun',
    mpLabel: '26 MP',
    nazcaan: '✦ Mor · Rex · Aur ✦',
    description: 'Channeling the Wizard King’s twin-bound wand to pierce darkness with dawn.',
    runePath: 'M50 14 L50 86 M18 50 L82 50 M28 28 L72 72 M72 28 L28 72 M50 32 A18 18 0 1 0 50 68 A18 18 0 1 0 50 32',
    unlockByRiddleId: 'riddle_wand',
  },
];

/**
 * Recipes brewed inside the smiling brass Genie of the Pot cauldron.
 */
export const ALCHEMY_RECIPES: AlchemyRecipe[] = [
  {
    id: 'craft_sandwich',
    outputId: 'meadow_sandwich',
    outputQty: 2,
    ingredients: [
      { id: 'babana_bunch', qty: 1 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'A proper tidy picnic snack that restores 75 HP.',
  },
  {
    id: 'craft_coffee',
    outputId: 'strong_coffee',
    outputQty: 1,
    ingredients: [
      { id: 'wild_cocoa', qty: 1 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Rich dark brew restoring 85 MP to busy wizards.',
  },
  {
    id: 'craft_chocolate',
    outputId: 'cinnamon_roll',
    outputQty: 1,
    ingredients: [
      { id: 'wild_cocoa', qty: 1 },
      { id: 'babana_bunch', qty: 1 },
    ],
    note: 'Milites favorite! Doubles Attack boost when fed to Bramble.',
  },
  {
    id: 'craft_pie',
    outputId: 'blue_pudding',
    outputQty: 1,
    ingredients: [
      { id: 'moonberry', qty: 1 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Aquatica favorite! Doubles Defense boost for Pebblefin.',
  },
  {
    id: 'craft_icecream',
    outputId: 'star_biscuit',
    outputQty: 1,
    ingredients: [
      { id: 'starshard', qty: 1 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Aves favorite! Doubles Magic boost for Galewisp.',
  },
  {
    id: 'craft_sundrop',
    outputId: 'sundrop',
    outputQty: 1,
    ingredients: [
      { id: 'sunlit_amber', qty: 2 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Triggers Sun Metamorphosis → Sunblade Knight!',
  },
  {
    id: 'craft_moondrop',
    outputId: 'moondrop',
    outputQty: 1,
    ingredients: [
      { id: 'moonberry', qty: 2 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Triggers Moon Metamorphosis → Lantern Sovereign!',
  },
  {
    id: 'craft_stardrop',
    outputId: 'stardrop',
    outputQty: 1,
    ingredients: [
      { id: 'starshard', qty: 2 },
      { id: 'pixie_dew', qty: 1 },
    ],
    note: 'Triggers Star Metamorphosis → Starbell Seraph!',
  },
];

/**
 * Storybook Tales of Wonder mirroring the Wizard's Companion lore pages.
 * Reading them reveals every answer to Horace's Riddles!
 */
export const TALES_OF_WONDER: TaleOfWonder[] = [
  {
    id: 'tale_nazcaa',
    number: 'Tale I',
    title: 'The Lost Star of Nazcaä',
    excerpt:
      'Ten thousand years before the evening bell of Oakhaven, the shining kingdom of Nazcaä united magic and sky-ships beneath the Council of Twelve. When a century of Wizard Wars dimmed the sky, one merciful Wizard King ended the storm with the crowning spell Astra — written in the ancient Astram script that reads from right to left.',
    moral: 'Power fades, yet a single star drawn with kindness echoes for ages.',
  },
  {
    id: 'tale_wand',
    number: 'Tale II',
    title: 'The Wand of Morning Light',
    excerpt:
      'Long before Linden found his twig in the meadow, legends spoke of Mornstar — the sacred wand sealed beyond Autumnia by the Wizard King himself. Unlike iron blades forged to conquer, Mornstar answers only to a pure-hearted soul who listens to both worlds at once.',
    moral: 'The truest wand remembers whose heart it guards.',
  },
  {
    id: 'tale_evermore',
    number: 'Tale III',
    title: 'Soulmates Across Evermore',
    excerpt:
      'Every bright window in our world mirrors a lantern in The Another World. In the halls of Evermore, travelers learn that two hearts bound as soulmates share more than a face — when one loses Courage or Kindness, the other feels an ache until the missing piece is returned.',
    moral: 'To mend another’s broken heart is to steady your own.',
  },
  {
    id: 'tale_genera',
    number: 'Tale IV',
    title: 'The Baker’s Fourteen Genera',
    excerpt:
      'A wise caretaker never feeds a Milites knight pie when it craves crisp Chocolate, nor forgets that Aquatica spirits sing for berry Pie and Aves flyers dance for fluffy Ice Cream. Feed a familiar its true favorite, and a simple Sundrop, Moondrop, or Stardrop wakes its hidden Double Sign.',
    moral: 'Care given in the right shape blossoms twice as bright.',
  },
];

/**
 * Horace the Sage's optional Wizard's Companion riddles — solving them unlocks
 * real combat spells (Astra & Mornstar) and rare Metamorphosis Drops!
 */
export const HORACE_RIDDLES: HoraceRiddle[] = [
  {
    id: 'riddle_nazcaa',
    title: 'Echo of the Lost Kingdom',
    location: 'Memory of Horace · Tale I',
    question:
      'Which ancient spell of Nazcaä ended the century of Wizard Wars and shines across every foe?',
    clueTaleId: 'tale_nazcaa',
    options: ['Frostbite', 'Astra', 'Gateway'],
    answerIndex: 1,
    rewardLabel: 'Unlocks secret combat spell: Astra',
    unlockSpellId: 'astra',
  },
  {
    id: 'riddle_wand',
    title: 'The Sealed Dawn-Branch',
    location: 'Memory of Horace · Tale II',
    question:
      'What is the name of the legendary wand sealed away by the Wizard King that answers only a pure heart?',
    clueTaleId: 'tale_wand',
    options: ['Mornstar', 'Cedarstaff', 'Bellrod'],
    answerIndex: 0,
    rewardLabel: 'Unlocks secret combat spell: Mornstar',
    unlockSpellId: 'mornstar',
  },
  {
    id: 'riddle_drops',
    title: 'Keeper of the Fourteen Genera',
    location: 'Memory of Horace · Tale IV',
    question:
      'Which treat category doubles the Attack growth of Milites familiars like Bramble?',
    clueTaleId: 'tale_genera',
    options: ['Pie', 'Ice Cream', 'Chocolate'],
    answerIndex: 2,
    rewardLabel: 'Awards 1 Stardrop, 1 Moondrop & 2 Pixie Dew',
    rewardItems: [
      { id: 'stardrop', qty: 1 },
      { id: 'moondrop', qty: 1 },
      { id: 'pixie_dew', qty: 2 },
    ],
  },
];

/**
 * Deep lore encyclopedia honoring Wrath of the White Witch, Dominion of the Dark Djinn,
 * Revenant Kingdom, and the 2019 animated film.
 */
export const GREAT_REALMS_CODEX: RealmCodexEntry[] = [
  {
    id: 'ding_dong_dell',
    title: 'Ding Dong Dell',
    era: 'The Another World · Autumnia',
    summary:
      'A walled timber-and-stone kingdom founded upon peace between Catfolk and Mousefolk. Beneath its cobblestone squares runs a winding wellspring canal where young King Tom Tildrum XIV — and centuries later, Evan Pettiwhisker Tildrum — learned to listen to every citizen.',
    keyFigures: 'King Tom Tildrum XIV · Evan Pettiwhisker Tildrum · Leander',
  },
  {
    id: 'al_mamoon',
    title: 'Al Mamoon',
    era: 'The Shimmering Sands',
    summary:
      'An oasis city famed for saffron markets, bubbling milk fountains, and the Cowliffe’s sunlit palace. Travelers trade dried spices for Swift Solutions errands while crossing the blistering Rolling Hills on camel-back.',
    keyFigures: 'Cowliffe Rashaad · Taskmaster · Babana Merchants',
  },
  {
    id: 'castaway_cove',
    title: 'Castaway Cove',
    era: 'Summerlands Coast',
    summary:
      'A turquoise lagoon village of painted boats and coral lanterns, where sailors swap yarns of the Sea Cow and Swift Solutions keepers post bounty hunts across the sparkling archipelago.',
    keyFigures: 'Captain Kublai · Esther · The Sea Cow',
  },
  {
    id: 'hamelin',
    title: 'Hamelin',
    era: 'Autumnia Highlands',
    summary:
      'A brass-and-clockwork industrial city humming with steam-lifts and flying airships. Behind its iron gates, Marcassin strives to govern honestly while the shadows of the Dark Djinn linger.',
    keyFigures: 'Emperor Marcassin · Swaine · Gascon',
  },
  {
    id: 'yule_perdida',
    title: 'Yule & Perdida',
    era: 'Winter Isles & Miasma Marshes',
    summary:
      'Twin extremes of the realm: Yule glows beneath warm hearth-fires tended by the furry Tomte folk on frozen fjords, while quiet stone Perdida stands sentinel above the clouds awaiting the dawn of the Wizard King’s horn.',
    keyFigures: 'Yule Tomte Elders · Tengri · Ancient Guardians',
  },
  {
    id: 'nazcaa_zodiarchy',
    title: 'Nazcaä & the Zodiarchy',
    era: 'Age of the Sky Ships',
    summary:
      'Ten millennia before Oakhaven, the sky-kingdom of Nazcaä thrived under the Council of Twelve — the Zodiarchs. When pride sparked the devastating Wizard Wars and unleashed the forbidden spell Manna, the ruins sank beneath the sea while the Astram script endured inside the Wizard’s Companion.',
    keyFigures: 'Council of Twelve · The Wizard King · Horace the Sage',
  },
  {
    id: 'sages_and_shadar',
    title: 'Alicia Mornstar & Shadar',
    era: 'Wrath of the White Witch',
    summary:
      'Once an orphan boy named Lucien, Shadar was forged from despair into the Dark Djinn after a tragic betrayal shattered his faith in people. Only the mercy of the Great Sage Alicia — who hid the Morning Star wand and entrusted her daughter’s hope across worlds — kept a single spark of light alive.',
    keyFigures: 'Great Sage Alicia · Shadar (Lucien) · Oliver · Drippy',
  },
  {
    id: 'white_witch',
    title: 'Cassiopeia & Pea',
    era: 'The Ivory Tower',
    summary:
      'Grieving a broken world ravaged by the Zodiarchy’s pride, Queen Cassiopeia froze time inside her Ivory Tower. Split from her own tender innocence, her lost hope wandered beside travelers as the barefoot sprite Pea — proving that compassion softens even the longest sorrow.',
    keyFigures: 'Queen Cassiopeia (White Witch) · Pea · Zodiarch Gallus',
  },
  {
    id: 'evermore_higgledies',
    title: 'Evermore, Kingmakers & Higgledies',
    era: 'Revenant Kingdom',
    summary:
      'When boy-king Evan and President Roland Crane founded Evermore, they bound their pact with Kingmakers — colossal elemental guardians — and marched beside cheerful pocket spirits called Higgledies, born from wind, fire, water, and meadow stones.',
    keyFigures: 'Evan · Roland Crane · Batu & Tani · Higgledies',
  },
  {
    id: 'soulbonds_film',
    title: 'Twin Hearts Across the Veil',
    era: 'Chronicle of the Two Worlds',
    summary:
      'As told in the tale of Yū, Haru, Kotona, and Princess Astrid, every living soul carries a mirror across the veil. When Yoki-darkness creeps into one heart, courage and kindness shared between true friends mend both worlds simultaneously.',
    keyFigures: 'Yū · Haru · Kotona / Princess Astrid · Yoki',
  },
];

/**
 * Swift Solutions Errand Board & Merit Stamp Card tasks.
 * Claiming stamps unlocks live combat perks:
 *   4 Stamps → Glim Magnet (wider orb pickup)
 *   8 Stamps → Sage Focus (+40% faster MP regen)
 *  12 Stamps → Master Tamer (Serenade threshold raised to 50% HP)
 */
export const SWIFT_SOLUTIONS_ERRANDS: SwiftErrandDef[] = [
  {
    id: 'errand_glims',
    title: 'Glim Harvester',
    description: 'Catch 8 glowing HP, MP, or Golden Glims during battle.',
    stamps: 2,
    target: 8,
    kind: 'glims',
    rewardText: '2 Merit Stamps',
  },
  {
    id: 'errand_guards',
    title: 'Shield of Oakhaven',
    description: 'Land 3 timed Nice Guards with Space against heavy strikes.',
    stamps: 2,
    target: 3,
    kind: 'guards',
    rewardText: '2 Merit Stamps',
  },
  {
    id: 'errand_tamed',
    title: 'Serenade Apprentice',
    description: 'Befriend 1 weakened wild creature in combat using T (Serenade).',
    stamps: 2,
    target: 1,
    kind: 'tamed',
    rewardText: '2 Merit Stamps',
  },
  {
    id: 'errand_virtues',
    title: 'Mender of Hearts',
    description: 'Restore 4 Virtues inside the gilded Heart Locket.',
    stamps: 2,
    target: 4,
    kind: 'virtues',
    rewardText: '2 Merit Stamps',
  },
  {
    id: 'errand_riddles',
    title: 'Scholar of Nazcaä',
    description: 'Solve 2 of Horace the Sage’s riddles from the Tales of Wonder.',
    stamps: 2,
    target: 2,
    kind: 'riddles',
    rewardText: '2 Merit Stamps',
  },
  {
    id: 'errand_chapters',
    title: 'Keeper of the Bell',
    description: 'Clear 2 story chapters across Oakhaven’s painted valley.',
    stamps: 2,
    target: 2,
    kind: 'chapters',
    rewardText: '2 Merit Stamps',
  },
];
