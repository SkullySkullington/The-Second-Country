import { useState } from 'react';
import {
  Volume2,
  VolumeX,
  ArrowLeft,
  Compass,
  Utensils,
  Swords,
  Check,
  BookOpen,
  FlaskConical,
  Award,
  Globe2,
  Home,
  Trophy,
  Coins,
  Lock,
  Ticket,
  Castle,
  Sprout,
  Trees,
  HelpCircle,
  Map as MapIcon,
} from 'lucide-react';
import {
  ASSETS,
  CHAPTERS,
  getItemById,
  getMaxHpForLevel,
  getMaxMpForLevel,
  getMemberDisplayName,
  getMemberEffectiveSign,
  getMemberPortrait,
  getXpToNextLevel,
  PARTY_MEMBERS,
  SIGN_META,
  TREAT_CATEGORY_LABEL,
} from '../game/data';
import {
  ALL_CHAPTERS,
  EQUIPMENT_ITEMS,
  FORAGE_SPOTS,
  FUTURE_REALM_PORTALS,
  REGIONS,
} from '../game/regions';
import {
  UNIVERSE_ERA_MAP,
  UNIVERSE_ERAS,
  UNIVERSE_LOCATIONS,
  UniverseEra,
} from '../game/universe';
import { canMetamorphose, computeEquipmentBonus, computeTreatGain } from '../game/combatLogic';
import { sound } from '../game/audio';
import {
  ChapterDef,
  EquipSlot,
  ForageSpotDef,
  HeartVirtueId,
  KingdomPlotId,
  LifeJobId,
  OakhavenProgress,
  PartyMemberDef,
  RegionId,
  SaveData,
  SolosseumTrialDef,
} from '../game/types';
import { CornerFiligree, DoubleSignIcon, LocketIcon } from './Icons';
import { CompanionTab, WizardsCompanion } from './WizardsCompanion';
import { TownHubModal } from './TownHubModal';
import { ExploreSceneModal } from './ExploreSceneModal';
import { WorldCanvas } from './WorldCanvas';
import { WishShrineModal } from './WishShrineModal';
import { KingdomModal } from './KingdomModal';
import { BloomwalkerModal } from './BloomwalkerModal';
import { ExploreHotspot } from '../game/exploration';
import { getWishHeroById, WishBannerId, WishBatchResult } from '../game/gacha';
import {
  ChapterUnlockMilestone,
  getChapterUnlockRequirementLabel,
  getNextObjectiveLabel,
  getUnlockedFeatures,
  isChapterUnlocked,
} from '../game/progression';
import { TutorialId } from '../game/tutorials';

interface WorldMapViewProps {
  save: SaveData;
  muted: boolean;
  onToggleMute: () => void;
  onSelectChapter: (chapter: ChapterDef) => void;
  onStartTrial: (trial: SolosseumTrialDef) => void;
  onFeedTreat: (memberId: PartyMemberDef['id'], itemId: string) => void;
  onTakeHeart: (virtueId: HeartVirtueId) => void;
  onGiveHeart: (virtueId: HeartVirtueId) => void;
  onCraft: (recipeId: string) => void;
  onMetamorphose: (memberId: PartyMemberDef['id']) => void;
  onSolveRiddle: (riddleId: string) => void;
  onClaimErrand: (errandId: string) => void;
  onBuyListing: (listingId: string) => void;
  onEquipItem: (slot: EquipSlot, equipId: string) => void;
  onCollectForage: (spot: ForageSpotDef) => void;
  onRestAtInn: () => void;
  onGreetGuest: (charId: string) => void;
  onClaimExploreSpot: (spot: ExploreHotspot, brilliantBonus: boolean) => void;
  onUpdateOakhavenProgress: (patch: Partial<OakhavenProgress>) => void;
  onPerformWish: (count: 1 | 10, bannerId: WishBannerId) => WishBatchResult | null;
  onBuyTickets: (qty: 1 | 10) => void;
  onEquipAlly: (heroId: string | null) => void;
  onUpgradePlot: (plotId: KingdomPlotId) => void;
  onAssignResident: (plotId: KingdomPlotId, residentId: string | null) => void;
  onPerformLifeAction: (jobId: LifeJobId) => void;
  onCollectHarvest: () => void;
  onEnactDecree: (decreeId: string) => void;
  onWalkHouse: () => void;
  onPurifyPatch: (patchId: string) => void;
  onGardenAction: () => void;
  onSimmerMeal: () => void;
  onWeaveCloth: () => void;
  onBackToTitle: () => void;
  unlockBanner?: ChapterUnlockMilestone | null;
  onDismissUnlockBanner?: () => void;
  onOpenTutorial?: (id: TutorialId) => void;
  onMaybeAutoTutorial?: (id: TutorialId) => void;
}

