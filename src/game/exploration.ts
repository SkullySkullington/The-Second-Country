import { ASSETS } from './data';
import { RuneId } from './runeLogic';
import { RegionId } from './types';

export interface ExploreHotspot {
  id: string;
  label: string;
  kind: 'spell' | 'forage' | 'heart' | 'lore';
  x: number; // % across painted scene
  y: number; // % down painted scene
  requiredRune?: RuneId;
  prompt: string;
  solvedText: string;
  guilders: number;
  rewards: { id: string; qty: number }[];
}

export interface ExploreZone {
  id: string;
  regionId: RegionId;
  title: string;
  subtitle: string;
  image: string;
  spots: ExploreHotspot[];
}

export const EXPLORE_ZONES: ExploreZone[] = [
  {
    id: 'explore_oakhaven',
    regionId: 'oakhaven',
    title: 'Oakhaven Meadow & Gate',
    subtitle: 'Walk the sunlit field, forage herbs, and draw spells to awaken secrets.',
    image: ASSETS.arenaMeadow,
    spots: [
      {
        id: 'oak_lantern',
        label: 'Unlit Trail Brazier',
        kind: 'spell',
        requiredRune: 'fireball',
        x: 24,
        y: 52,
        prompt: 'A stone trail brazier went cold in the Hush. Trace Fireball to relight it!',
        solvedText: 'Warm amber flames leap high, chasing shadow from the meadow road!',
        guilders: 45,
        rewards: [{ id: 'sunlit_amber', qty: 2 }],
      },
      {
        id: 'oak_flower',
        label: 'Wilted Sun-Blossom',
        kind: 'spell',
        requiredRune: 'pulse_heal',
        x: 54,
        y: 44,
        prompt: 'These wildflowers droop beneath the gray mist. Trace Healing Tear to revive them!',
        solvedText: 'Golden petals bloom wide and shake free fresh Pixie Dew!',
        guilders: 40,
        rewards: [
          { id: 'pixie_dew', qty: 2 },
          { id: 'meadow_sandwich', qty: 1 },
        ],
      },
      {
        id: 'oak_herbs',
        label: 'Berry & Cocoa Bush',
        kind: 'forage',
        x: 78,
        y: 62,
        prompt: 'A fragrant thicket full of alchemy ingredients!',
        solvedText: 'You gathered fresh Wild Cocoa and Babana Bunches for the cauldron!',
        guilders: 25,
        rewards: [
          { id: 'wild_cocoa', qty: 1 },
          { id: 'babana_bunch', qty: 1 },
        ],
      },
      {
        id: 'oak_spirit',
        label: 'Shy Acorn Spirit',
        kind: 'heart',
        requiredRune: 'take_heart',
        x: 38,
        y: 68,
        prompt: 'A little woodland sprite glows with leftover courage. Trace Take Heart to share it!',
        solvedText: 'The sprite giggles and gifts a Starshard and a pouch of guilders!',
        guilders: 55,
        rewards: [{ id: 'starshard', qty: 1 }],
      },
      {
        id: 'oak_shrine',
        label: 'Old Star Marker',
        kind: 'spell',
        requiredRune: 'gateway',
        x: 68,
        y: 38,
        prompt: 'Faint Nazcaän rings shimmer on this boulder. Trace Gateway to wake the stone!',
        solvedText: 'A hidden travel cache opens inside the mossy rock!',
        guilders: 65,
        rewards: [{ id: 'moonberry', qty: 2 }],
      },
    ],
  },
  {
    id: 'explore_bridge',
    regionId: 'oakhaven',
    title: 'Cerulean Lantern Bridge',
    subtitle: 'Cross the shimmering river and mend every sleeping lantern along the rails.',
    image: ASSETS.arenaBridge,
    spots: [
      {
        id: 'br_lamp',
        label: 'Bridgehead Lantern',
        kind: 'spell',
        requiredRune: 'fireball',
        x: 20,
        y: 48,
        prompt: 'This iron lamp guides travelers across the stone arch. Draw Fireball to kindle it!',
        solvedText: 'Lantern light ripples cheerfully across the stream!',
        guilders: 50,
        rewards: [{ id: 'sunlit_amber', qty: 1 }],
      },
      {
        id: 'br_frost',
        label: 'Overheated Brass Lock',
        kind: 'spell',
        requiredRune: 'frost_shard',
        x: 56,
        y: 58,
        prompt: 'A courier’s brass chest is jammed tight by summer heat. Trace Frost Shard to cool the clasp!',
        solvedText: 'Click! Cool mist pops the latch revealing sweet provisions and a Moondrop hint!',
        guilders: 75,
        rewards: [
          { id: 'moonberry', qty: 2 },
          { id: 'blue_pudding', qty: 1 },
        ],
      },
      {
        id: 'br_pond',
        label: 'Dewy Reed Basket',
        kind: 'forage',
        x: 78,
        y: 48,
        prompt: 'A woven picnic basket left gleaming near the riverside reeds!',
        solvedText: 'Inside waited crisp Mint Tea and sparkling Pixie Dew!',
        guilders: 30,
        rewards: [
          { id: 'mint_tea', qty: 1 },
          { id: 'pixie_dew', qty: 2 },
        ],
      },
      {
        id: 'br_bell',
        label: 'Whispering Wind Chime',
        kind: 'spell',
        requiredRune: 'give_heart',
        x: 42,
        y: 42,
        prompt: 'The bridge chime misses its warm song. Trace Give Heart to return a gentle pulse!',
        solvedText: 'Silver notes float downriver and draw a Starshard from the mist!',
        guilders: 60,
        rewards: [{ id: 'starshard', qty: 2 }],
      },
    ],
  },
  {
    id: 'explore_oasis',
    regionId: 'al_mamoon',
    title: 'Al Mamoon Oasis',
    subtitle: 'Revive dry desert springs and awaken sun-baked Nazcaän obelisks.',
    image: ASSETS.regionOasisArena,
    spots: [
      {
        id: 'oa_spring',
        label: 'Dry Oasis Basin',
        kind: 'spell',
        requiredRune: 'pulse_heal',
        x: 46,
        y: 62,
        prompt: 'The carved oasis basin is parched. Draw Healing Tear to summon clear spring water!',
        solvedText: 'Cool turquoise water bubbles up around the palms!',
        guilders: 70,
        rewards: [
          { id: 'pixie_dew', qty: 3 },
          { id: 'honey_tart', qty: 1 },
        ],
      },
      {
        id: 'oa_obelisk',
        label: 'Desert Sun Obelisk',
        kind: 'spell',
        requiredRune: 'mornstar',
        x: 24,
        y: 44,
        prompt: 'Golden sand conceals a dawn sigil. Draw Mornstar to awaken the obelisk!',
        solvedText: 'Sunlight splits the dunes and reveals a rare Sundrop!',
        guilders: 95,
        rewards: [{ id: 'sundrop', qty: 1 }],
      },
      {
        id: 'oa_bazaar',
        label: 'Spice Merchant Crate',
        kind: 'forage',
        x: 74,
        y: 54,
        prompt: 'A caravan crate brimming with cacao and sunlit amber!',
        solvedText: 'You collected rich Wild Cocoa and golden amber!',
        guilders: 45,
        rewards: [
          { id: 'wild_cocoa', qty: 2 },
          { id: 'sunlit_amber', qty: 1 },
        ],
      },
      {
        id: 'oa_portal',
        label: 'Mirage Archway',
        kind: 'spell',
        requiredRune: 'gateway',
        x: 62,
        y: 38,
        prompt: 'The desert air shimmers like glass. Draw Gateway to peek behind the mirage!',
        solvedText: 'A bundle of Fairy Chocolate tumbles safely from the hidden alcove!',
        guilders: 65,
        rewards: [{ id: 'cinnamon_roll', qty: 1 }],
      },
    ],
  },
  {
    id: 'explore_evermore',
    regionId: 'hamelin',
    title: 'Evermore Royal Courtyard',
    subtitle: 'Honor King Evan’s fountain and trace ancient starlight across the golden terrace.',
    image: ASSETS.castleEvermoreArena,
    spots: [
      {
        id: 'ev_fountain',
        label: 'Sun-Baked Fountain',
        kind: 'spell',
        requiredRune: 'frost_shard',
        x: 48,
        y: 58,
        prompt: 'Refresh the palace fountain with cool magic—trace Frost Shard!',
        solvedText: 'Sparkling arcs leap above the marble courtyard!',
        guilders: 80,
        rewards: [
          { id: 'moonberry', qty: 2 },
          { id: 'moondrop', qty: 1 },
        ],
      },
      {
        id: 'ev_star',
        label: 'Royal Star Pedestal',
        kind: 'spell',
        requiredRune: 'astra',
        x: 72,
        y: 44,
        prompt: 'An ancient pedestal awaits the five-point sigil. Trace Astra!',
        solvedText: 'Starlight chimes ring across the golden domes and bestow a Stardrop!',
        guilders: 110,
        rewards: [{ id: 'stardrop', qty: 1 }],
      },
      {
        id: 'ev_garden',
        label: 'King Evan’s Rose Urn',
        kind: 'forage',
        x: 24,
        y: 54,
        prompt: 'A quiet gift basket placed beside the royal roses!',
        solvedText: 'You picked up Cloud Ice Cream and shimmering Starshards!',
        guilders: 50,
        rewards: [
          { id: 'star_biscuit', qty: 1 },
          { id: 'starshard', qty: 2 },
        ],
      },
    ],
  },
];