export function WorldMapView({
  save,
  muted,
  onToggleMute,
  onSelectChapter,
  onStartTrial,
  onFeedTreat,
  onTakeHeart,
  onGiveHeart,
  onCraft,
  onMetamorphose,
  onSolveRiddle,
  onClaimErrand,
  onBuyListing,
  onEquipItem,
  onCollectForage,
  onRestAtInn,
  onGreetGuest,
  onClaimExploreSpot,
  onUpdateOakhavenProgress,
  onPerformWish,
  onBuyTickets,
  onEquipAlly,
  onUpgradePlot,
  onAssignResident,
  onPerformLifeAction,
  onCollectHarvest,
  onEnactDecree,
  onWalkHouse,
  onPurifyPatch,
  onGardenAction,
  onSimmerMeal,
  onWeaveCloth,
  onBackToTitle,
  unlockBanner,
  onDismissUnlockBanner,
  onOpenTutorial,
  onMaybeAutoTutorial,
}: WorldMapViewProps) {
  const unlocked = getUnlockedFeatures(save);
  const [mapMode, setMapMode] = useState<'atlas' | 'valley'>(() =>
    unlocked.atlas ? 'atlas' : 'valley'
  );
  const [atlasLayer, setAtlasLayer] = useState<'regions' | UniverseEra>('regions');
  const [selectedLocId, setSelectedLocId] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number>(() => {
    const nextUncleared = ALL_CHAPTERS.find((c) => !save.clearedChapters.includes(c.id));
    return nextUncleared?.id ?? ALL_CHAPTERS[0].id;
  });
  const [panelTab, setPanelTab] = useState<'chapter' | 'camp'>('chapter');
  const [selectedMemberId, setSelectedMemberId] = useState<PartyMemberDef['id']>('bramble');
  const [justFed, setJustFed] = useState<string | null>(null);
  const [companionTab, setCompanionTab] = useState<CompanionTab | null>(null);
  const [townOpen, setTownOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [worldOpen, setWorldOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [kingdomOpen, setKingdomOpen] = useState(false);
  const [bloomwalkerOpen, setBloomwalkerOpen] = useState(false);
  const [portalPreview, setPortalPreview] = useState<string | null>(null);
  const [forageToast, setForageToast] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setForageToast(msg);
    window.setTimeout(() => setForageToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const equippedAlly = getWishHeroById(save.equippedAllyId);

  const selectedUniverseLoc =
    UNIVERSE_LOCATIONS.find((l) => l.id === selectedLocId) ?? null;

  const selectedChapter = ALL_CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0];
  const isChapterCleared = save.clearedChapters.includes(selectedChapter.id);
  const isSelectedChapterUnlocked = isChapterUnlocked(selectedChapter.id, save);
  const visibleChapters = unlocked.atlas ? ALL_CHAPTERS : ALL_CHAPTERS.filter((c) => c.id <= 3);
  const selectedMember = PARTY_MEMBERS.find((m) => m.id === selectedMemberId) ?? PARTY_MEMBERS[1];
  const selectedDisplayName = getMemberDisplayName(selectedMember, save.evolvedMembers);
  const selectedEffectiveSign = getMemberEffectiveSign(selectedMember, save.evolvedMembers);
  const memberBoost = save.boosts[selectedMember.id] ?? { atk: 0, def: 0, mag: 0, bond: 1 };
  const memberFullness = save.fullness[selectedMember.id] ?? 0;
  const canEvoSelected = canMetamorphose(selectedMember, save);
  const isEvolvedSelected = save.evolvedMembers.includes(selectedMember.id);
  const equipBonus = computeEquipmentBonus(save.equipped, EQUIPMENT_ITEMS);

  const treatItems = (['cinnamon_roll', 'blue_pudding', 'star_biscuit'] as const)
    .map((id) => ({ def: getItemById(id)!, qty: save.inventory[id] ?? 0 }))
    .filter((entry) => entry.def);

  const handleFeed = (itemId: string, label: string) => {
    const item = getItemById(itemId);
    const { isFavorite, statGain } = computeTreatGain(
      item?.treatCategory,
      selectedMember.favoriteTreatCategory,
      item?.value ?? 3
    );
    onFeedTreat(selectedMember.id, itemId);
    setJustFed(
      isFavorite
        ? `${selectedDisplayName} adored the ${label}! (+${statGain} Favorite Bonus!)`
        : `${selectedDisplayName} enjoyed the ${label}! (+${statGain})`
    );
    window.setTimeout(() => setJustFed(null), 2200);
  };

  const handleRegionPin = (regionId: RegionId) => {
    const reg = REGIONS.find((r) => r.id === regionId);
    if (!reg) return;
    sound.playClick();
    sound.startMusicLoop(reg.musicMood);
    setPortalPreview(null);
    const nextChap =
      ALL_CHAPTERS.find((c) => reg.chapterIds.includes(c.id) && !save.clearedChapters.includes(c.id)) ??
      ALL_CHAPTERS.find((c) => reg.chapterIds.includes(c.id));
    if (nextChap) {
      setSelectedChapterId(nextChap.id);
      setPanelTab('chapter');
    }
  };

  const handleForageClick = (spot: ForageSpotDef) => {
    sound.playGlorm(true);
    onCollectForage(spot);
    const summary = spot.rewards.map((r) => `${r.qty}× ${getItemById(r.id)?.name ?? r.id}`).join(', ');
    setForageToast(`Found at ${spot.label}: +${spot.guilders} G, ${summary}!`);
    window.setTimeout(() => setForageToast(null), 2800);
  };

  const activeFuturePortal = FUTURE_REALM_PORTALS.find((p) => p.id === portalPreview) ?? null;

  return (
    <div className="relative w-full h-full flex flex-col bg-[#eae0c7] text-[#2b221a] paper-grain overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3 px-4 md:px-5 py-2.5 border-b border-[#8a6a3b]/35 bg-[#f7efdd] shrink-0 z-20">
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onBackToTitle}
            className="font-display text-lg font-bold tracking-tight text-[#2b221a] flex items-center gap-1.5 whitespace-nowrap hover:text-[#9c6b1f] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>The Second Country</span>
          </button>

          <div className="hidden md:flex items-center gap-1 p-0.5 bg-[#e6d6b5] rounded-lg border border-[#8a6a3b]/25">
            <button
              onClick={() => {
                if (!unlocked.atlas) {
                  sound.playClick();
                  flashNotice('Ring the Hollow Bell (Ch. 3) to lift the mist and open the Great Atlas.');
                  return;
                }
                sound.playPageTurn();
                setMapMode('atlas');
              }}
              title={unlocked.atlas ? 'Open the Great Atlas' : 'Unlocks after Ch. 3'}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                mapMode === 'atlas'
                  ? 'bg-[#fffaf0] text-[#2b221a] shadow-sm'
                  : unlocked.atlas
                  ? 'text-[#665540]'
                  : 'text-[#8c7b63]/75'
              }`}
            >
              {unlocked.atlas ? <Globe2 className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
              <span>Great Atlas</span>
            </button>
            <button
              onClick={() => {
                sound.playPageTurn();
                setMapMode('valley');
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                mapMode === 'valley' ? 'bg-[#fffaf0] text-[#2b221a] shadow-sm' : 'text-[#665540]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Oakhaven</span>
            </button>
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-2 text-xs text-[#61503b] whitespace-nowrap shrink-0 tabular-nums">
          <span>Lv. {save.level}</span>
          <span className="hidden 2xl:inline" aria-hidden="true">·</span>
          <span className="hidden 2xl:inline">
            XP {save.xp}/{getXpToNextLevel(save.level)}
          </span>
          <span className="hidden 2xl:inline" aria-hidden="true">·</span>
          <span className="hidden 2xl:inline">
            HP {getMaxHpForLevel(save.level) + equipBonus.maxHp} / MP{' '}
            {getMaxMpForLevel(save.level) + equipBonus.maxMp}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-bold text-[#8c6421]">
            <Coins className="w-3.5 h-3.5" />
            {save.guilders} G
          </span>
          <span aria-hidden="true">·</span>
          <button
            onClick={() => setCompanionTab('heart')}
            className="inline-flex items-center gap-1 text-[#2b221a] font-semibold hover:text-[#9c6b1f] transition-colors"
          >
            <LocketIcon filledCount={Math.min(3, save.heartVirtues.length)} className="w-4 h-4" />
            <span>{save.heartVirtues.length}/8</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => {
              if (!unlocked.shrine) {
                sound.playClick();
                flashNotice('Clear Ch. 2 (Lantern Bridge) to awaken the Starlight Shrine.');
                return;
              }
              sound.playGlorm(true);
              setWishOpen(true);
              onMaybeAutoTutorial?.('shrine');
            }}
            title={unlocked.shrine ? 'Open Starlight Shrine' : 'Unlocks after Ch. 2'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              !unlocked.shrine
                ? 'bg-[#e3d4b4] text-[#7a6850] border border-[#8a6a3b]/25'
                : save.starlightTickets >= 10
                ? 'rpg-plate-gold'
                : 'rpg-plate text-[#f5e7c6] hover:text-[#ffd875]'
            }`}
          >
            {unlocked.shrine ? <Ticket className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
            <span>{unlocked.shrine ? `Shrine (${save.starlightTickets})` : 'Shrine · Ch.2'}</span>
          </button>

          <button
            onClick={() => {
              if (!unlocked.explore) {
                sound.playClick();
                flashNotice('Clear Ch. 1 (Whispering Meadow) to unlock Explore & Cast.');
                return;
              }
              sound.playPageTurn();
              setExploreOpen(true);
              onMaybeAutoTutorial?.('explore');
            }}
            title={unlocked.explore ? 'Explore & Cast Runes' : 'Unlocks after Ch. 1'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              unlocked.explore
                ? 'rpg-plate text-[#f5e7c6] hover:text-[#ffd875]'
                : 'bg-[#e3d4b4] text-[#7a6850] border border-[#8a6a3b]/25'
            }`}
          >
            {unlocked.explore ? (
              <Compass className="w-3.5 h-3.5 text-[#d9b25f]" />
            ) : (
              <Lock className="w-3 h-3" />
            )}
            <span className="hidden sm:inline">{unlocked.explore ? 'Explore' : 'Explore · Ch.1'}</span>
          </button>

          <button
            onClick={() => {
              sound.playPageTurn();
              sound.startMusicLoop('calm');
              setWorldOpen(true);
            }}
            title="Enter the hand-painted valley exploration"
            className="px-2.5 py-1.5 rounded-md rpg-plate-gold text-[#fff4d8] hover:text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Trees className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Painted World</span>
          </button>

          <button
            onClick={() => {
              if (!unlocked.town) {
                sound.playClick();
                flashNotice('Restore Courage in Ch. 1 to reopen Oakhaven Square.');
                return;
              }
              sound.playClick();
              sound.startMusicLoop('town');
              setTownOpen(true);
              onMaybeAutoTutorial?.('town');
            }}
            title={unlocked.town ? 'Visit Oakhaven Square' : 'Unlocks after Ch. 1'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              unlocked.town
                ? 'rpg-plate text-[#f5e7c6] hover:text-[#ffd875]'
                : 'bg-[#e3d4b4] text-[#7a6850] border border-[#8a6a3b]/25'
            }`}
          >
            {unlocked.town ? (
              <Home className="w-3.5 h-3.5 text-[#d9b25f]" />
            ) : (
              <Lock className="w-3 h-3" />
            )}
            <span>{unlocked.town ? 'Oakhaven' : 'Town · Ch.1'}</span>
          </button>

          <button
            onClick={() => {
              if (!unlocked.kingdom) {
                sound.playClick();
                flashNotice('Clear Ch. 1 (Whispering Meadow) to found New Oakhaven Kingdom.');
                return;
              }
              sound.playClick();
              sound.startMusicLoop('town');
              setKingdomOpen(true);
              onMaybeAutoTutorial?.('kingdom');
            }}
            title={unlocked.kingdom ? 'New Oakhaven Kingdom & Life Jobs' : 'Unlocks after Ch. 1'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              unlocked.kingdom
                ? 'rpg-plate-gold'
                : 'bg-[#e3d4b4] text-[#7a6850] border border-[#8a6a3b]/25'
            }`}
          >
            {unlocked.kingdom ? <Castle className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
            <span>{unlocked.kingdom ? 'Kingdom' : 'Kingdom · Ch.1'}</span>
          </button>

          <button
            onClick={() => {
              if (!unlocked.bloomwalker) {
                sound.playClick();
                flashNotice('Clear Ch. 1 to awaken Hearthstrider, your walking house sanctuary.');
                return;
              }
              sound.playGlorm(true);
              setBloomwalkerOpen(true);
              onMaybeAutoTutorial?.('bloomwalker');
            }}
            title={unlocked.bloomwalker ? 'Hearthstrider Walking House' : 'Unlocks after Ch. 1'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              unlocked.bloomwalker
                ? 'rpg-plate text-[#f5e7c6] hover:text-[#ffd875]'
                : 'bg-[#e3d4b4] text-[#7a6850] border border-[#8a6a3b]/25'
            }`}
          >
            {unlocked.bloomwalker ? (
              <Sprout className="w-3.5 h-3.5 text-[#87d68d]" />
            ) : (
              <Lock className="w-3 h-3" />
            )}
            <span className="hidden xl:inline">
              {unlocked.bloomwalker ? 'Sanctuary' : 'House · Ch.1'}
            </span>
          </button>

          <button
            onClick={() => {
              sound.playPageTurn();
              setCompanionTab('cover');
              onMaybeAutoTutorial?.('companion');
            }}
            className="px-2.5 py-1.5 rounded-md rpg-plate text-[#f5e7c6] hover:text-[#ffd875] text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#d9b25f]" />
            <span>Book</span>
          </button>

          {onOpenTutorial && (
            <button
              onClick={() => {
                sound.playClick();
                onOpenTutorial('map');
              }}
              aria-label="Open Pip's Field Guide"
              title="Pip's Field Guide"
              className="w-9 h-9 rounded-lg border border-[#8a6a3b]/35 bg-[#fffbf0] hover:bg-[#efe4ca] flex items-center justify-center text-[#7a5624] shrink-0 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="w-9 h-9 rounded-lg border border-[#8a6a3b]/35 bg-[#fffbf0] hover:bg-[#efe4ca] flex items-center justify-center text-[#2b221a] shrink-0 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Split: Dual Animated Map + Chapter / Camp Inspector */}
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_415px] overflow-hidden">
        {/* Map Canvas */}
        <div className="relative h-full min-h-[340px] bg-[#d9c9a6] overflow-hidden flex items-center justify-center p-4 lg:p-5">
          <div className="relative w-full max-w-full max-h-full aspect-[16/9] rounded-xl overflow-hidden shadow-[0_18px_42px_rgba(38,26,12,0.34)] border-2 border-[#7e5e32]/55 bg-[#f2e7cf]">
            <img
              src={mapMode === 'atlas' ? ASSETS.greatWorldAtlas : ASSETS.worldMap}
              alt={
                mapMode === 'atlas'
                  ? 'Great Continent Atlas showing Oakhaven, Al Mamoon, Castaway Cove, Hamelin, and future northern realms'
                  : 'Illustrated map of Oakhaven showing the village, arched stone bridge, and hilltop bell shrine'
              }
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            {/* Soft drifting translucent cloud wisps */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div
                className="absolute top-[10%] left-0 w-48 h-12 rounded-full animate-cloud-drift"
                style={{
                  background:
                    'radial-gradient(ellipse, rgba(255,252,240,0.44) 0%, rgba(255,252,240,0) 70%)',
                }}
              />
              {/* Animated tiny wooden airship silhouette sailing between Hamelin and the clouds */}
              <div className="absolute top-[28%] left-0 animate-airship-sail opacity-85">
                <svg viewBox="0 0 60 28" className="w-11 h-5 drop-shadow-[0_3px_4px_rgba(24,14,6,0.4)]">
                  <ellipse cx="30" cy="10" rx="22" ry="8" fill="#d9b984" stroke="#472d16" strokeWidth="1.6" />
                  <path d="M12 10 Q30 15 48 10" fill="none" stroke="#855a2e" strokeWidth="1.2" />
                  <path d="M23 18 L25 23 L35 23 L37 18 Z" fill="#6b4423" stroke="#361f0d" strokeWidth="1.3" />
                  <path d="M8 10 L4 5 L4 15 Z" fill="#b54531" stroke="#361f0d" strokeWidth="1.2" />
                </svg>
              </div>
            </div>

            {mapMode === 'atlas' ? (
              <>
                {/* Animated dotted airship trade routes linking the 4 playable regions */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <path
                    d="M 28 42 Q 30 58 34 72 Q 52 78 68 72 Q 74 58 78 43"
                    fill="none"
                    stroke="#fff6d4"
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.5"
                    strokeLinecap="round"
                    opacity="0.82"
                  />
                  <path
                    d="M 28 42 Q 30 58 34 72 Q 52 78 68 72 Q 74 58 78 43"
                    fill="none"
                    stroke="#754c1b"
                    strokeWidth="0.38"
                    strokeDasharray="1.8 1.5"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                </svg>

                {/* Atlas Era Layer Filter Bar (Explore the WHOLE Ni no Kuni IP!) */}
                <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-center gap-1.5 pointer-events-none">
                  <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#241a10]/88 border border-[#d6a84e]/60 shadow-lg">
                    <button
                      onClick={() => {
                        sound.playClick();
                        setAtlasLayer('regions');
                        setSelectedLocId(null);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors whitespace-nowrap ${
                        atlasLayer === 'regions'
                          ? 'bg-[#e0ae52] text-[#24190a]'
                          : 'text-[#e8d6b0] hover:text-white'
                      }`}
                    >
                      Playable Arc
                    </button>
                    {UNIVERSE_ERAS.map((era) => {
                      const active = atlasLayer === era.id;
                      return (
                        <button
                          key={era.id}
                          onClick={() => {
                            sound.playClick();
                            setAtlasLayer(era.id);
                            setPortalPreview(null);
                            setSelectedLocId(null);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors whitespace-nowrap"
                          style={
                            active
                              ? { backgroundColor: era.color, color: '#fffdf7' }
                              : { color: '#e8d6b0' }
                          }
                        >
                          {era.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {atlasLayer === 'regions' ? (
                  <>
                    {/* 4 Playable Region Pins */}
                    {REGIONS.map((reg) => {
                      const regionChaps = ALL_CHAPTERS.filter((c) => reg.chapterIds.includes(c.id));
                      const allDone = regionChaps.every((c) => save.clearedChapters.includes(c.id));
                      const active = selectedChapter.regionId === reg.id;
                      return (
                        <button
                          key={reg.id}
                          onClick={() => handleRegionPin(reg.id)}
                          style={{ left: `${reg.atlasX}%`, top: `${reg.atlasY}%` }}
                          className="absolute -translate-x-1/2 -translate-y-6 group flex flex-col items-center focus:outline-none z-10"
                        >
                          <div className="relative w-11 h-11 flex items-center justify-center">
                            {active && (
                              <span className="absolute top-1/2 left-1/2 w-11 h-11 rounded-full border-2 border-[#fff2b2] animate-pin-halo pointer-events-none" />
                            )}
                            <div
                              className="w-11 h-11 rounded-full flex items-center justify-center font-display font-bold text-sm shadow-[0_8px_18px_rgba(24,14,6,0.48)] border-2 border-[#fff5d6] text-[#fffdf5] transition-transform group-hover:scale-110"
                              style={{ backgroundColor: allDone ? '#2e5538' : reg.color }}
                            >
                              {allDone ? <Check className="w-5 h-5" /> : reg.chapterIds[0]}
                            </div>
                          </div>
                          <span
                            className={`mt-1 px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap shadow-md border ${
                              active
                                ? 'bg-[#261a10] text-[#ffefd0] border-[#e0ae52]'
                                : 'bg-[#fcf7ea]/95 text-[#2b221a] border-[#7a5f3b]/45'
                            }`}
                          >
                            {reg.name}
                          </span>
                        </button>
                      );
                    })}

                    {/* Quick pins for the 3 IP Crossover castle chapters (Ch 7–9) */}
                    {ALL_CHAPTERS.filter((c) => c.id >= 7).map((ch) => {
                      const cleared = save.clearedChapters.includes(ch.id);
                      const open = isChapterUnlocked(ch.id, save);
                      const active = selectedChapter.id === ch.id;
                      return (
                        <button
                          key={ch.id}
                          onClick={() => {
                            sound.playClick();
                            setSelectedChapterId(ch.id);
                            setPanelTab('chapter');
                          }}
                          style={{ left: `${ch.mapX}%`, top: `${ch.mapY}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none z-10"
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-xs shadow-lg border-2 border-[#fff4cf] text-[#fffdf5] transition-transform group-hover:scale-110 ${
                              active
                                ? 'scale-115 bg-[#b84a35]'
                                : cleared
                                ? 'bg-[#2e5538]'
                                : open
                                ? 'bg-[#6e4e96]'
                                : 'bg-[#40352b]/90 opacity-80'
                            }`}
                          >
                            {cleared ? <Check className="w-3.5 h-3.5" /> : open ? ch.id : <Lock className="w-3 h-3" />}
                          </div>
                          <span className="mt-0.5 px-2 py-0.5 rounded bg-[#231910]/90 text-[#ffefc9] text-[10px] font-semibold whitespace-nowrap border border-[#e0ae52]/60">
                            {ch.title.replace(' Courtyard', '').replace(' Gate', '')}
                          </span>
                        </button>
                      );
                    })}

                    {/* 3 Sealed Future Expansion Star-Gates */}
                    {FUTURE_REALM_PORTALS.map((portal) => (
                      <button
                        key={portal.id}
                        onClick={() => {
                          sound.playClick();
                          setPortalPreview(portal.id);
                        }}
                        style={{ left: `${portal.atlasX}%`, top: `${portal.atlasY}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none z-10"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#362c47]/90 border-2 border-dashed border-[#dfd0ff] flex items-center justify-center text-[#f1e8ff] shadow-md group-hover:scale-110 transition-transform">
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                        <span className="mt-1 px-2 py-0.5 rounded bg-[#231b30]/88 text-[#eee3ff] text-[10px] font-semibold whitespace-nowrap border border-[#a98fd9]/50">
                          {portal.name}
                        </span>
                      </button>
                    ))}
                  </>
                ) : (
                  /* IP Era Location Pins (White Witch / Revenant Kingdom / 2019 Movie / Cross Worlds) */
                  UNIVERSE_LOCATIONS.filter((l) => l.era === atlasLayer).map((loc) => {
                    const era = UNIVERSE_ERA_MAP[loc.era];
                    const active = selectedLocId === loc.id;
                    return (
                      <button
                        key={loc.id}
                        onClick={() => {
                          sound.playClick();
                          setSelectedLocId(loc.id);
                          if (loc.linkedChapterId) {
                            setSelectedChapterId(loc.linkedChapterId);
                            setPanelTab('chapter');
                          }
                        }}
                        style={{ left: `${loc.atlasX}%`, top: `${loc.atlasY}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none z-10"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 border-[#fff7dc] shadow-xl text-[#fffdf5] transition-transform ${
                            active ? 'scale-120' : 'group-hover:scale-110'
                          }`}
                          style={{ backgroundColor: loc.color }}
                        >
                          <Globe2 className="w-4 h-4" />
                        </div>
                        <span
                          className="mt-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap shadow-md border border-[#fff2c2]/60"
                          style={{
                            backgroundColor: active ? era.color : 'rgba(34,24,14,0.92)',
                            color: '#fff8e8',
                          }}
                        >
                          {loc.name}
                        </span>
                      </button>
                    );
                  })
                )}

                {/* Interactive Forage Treasure Sparkles */}
                {FORAGE_SPOTS.filter((sp) => !save.forageClaimed.includes(sp.id)).map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => handleForageClick(spot)}
                    title={`Collect ${spot.label}`}
                    aria-label={`Forage ${spot.label}`}
                    style={{ left: `${spot.mapX}%`, top: `${spot.mapY}%` }}
                    className="absolute z-20 animate-sparkle-bob cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 28 28"
                      className="w-7 h-7 drop-shadow-[0_0_8px_rgba(255,222,102,0.9)]"
                      aria-hidden="true"
                    >
                      <path
                        d="M14 2 L16.9 11.1 L26 14 L16.9 16.9 L14 26 L11.1 16.9 L2 14 L11.1 11.1 Z"
                        fill="#ffe68a"
                        stroke="#5e3e12"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <circle cx="14" cy="14" r="2.2" fill="#fffdf2" />
                    </svg>
                  </button>
                ))}

                {/* IP Location Lore Popover */}
                {selectedUniverseLoc && (
                  <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-30 rounded-xl bg-[#241a10]/95 border border-[#e0ae52]/75 p-3.5 text-[#fff6e2] shadow-2xl animate-page-in">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#f0c76e]">
                          {UNIVERSE_ERA_MAP[selectedUniverseLoc.era].label} · {selectedUniverseLoc.kind}
                        </div>
                        <div className="font-display text-lg font-bold leading-tight">
                          {selectedUniverseLoc.name}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedLocId(null)}
                        className="text-xs text-[#d6ba86] hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-xs text-[#f0e3c6] mt-1 leading-snug">
                      {selectedUniverseLoc.description}
                    </p>
                    <div className="mt-1.5 text-[11px] text-[#e0c894]">
                      <strong>Residents:</strong> {selectedUniverseLoc.residents.join(', ')}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      {selectedUniverseLoc.linkedChapterId && (() => {
                        const open = isChapterUnlocked(selectedUniverseLoc.linkedChapterId, save);
                        return (
                          <button
                            disabled={!open}
                            onClick={() => {
                              const ch = ALL_CHAPTERS.find(
                                (c) => c.id === selectedUniverseLoc.linkedChapterId
                              );
                              if (ch) onSelectChapter(ch);
                            }}
                            className={`px-3 py-1.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1 ${
                              open
                                ? 'bg-[#b54531] hover:bg-[#cb553e] text-white'
                                : 'bg-[#4f4236] text-[#cbbda4] cursor-not-allowed'
                            }`}
                          >
                            {!open && <Lock className="w-3 h-3" />}
                            <span>
                              {open
                                ? `Travel & Battle (Ch.${selectedUniverseLoc.linkedChapterId})`
                                : getChapterUnlockRequirementLabel(selectedUniverseLoc.linkedChapterId)}
                            </span>
                          </button>
                        );
                      })()}
                      <button
                        onClick={() => setCompanionTab('realms')}
                        className="px-3 py-1.5 rounded-md bg-[#3c2d1d] hover:bg-[#523d28] border border-[#c8963e]/60 text-[#ffefd0] text-[11px] font-semibold"
                      >
                        Full Encyclopedia
                      </button>
                    </div>
                  </div>
                )}

                {/* Future Expansion Preview Toast */}
                {activeFuturePortal && (
                  <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-sm z-30 rounded-xl bg-[#251c33]/95 border border-[#b99ee8]/65 p-3.5 text-[#f6eeff] shadow-xl animate-page-in">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#d1b9ff]">
                          {activeFuturePortal.subtitle}
                        </div>
                        <div className="font-display text-base font-bold leading-tight">
                          {activeFuturePortal.name}
                        </div>
                      </div>
                      <button
                        onClick={() => setPortalPreview(null)}
                        className="text-xs text-[#ccb7f5] hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-xs text-[#e5d8fb] mt-1 leading-snug">
                      {activeFuturePortal.teaser}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Oakhaven Valley Close-Up Pins (Ch 1–3) */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <path
                    d="M 29 64 Q 38 66 49 57 Q 64 46 83 26"
                    fill="none"
                    stroke="#fff4cf"
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.6"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                </svg>

                {CHAPTERS.map((chap) => {
                  const cleared = save.clearedChapters.includes(chap.id);
                  const open = isChapterUnlocked(chap.id, save);
                  const active = chap.id === selectedChapter.id;
                  return (
                    <button
                      key={chap.id}
                      onClick={() => {
                        sound.playClick();
                        setSelectedChapterId(chap.id);
                        setPanelTab('chapter');
                      }}
                      style={{ left: `${chap.mapX}%`, top: `${chap.mapY}%` }}
                      className="absolute -translate-x-1/2 -translate-y-6 group flex flex-col items-center focus:outline-none z-10"
                    >
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        {active && open && (
                          <span className="absolute top-1/2 left-1/2 w-12 h-12 rounded-full border-2 border-[#fff2b2] animate-pin-halo pointer-events-none" />
                        )}
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-base transition-transform shadow-[0_8px_18px_rgba(24,14,6,0.45)] border-2 ${
                            active
                              ? 'scale-110 bg-[#e8b346] text-[#261808] border-[#fff7d6]'
                              : cleared
                              ? 'bg-[#2e5538] text-[#f6f1e3] border-[#ebd9a8]'
                              : open
                              ? 'bg-[#b54531] text-[#fff6ea] border-[#fae7bd]'
                              : 'bg-[#43372c]/90 text-[#c9bca4] border-[#9c8c72]/60'
                          }`}
                        >
                          {cleared ? <Check className="w-5 h-5" /> : open ? chap.id : <Lock className="w-4 h-4" />}
                        </div>
                      </div>
                      <span className="mt-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap shadow-md border bg-[#fcf7ea]/95 text-[#2b221a] border-[#7a5f3b]/40">
                        {chap.title}
                      </span>
                    </button>
                  );
                })}
              </>
            )}

            {/* Roaming living party sprites gliding smoothly to the selected region/chapter */}
            {atlasLayer === 'regions' && (
              <div
                style={{
                  left: `${
                    mapMode === 'atlas'
                      ? (REGIONS.find((r) => r.id === selectedChapter.regionId)?.atlasX ?? selectedChapter.mapX) - 5
                      : selectedChapter.mapX - 6
                  }%`,
                  top: `${
                    mapMode === 'atlas'
                      ? (REGIONS.find((r) => r.id === selectedChapter.regionId)?.atlasY ?? selectedChapter.mapY) + 1
                      : selectedChapter.mapY - 1
                  }%`,
                }}
                className="absolute z-15 pointer-events-none transition-all duration-700 ease-out -translate-x-1/2 -translate-y-full flex items-end gap-0.5 drop-shadow-[0_6px_8px_rgba(22,14,6,0.5)]"
                aria-hidden="true"
              >
                <img
                  src={ASSETS.cutLinden}
                  alt=""
                  className="h-12 w-auto object-contain animate-walk-bob"
                  style={{ animationDuration: '1.15s' }}
                />
                <img
                  src={ASSETS.cutBramble}
                  alt=""
                  className="h-9 w-auto object-contain animate-float-soft -ml-1"
                  style={{ animationDuration: '1.9s' }}
                />
              </div>
            )}

            {/* Ambient gliding birds over the Great Atlas */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
              <div
                className="absolute top-[16%] left-0 animate-bird-glide opacity-65"
                style={{ '--dur': '34s', '--delay': '-8s' } as React.CSSProperties}
              >
                <svg width="20" height="10" viewBox="0 0 24 12" fill="none" className="animate-bird-flap">
                  <path d="M1 8 Q6 1 12 7 Q18 1 23 8" stroke="#fff9eb" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Living Companion Dispatch Bubble (after Shrine unlocks) or gentle Objective Whisper */}
            {!selectedUniverseLoc && !activeFuturePortal && (
              unlocked.shrine ? (
                <button
                  onClick={() => {
                    sound.playGlorm(true);
                    setWishOpen(true);
                  }}
                  className="hidden sm:flex absolute bottom-3 left-3 z-20 max-w-[330px] items-center gap-2.5 px-3 py-2 rounded-xl bg-[#241a10]/90 hover:bg-[#332416]/95 border border-[#e0ae52]/65 text-left text-[#fff6e0] shadow-xl transition-colors"
                >
                  <img
                    src={
                      equippedAlly
                        ? equippedAlly.portraitKind === 'bramble'
                          ? ASSETS.portraitBramble
                          : equippedAlly.portraitKind === 'pebblefin'
                          ? ASSETS.portraitPebblefin
                          : equippedAlly.portraitKind === 'galewisp'
                          ? ASSETS.portraitGalewisp
                          : equippedAlly.portraitKind === 'elder'
                          ? ASSETS.portraitElder
                          : equippedAlly.portraitKind === 'vesper'
                          ? ASSETS.portraitVesper
                          : equippedAlly.portraitKind === 'pip'
                          ? ASSETS.portraitPip
                          : ASSETS.portraitLinden
                        : ASSETS.portraitPip
                    }
                    alt={equippedAlly ? equippedAlly.name : 'Pip'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover border border-[#f0c766]/80 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-[#f0c766] truncate">
                      {equippedAlly
                        ? `${equippedAlly.name} · ${'★'.repeat(equippedAlly.rarity)}`
                        : `Pip · ${save.starlightTickets} Starlight Tickets`}
                    </div>
                    <div className="text-[11px] text-[#f0e3c6] leading-snug line-clamp-2">
                      {equippedAlly
                        ? `“${equippedAlly.mapChatter}”`
                        : '“The shrine beyond the ridge still answers old promises.”'}
                    </div>
                  </div>
                </button>
              ) : (
                <div className="hidden sm:flex absolute bottom-3 left-3 z-20 max-w-[320px] items-center gap-2.5 px-3 py-2 rounded-xl bg-[#241a10]/90 border border-[#e0ae52]/55 text-left text-[#fff6e0] shadow-xl pointer-events-none">
                  <img
                    src={ASSETS.portraitPip}
                    alt="Pip"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-lg object-cover border border-[#f0c766]/70 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#f0c766]">
                      Current Goal
                    </div>
                    <div className="text-[11px] text-[#f0e3c6] leading-snug">
                      {getNextObjectiveLabel(save)}
                    </div>
                  </div>
                </div>
              )
            )}

            {/* Unlock Celebration Ribbon after clearing milestone chapters (Ch. 1, 2, 3, 6) */}
            {unlockBanner && (
              <div className="absolute top-3 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-30 rounded-xl rpg-plate px-5 py-4 text-[#fff6e0] shadow-2xl animate-page-in">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f0c766]">
                      Chapter {unlockBanner.chapterId} Cleared · New Paths Opened
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#fffaf0] leading-tight mt-0.5">
                      {unlockBanner.headline}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      onDismissUnlockBanner?.();
                    }}
                    className="text-xs font-semibold text-[#f0c766] hover:text-[#ffe494] whitespace-nowrap pt-0.5"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="text-xs text-[#efe0be] mt-1.5 leading-snug">
                  {unlockBanner.description}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {unlockBanner.unlockedLabels.map((lbl) => (
                    <span
                      key={lbl}
                      className="px-2 py-0.5 rounded bg-[#3b2c1d] border border-[#d4a44a]/45 text-[10px] font-semibold text-[#ffebb4]"
                    >
                      ◆ {lbl}
                    </span>
                  ))}
                  {unlockBanner.bonusTickets && (
                    <span className="px-2 py-0.5 rounded bg-[#4f3a18] border border-[#f5d073]/65 text-[10px] font-bold text-[#ffe89a]">
                      +{unlockBanner.bonusTickets} Starlight Tickets
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Forage / Locked Feature Notice Toast */}
            {forageToast && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 max-w-[92%] px-4 py-2 rounded-xl bg-[#241a10]/94 border border-[#e0ae52]/70 text-[#ffefd0] text-xs font-semibold shadow-xl animate-page-in text-center">
                {forageToast}
              </div>
            )}

            <CornerFiligree className="absolute top-2.5 left-2.5 w-6 h-6 text-[#5d421d]/75 pointer-events-none" />
            <CornerFiligree flipX className="absolute top-2.5 right-2.5 w-6 h-6 text-[#5d421d]/75 pointer-events-none" />
            <CornerFiligree flipY className="absolute bottom-2.5 left-2.5 w-6 h-6 text-[#5d421d]/75 pointer-events-none" />
            <CornerFiligree flipX flipY className="absolute bottom-2.5 right-2.5 w-6 h-6 text-[#5d421d]/75 pointer-events-none" />
          </div>
        </div>

        {/* Right Side Inspector: Chapter Brief / Camp & Treats */}
        <aside className="relative h-full overflow-y-auto border-t lg:border-t-0 lg:border-l border-[#8a6a3b]/35 bg-[#faf4e6] p-5 flex flex-col">
          {/* Progressive Chapter Strip (Book I first, then Books II–III after Ch. 3) */}
          <div className="flex flex-wrap items-center gap-1 mb-3 shrink-0">
            {visibleChapters.map((ch) => {
              const cleared = save.clearedChapters.includes(ch.id);
              const open = isChapterUnlocked(ch.id, save);
              const active = ch.id === selectedChapter.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedChapterId(ch.id);
                    setPanelTab('chapter');
                  }}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap border inline-flex items-center gap-1 transition-colors ${
                    active
                      ? 'bg-[#2b2117] text-[#ffefc9] border-[#c8963e]'
                      : cleared
                      ? 'bg-[#eef6ee] text-[#2e5538] border-[#3d784d]/45'
                      : open
                      ? 'bg-[#fffaf0] text-[#5e4d38] border-[#8a6a3b]/25 hover:bg-[#efe3c6]'
                      : 'bg-[#eee5d2] text-[#948369] border-[#8a6a3b]/20'
                  }`}
                >
                  {!open && <Lock className="w-2.5 h-2.5" />}
                  <span>Ch.{ch.id}</span>
                </button>
              );
            })}
            {!unlocked.atlas && (
              <span className="ml-1 text-[10px] font-medium text-[#8a7659]">
                + Books II–III after Ch. 3
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#e8dab9] rounded-lg mb-4 shrink-0">
            <button
              onClick={() => setPanelTab('chapter')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                panelTab === 'chapter'
                  ? 'bg-[#fffaf0] text-[#2b221a] shadow-sm'
                  : 'text-[#665640] hover:text-[#2b221a]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Chapter</span>
            </button>
            <button
              onClick={() => setPanelTab('camp')}
              className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                panelTab === 'camp'
                  ? 'bg-[#fffaf0] text-[#2b221a] shadow-sm'
                  : 'text-[#665640] hover:text-[#2b221a]'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Camp &amp; Treats</span>
            </button>
          </div>

          {panelTab === 'chapter' ? (
            <div className="flex-1 flex flex-col">
              <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[#8a6a3b]/40 shadow-sm bg-[#2a221a]">
                <img
                  src={selectedChapter.arenaImage}
                  alt={selectedChapter.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-3.5 flex items-center gap-2 text-xs text-[#6e5b42]">
                <span>Chapter {selectedChapter.id}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedChapter.region}</span>
                {isChapterCleared && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#2e5538] font-semibold">Cleared</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-2xl font-bold text-[#2b221a] mt-0.5">
                {selectedChapter.title}
              </h2>

              <p className="text-xs text-[#574938] mt-1.5 leading-relaxed">
                Virtue: <strong className="text-[#2b221a]">{selectedChapter.heartPiece}</strong> —{' '}
                {selectedChapter.heartMeaning}
              </p>

              <div className="mt-3.5 pt-3 border-t border-[#8a6a3b]/25 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#665540]">
                  <span>Encountered Foes</span>
                  <span className="tabular-nums">Rec. Lv. {selectedChapter.recommendedLv}</span>
                </div>
                {selectedChapter.enemies.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between py-0.5 text-sm text-[#2b221a]"
                  >
                    <div className="flex items-center gap-2">
                      <DoubleSignIcon sign={e.sign} doubleSign={e.doubleSign} className="w-4 h-4" />
                      <span className="font-medium text-xs">{e.name}</span>
                      <span className="text-[11px] text-[#7a6549]">{e.genus}</span>
                    </div>
                    <span className="text-[11px] text-[#665540] tabular-nums">
                      {SIGN_META[e.sign].label} · {e.maxHp} HP
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#8a6a3b]/25 grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    if (!unlocked.alchemy) {
                      sound.playClick();
                      flashNotice('Clear Ch. 1 to awaken the Alchemy Cauldron.');
                      return;
                    }
                    setCompanionTab('alchemy');
                  }}
                  className={`py-2 px-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                    unlocked.alchemy
                      ? 'bg-[#efe3c6] hover:bg-[#e5d4ac] border-[#8a6a3b]/30 text-[#3a2c1c]'
                      : 'bg-[#eae0cb]/70 border-[#8a6a3b]/20 text-[#96856b]'
                  }`}
                >
                  {unlocked.alchemy ? (
                    <FlaskConical className="w-3.5 h-3.5 text-[#2f6c94] shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 shrink-0" />
                  )}
                  <span>Alchemy</span>
                </button>
                <button
                  onClick={() => {
                    if (!unlocked.swift) {
                      sound.playClick();
                      flashNotice('Clear Ch. 1 to open Swift Solutions errands.');
                      return;
                    }
                    setCompanionTab('swift');
                  }}
                  className={`py-2 px-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                    unlocked.swift
                      ? 'bg-[#efe3c6] hover:bg-[#e5d4ac] border-[#8a6a3b]/30 text-[#3a2c1c]'
                      : 'bg-[#eae0cb]/70 border-[#8a6a3b]/20 text-[#96856b]'
                  }`}
                >
                  {unlocked.swift ? (
                    <Award className="w-3.5 h-3.5 text-[#b8842e] shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 shrink-0" />
                  )}
                  <span>Errands</span>
                </button>
                <button
                  onClick={() => {
                    if (!unlocked.trials) {
                      sound.playClick();
                      flashNotice('Clear Ch. 2 (Lantern Bridge) to open Solosseum Trials.');
                      return;
                    }
                    sound.playClick();
                    sound.startMusicLoop('town');
                    setTownOpen(true);
                  }}
                  className={`py-2 px-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                    unlocked.trials
                      ? 'bg-[#efe3c6] hover:bg-[#e5d4ac] border-[#8a6a3b]/30 text-[#3a2c1c]'
                      : 'bg-[#eae0cb]/70 border-[#8a6a3b]/20 text-[#96856b]'
                  }`}
                >
                  {unlocked.trials ? (
                    <Trophy className="w-3.5 h-3.5 text-[#6e4e96] shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 shrink-0" />
                  )}
                  <span>Trials</span>
                </button>
              </div>

              <div className="mt-auto pt-4">
                <button
                  disabled={!isSelectedChapterUnlocked}
                  onClick={() => onSelectChapter(selectedChapter)}
                  className={`w-full py-3.5 px-5 rounded-lg font-display font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors ${
                    isSelectedChapterUnlocked
                      ? 'bg-[#b54531] hover:bg-[#cc543d] text-[#fff8ee]'
                      : 'bg-[#c9bba1] text-[#665640] cursor-not-allowed shadow-none'
                  }`}
                >
                  {isSelectedChapterUnlocked ? (
                    <>
                      <Swords className="w-4 h-4" />
                      <span>{isChapterCleared ? 'Replay Battle' : 'Enter Battle'}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>{getChapterUnlockRequirementLabel(selectedChapter.id)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="grid grid-cols-4 gap-1.5">
                {PARTY_MEMBERS.map((m) => {
                  const active = m.id === selectedMember.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMemberId(m.id)}
                      className={`p-1.5 rounded-lg border flex flex-col items-center gap-1 transition-colors ${
                        active
                          ? 'bg-[#2b2117] text-[#fff2d2] border-[#c8963e]'
                          : 'bg-[#fffbf2] text-[#4f4132] border-[#8a6a3b]/28 hover:bg-[#efe4ca]'
                      }`}
                    >
                      <img
                        src={getMemberPortrait(m.id)}
                        alt={m.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-md object-cover border border-[#8a6a3b]/30"
                      />
                      <span className="text-[11px] font-semibold leading-none truncate w-full text-center">
                        {m.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3.5 rounded-xl bg-[#f0e3c6] border border-[#8a6a3b]/35 p-3.5 flex items-center gap-3.5">
                <img
                  src={getMemberPortrait(selectedMember.id)}
                  alt={selectedDisplayName}
                  referrerPolicy="no-referrer"
                  className={`w-20 h-20 rounded-xl object-cover border-2 shadow-sm shrink-0 bg-[#f9f1df] ${
                    isEvolvedSelected ? 'border-[#e0ae52]' : 'border-[#b88735]/65'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <DoubleSignIcon
                      sign={selectedEffectiveSign.sign}
                      doubleSign={selectedEffectiveSign.doubleSign}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="font-display text-base font-bold text-[#2b221a] truncate">
                      {selectedDisplayName}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#665540]">
                    {selectedMember.genus} · Bond Lv. {memberBoost.bond}
                  </div>
                  {selectedMember.favoriteTreatCategory && (
                    <div className="text-[11px] text-[#9c5222] font-semibold mt-0.5">
                      Loves {TREAT_CATEGORY_LABEL[selectedMember.favoriteTreatCategory]}
                    </div>
                  )}
                  {!selectedMember.isWizard && (
                    <div className="mt-1.5 flex items-center gap-2 text-[10px] text-[#665540]">
                      <span>Fullness</span>
                      <div className="flex-1 h-1.5 rounded-full bg-[#d3c19e] overflow-hidden">
                        <div
                          className="h-full bg-[#b8842e]"
                          style={{ width: `${(memberFullness / 10) * 100}%` }}
                        />
                      </div>
                      <span className="tabular-nums">{memberFullness}/10</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedMember.evolutionDropId && !isEvolvedSelected && (
                <button
                  disabled={!canEvoSelected}
                  onClick={() => {
                    onMetamorphose(selectedMember.id);
                    setJustFed(`${selectedMember.name} metamorphosed into ${selectedMember.evolvedName}!`);
                    window.setTimeout(() => setJustFed(null), 2600);
                  }}
                  className="mt-3 w-full py-2 px-3 rounded-lg bg-[#b54531] hover:bg-[#cc543d] disabled:opacity-45 disabled:cursor-not-allowed text-[#fff8ee] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="text-[10px] leading-none" aria-hidden="true">◆</span>
                  <span>
                    {canEvoSelected
                      ? `Metamorphose → ${selectedMember.evolvedName}`
                      : `Needs ${getItemById(selectedMember.evolutionDropId)?.name} to Evolve`}
                  </span>
                </button>
              )}

              <div className="mt-3 grid grid-cols-3 gap-2 text-center py-2.5 border-y border-[#8a6a3b]/25 tabular-nums">
                <div>
                  <div className="text-lg font-display font-bold text-[#2b221a]">
                    {selectedMember.baseAtk + memberBoost.atk + equipBonus.atk}
                  </div>
                  <div className="text-[11px] text-[#665540]">Attack</div>
                </div>
                <div>
                  <div className="text-lg font-display font-bold text-[#2b221a]">
                    {selectedMember.baseDef + memberBoost.def + equipBonus.def}
                  </div>
                  <div className="text-[11px] text-[#665540]">Defense</div>
                </div>
                <div>
                  <div className="text-lg font-display font-bold text-[#2b221a]">
                    {selectedMember.baseMag + memberBoost.mag + equipBonus.mag}
                  </div>
                  <div className="text-[11px] text-[#665540]">Magic</div>
                </div>
              </div>

              {justFed && (
                <div className="mt-2.5 text-center text-xs font-semibold text-[#2e5538]">
                  {justFed}
                </div>
              )}

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#665540]">
                  <span>Feed a Treat</span>
                  <button
                    onClick={() => {
                      if (!unlocked.town) {
                        sound.playClick();
                        flashNotice('Clear Ch. 1 to reopen Oakhaven Square’s Bakery & Shop.');
                        return;
                      }
                      setTownOpen(true);
                    }}
                    className={`font-medium ${unlocked.town ? 'text-[#2f6c94] hover:underline' : 'text-[#8c7b63]'}`}
                  >
                    {unlocked.town ? 'Buy more' : 'Shop · Ch.1'}
                  </button>
                </div>
                {treatItems.map(({ def, qty }) => {
                  const isFav =
                    Boolean(def.treatCategory) &&
                    def.treatCategory === selectedMember.favoriteTreatCategory;
                  return (
                    <button
                      key={def.id}
                      disabled={qty <= 0}
                      onClick={() => handleFeed(def.id, def.name)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-between text-left transition-colors ${
                        isFav
                          ? 'border-[#c8963e] bg-[#fff5d6] hover:bg-[#ffebb0]'
                          : 'border-[#8a6a3b]/30 bg-[#fffbf2] hover:bg-[#fff0cc]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#2b221a]">
                          {def.name} {isFav ? '★ Favorite' : ''}
                        </div>
                        <div className="text-[11px] text-[#665540]">{def.shortDesc}</div>
                      </div>
                      <span className="text-xs font-semibold text-[#8c6421] tabular-nums">
                        x{qty}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </main>

      {/* Openable Antique Leather Wizard's Companion Grimoire */}
      {companionTab && (
        <WizardsCompanion
          initialTab={companionTab}
          save={save}
          onClose={() => setCompanionTab(null)}
          onOpenTutorial={onOpenTutorial}
          onTakeHeart={onTakeHeart}
          onGiveHeart={onGiveHeart}
          onCraft={onCraft}
          onMetamorphose={onMetamorphose}
          onSolveRiddle={onSolveRiddle}
          onClaimErrand={onClaimErrand}
        />
      )}

      {/* Interactive Twilight Oakhaven Square Town Hub */}
      {townOpen && (
        <TownHubModal
          save={save}
          onClose={() => {
            setTownOpen(false);
            sound.startMusicLoop('map');
          }}
          onOpenTutorial={() => onOpenTutorial?.('town')}
          onOpenCompanion={(tab) => {
            setTownOpen(false);
            setCompanionTab(tab);
          }}
          onBuyListing={onBuyListing}
          onEquipItem={onEquipItem}
          onRestAtInn={onRestAtInn}
          onGreetGuest={onGreetGuest}
          onStartTrial={(trial) => {
            setTownOpen(false);
            onStartTrial(trial);
          }}
        />
      )}

      {/* Interactive Walkable Exploration & DS-Style Spell Casting */}
      {exploreOpen && (
        <ExploreSceneModal
          save={save}
          onClaimSpot={onClaimExploreSpot}
          onClose={() => setExploreOpen(false)}
        />
      )}

      {worldOpen && (
        <WorldCanvas
          progress={save.oakhavenProgress}
          onUpdateProgress={onUpdateOakhavenProgress}
          muted={save.muted}
          onToggleMute={onToggleMute}
          onClose={() => {
            setWorldOpen(false);
            sound.startMusicLoop('map');
          }}
        />
      )}

      {/* Multi-Era Starlight Wish Shrine (Gacha) */}
      {wishOpen && (
        <WishShrineModal
          save={save}
          onClose={() => setWishOpen(false)}
          onPerformWish={onPerformWish}
          onBuyTickets={onBuyTickets}
          onEquipAlly={onEquipAlly}
        />
      )}

      {/* New Oakhaven Kingdom Builder & Fantasy Life i Jobs */}
      {kingdomOpen && (
        <KingdomModal
          save={save}
          onClose={() => {
            setKingdomOpen(false);
            sound.startMusicLoop('map');
          }}
          onOpenTutorial={() => onOpenTutorial?.('kingdom')}
          onOpenBloomwalker={() => {
            setKingdomOpen(false);
            setBloomwalkerOpen(true);
            onMaybeAutoTutorial?.('bloomwalker');
          }}
          onUpgradePlot={onUpgradePlot}
          onAssignResident={onAssignResident}
          onPerformLifeAction={onPerformLifeAction}
          onCollectHarvest={onCollectHarvest}
          onEnactDecree={onEnactDecree}
        />
      )}

      {/* Bloomwalker Walking House Sanctuary (Exterior Blight + Interior Workshop) */}
      {bloomwalkerOpen && (
        <BloomwalkerModal
          save={save}
          onClose={() => {
            setBloomwalkerOpen(false);
            sound.startMusicLoop('map');
          }}
          onOpenTutorial={() => onOpenTutorial?.('bloomwalker')}
          onOpenKingdom={() => {
            setBloomwalkerOpen(false);
            setKingdomOpen(true);
            onMaybeAutoTutorial?.('kingdom');
          }}
          onOpenAlchemy={() => {
            setBloomwalkerOpen(false);
            setCompanionTab('alchemy');
          }}
          onWalkHouse={onWalkHouse}
          onPurifyPatch={onPurifyPatch}
          onGardenAction={onGardenAction}
          onSimmerMeal={onSimmerMeal}
          onWeaveCloth={onWeaveCloth}
        />
      )}
    </div>
  );
}
