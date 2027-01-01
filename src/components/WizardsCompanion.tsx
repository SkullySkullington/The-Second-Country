import { useState } from 'react';
import {
  BookOpen,
  FlaskConical,
  Heart,
  ScrollText,
  Sparkles,
  Wand2,
  X,
  Check,
  Lock,
  ArrowUpCircle,
  Award,
  Globe2,
  Compass,
  HelpCircle,
} from 'lucide-react';
import {
  ASSETS,
  CHAPTERS,
  getItemById,
  getMemberDisplayName,
  getMemberEffectiveSign,
  getMemberPortrait,
  PARTY_MEMBERS,
  SIGN_META,
  TREAT_CATEGORY_LABEL,
} from '../game/data';
import {
  canCraftRecipe,
  canMetamorphose,
  computeEquipmentBonus,
  getErrandProgress,
  getMeritPerks,
} from '../game/combatLogic';
import { computeKingdomCombatBonus } from '../game/kingdom';
import { EQUIPMENT_ITEMS } from '../game/regions';
import { TUTORIAL_GUIDES, TUTORIAL_ORDER, TutorialId } from '../game/tutorials';
import {
  ALCHEMY_RECIPES,
  EIGHT_VIRTUES,
  GREAT_REALMS_CODEX,
  HORACE_RIDDLES,
  SPELL_ENTRIES,
  SWIFT_SOLUTIONS_ERRANDS,
  TALES_OF_WONDER,
} from '../game/lore';
import {
  UNIVERSE_CHARACTERS,
  UNIVERSE_ERA_MAP,
  UNIVERSE_ERAS,
  UNIVERSE_LOCATIONS,
  UniverseEra,
} from '../game/universe';
import { sound } from '../game/audio';
import { findRecipeByPair, RuneId } from '../game/runeLogic';
import {
  CONTENT_ROADMAP,
  getSagaProgress,
  SAGA_BOOKS,
  SAGA_VERSION,
  STORY_THREADS,
} from '../game/saga';
import { WISH_HEROES } from '../game/gacha';
import { HeartVirtueId, PartyMemberDef, SaveData } from '../game/types';
import { getUnlockedFeatures } from '../game/progression';
import { CornerFiligree, DoubleSignIcon, LocketIcon, SignIcon } from './Icons';
import { RuneCastModal } from './RuneCastModal';
import { CauldronStirModal } from './CauldronStirModal';
import { HeartFlowDiagram, SignTriangleDiagram } from './PipGuideOverlay';

export type CompanionTab =
  | 'cover'
  | 'guide'
  | 'heart'
  | 'spells'
  | 'familiars'
  | 'alchemy'
  | 'swift'
  | 'realms'
  | 'tales';

interface WizardsCompanionProps {
  initialTab?: CompanionTab;
  save: SaveData;
  onClose: () => void;
  onOpenTutorial?: (id: TutorialId) => void;
  onTakeHeart: (virtueId: HeartVirtueId) => void;
  onGiveHeart: (virtueId: HeartVirtueId) => void;
  onCraft: (recipeId: string) => void;
  onMetamorphose: (memberId: PartyMemberDef['id']) => void;
  onSolveRiddle: (riddleId: string) => void;
  onClaimErrand: (errandId: string) => void;
}

const TABS: { id: CompanionTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'cover', label: 'Chronicle', icon: BookOpen },
  { id: 'guide', label: 'Field Guide', icon: Compass },
  { id: 'heart', label: 'Heart Locket', icon: Heart },
  { id: 'spells', label: 'Spells & Runes', icon: Wand2 },
  { id: 'familiars', label: 'Creatures', icon: Sparkles },
  { id: 'alchemy', label: 'Alchemy', icon: FlaskConical },
  { id: 'swift', label: 'Swift Solutions', icon: Award },
  { id: 'realms', label: 'Realms & Sages', icon: Globe2 },
  { id: 'tales', label: 'Tales & Horace', icon: ScrollText },
];

export function WizardsCompanion({
  initialTab = 'cover',
  save,
  onClose,
  onOpenTutorial,
  onTakeHeart,
  onGiveHeart,
  onCraft,
  onMetamorphose,
  onSolveRiddle,
  onClaimErrand,
}: WizardsCompanionProps) {
  const [tab, setTab] = useState<CompanionTab>(initialTab);
  const [chronicleView, setChronicleView] = useState<'overview' | 'story' | 'roadmap'>('overview');
  const [selectedSpellId, setSelectedSpellId] = useState<string>(SPELL_ENTRIES[0].id);
  const [selectedTaleId, setSelectedTaleId] = useState<string>(TALES_OF_WONDER[0].id);
  const [ipEra, setIpEra] = useState<'all' | UniverseEra>('all');
  const [ipView, setIpView] = useState<'characters' | 'locations' | 'lore'>('characters');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [riddleError, setRiddleError] = useState<Record<string, string>>({});
  const [practiceRuneId, setPracticeRuneId] = useState<RuneId | null>(null);
  const [stirringRecipeId, setStirringRecipeId] = useState<string | null>(null);
  const [mixA, setMixA] = useState<string>('pixie_dew');
  const [mixB, setMixB] = useState<string>('babana_bunch');

  const unlocked = getUnlockedFeatures(save);
  const sagaProgress = getSagaProgress(save);
  const wishCount = Object.keys(save.wishRoster).length;

  const TAB_LOCK_MAP: Partial<Record<CompanionTab, { locked: boolean; requirement: string; hint: string }>> = {
    alchemy: {
      locked: !unlocked.alchemy,
      requirement: 'Clear Chapter 1 · Whispering Meadow',
      hint: 'Restore Courage to Oakhaven meadow to rekindle the smiling alchemy cauldron.',
    },
    swift: {
      locked: !unlocked.swift,
      requirement: 'Clear Chapter 1 · Whispering Meadow',
      hint: 'Once the village square reopens, Swift Solutions begins issuing Merit Stamp errands.',
    },
    realms: {
      locked: !unlocked.realms,
      requirement: 'Clear Chapter 3 · Hollow Bell Shrine',
      hint: 'Ring the Hollow Bell atop Cedar Crown Ridge to lift the mist and record the wider realms.',
    },
    tales: {
      locked: !unlocked.tales,
      requirement: 'Clear Chapter 3 · Hollow Bell Shrine',
      hint: 'Horace’s riddles and the Tales of Wonder awaken once Book I concludes.',
    },
  };
  const activeLock = TAB_LOCK_MAP[tab]?.locked ? TAB_LOCK_MAP[tab] : null;

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2400);
  };

  const selectedSpell = SPELL_ENTRIES.find((s) => s.id === selectedSpellId) ?? SPELL_ENTRIES[0];
  const selectedTale = TALES_OF_WONDER.find((t) => t.id === selectedTaleId) ?? TALES_OF_WONDER[0];
  const allEnemies = CHAPTERS.flatMap((c) => c.enemies);

  const isSpellUnlocked = (unlockByRiddleId?: string) =>
    !unlockByRiddleId || save.solvedRiddles.includes(unlockByRiddleId);

  const meritPerks = getMeritPerks(save.meritStampsClaimed, SWIFT_SOLUTIONS_ERRANDS);
  const equipBonus = computeEquipmentBonus(save.equipped, EQUIPMENT_ITEMS);
  const kingdomBonus = computeKingdomCombatBonus(save.kingdom, save.bloomwalker);
  const totalAtkBonus = equipBonus.atk + kingdomBonus.bonusAtk;
  const totalDefBonus = equipBonus.def + kingdomBonus.bonusDef;
  const totalMagBonus = equipBonus.mag + kingdomBonus.bonusMag;
  const totalHpBonus = equipBonus.maxHp + kingdomBonus.bonusMaxHp;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#140e09]/82 flex items-center justify-center p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="The Wizard's Companion"
    >
      {/* Antique leather-bound tome frame */}
      <div className="relative w-full max-w-6xl h-full max-h-[820px] rounded-2xl bg-[#3d2817] p-2.5 md:p-3.5 shadow-[0_28px_80px_rgba(0,0,0,0.75)] border-2 border-[#a87c36]/75 flex flex-col overflow-hidden">
        {/* Book Header Bar */}
        <div className="flex items-center justify-between gap-3 px-3 pb-2.5 shrink-0 text-[#f8e7bf]">
          <div className="flex items-center gap-2.5 min-w-0">
            <LocketIcon filledCount={Math.min(3, save.heartVirtues.length)} className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-lg md:text-xl font-bold leading-none truncate">
                The Wizard&apos;s Companion
              </div>
              <div className="text-[11px] text-[#d6ba86] mt-0.5 truncate">
                {save.heartVirtues.length}/8 Virtues · {sagaProgress.clearedCount}/{sagaProgress.totalChapters}{' '}
                Chapters · {wishCount}/{WISH_HEROES.length} Allies · {meritPerks.totalStamps}/12 Stamps
              </div>
            </div>
          </div>

          {feedback && (
            <div className="hidden md:block px-3 py-1 rounded-md bg-[#23472d] border border-[#8ed49d]/60 text-xs font-semibold text-[#e6ffea]">
              {feedback}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {onOpenTutorial && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenTutorial('companion');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#28190d] hover:bg-[#52351d] border border-[#c8963e]/45 text-[11px] font-semibold text-[#f7e3b7] inline-flex items-center gap-1 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#f0c76e]" />
                <span>Guide</span>
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close Wizard's Companion"
              className="w-9 h-9 rounded-lg bg-[#28190d] hover:bg-[#52351d] border border-[#c8963e]/50 flex items-center justify-center text-[#f7e3b7] shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bookmark Tab Strip */}
        <div className="flex items-center gap-1 px-2 pb-2 overflow-x-auto shrink-0">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            const locked = Boolean(TAB_LOCK_MAP[id]?.locked);
            return (
              <button
                key={id}
                onClick={() => {
                  sound.playPageTurn();
                  setTab(id);
                }}
                className={`px-3.5 py-2 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors border-t border-x ${
                  active
                    ? 'bg-[#f8f0dc] text-[#2b221a] border-[#c8963e]'
                    : locked
                    ? 'bg-[#22160d] text-[#8d795a] border-[#523a20]/45 hover:bg-[#312014]'
                    : 'bg-[#2a1b10] text-[#d2b581] border-[#6b4d2a]/60 hover:bg-[#3f2918] hover:text-[#ffefc9]'
                }`}
              >
                {locked ? <Lock className="w-3 h-3 opacity-80" /> : <Icon className="w-3.5 h-3.5" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Open Parchment Pages */}
        <div className="relative flex-1 min-h-0 rounded-xl bg-[#f7efd9] shadow-[inset_0_0_24px_rgba(120,86,38,0.16)] border border-[#c8963e]/70 overflow-hidden">
          <div className="absolute inset-0 paper-grain opacity-80 pointer-events-none" />
          <CornerFiligree className="absolute top-2 left-2 w-5 h-5 text-[#a87828]/70 pointer-events-none z-10" />
          <CornerFiligree flipX className="absolute top-2 right-2 w-5 h-5 text-[#a87828]/70 pointer-events-none z-10" />
          <CornerFiligree flipY className="absolute bottom-2 left-2 w-5 h-5 text-[#a87828]/70 pointer-events-none z-10" />
          <CornerFiligree flipX flipY className="absolute bottom-2 right-2 w-5 h-5 text-[#a87828]/70 pointer-events-none z-10" />

          {/* Subtle center book gutter shadow on desktop */}
          <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-transparent via-[#6e4f28]/16 to-transparent pointer-events-none z-10" />

          {activeLock && (
            <div className="relative z-20 h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#e6d6b5] border-2 border-[#a87828]/60 flex items-center justify-center text-[#785723] mb-4">
                <Lock className="w-7 h-7" />
              </div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8c6421]">
                Sealed Page · {activeLock.requirement}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#2b221a] mt-1">
                This Chapter Awaits Your Journey
              </h2>
              <p className="text-sm text-[#574938] max-w-md mt-2 leading-relaxed">
                {activeLock.hint}
              </p>
              <button
                onClick={() => {
                  sound.playPageTurn();
                  setTab('cover');
                }}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#faf6ec] text-xs font-semibold transition-colors"
              >
                Return to Chronicle
              </button>
            </div>
          )}

          {/* TAB 1: CHRONICLE COVER, STORY SO FAR & CONTENT ROADMAP */}
          {!activeLock && tab === 'cover' && (
            <div className="h-full flex flex-col overflow-hidden">
              {/* Sub-view switcher inside Chronicle */}
              <div className="px-6 pt-4 pb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#8a6a3b]/20 shrink-0">
                <div className="flex items-center gap-1 p-1 bg-[#e8dab9] rounded-lg">
                  {(
                    [
                      ['overview', 'Overview'],
                      ['story', `Story So Far (${sagaProgress.clearedCount}/${sagaProgress.totalChapters})`],
                      ['roadmap', `Updates (${SAGA_VERSION})`],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => {
                        sound.playPageTurn();
                        setChronicleView(id);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        chronicleView === id
                          ? 'bg-[#fffaf0] text-[#2b221a] shadow-sm'
                          : 'text-[#665540] hover:text-[#2b221a]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="text-[11px] font-semibold text-[#7d6029] tabular-nums">
                  {sagaProgress.currentBook.numeral}: {sagaProgress.currentBook.title} ·{' '}
                  {sagaProgress.completionPct}% Complete
                </div>
              </div>

              {chronicleView === 'overview' && (
                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 overflow-y-auto">
                  {/* Left Book Page: Chronicle intro, wax-seal completion, objective & Pip note */}
                  <div className="p-6 md:p-7 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#8a6a3b]/30 pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8c6421]">
                          The Second Country · Grimoire
                        </span>
                        <span className="text-[11px] font-bold text-[#9c3e2c] tabular-nums">
                          {sagaProgress.completionPct}% Sealed
                        </span>
                      </div>

                      <h2 className="font-display text-3xl font-bold text-[#2b221a] leading-tight">
                        Walk Between Worlds with a Steady Heart
                      </h2>
                      <p className="text-sm text-[#4a3c2d] leading-relaxed">
                        Every spell you draw, every villager&apos;s stolen virtue, and every room
                        raised in New Oakhaven is recorded here. Read through{' '}
                        <strong>Field Guide</strong> anytime you want a plain-English refresher on
                        combat, crafting, or kingdom building.
                      </p>

                      {/* Active Objective Ledger */}
                      <div className="border-l-4 border-[#b54531] bg-[#fff7e2] pl-4 pr-3 py-3 rounded-r-lg border-y border-r border-y-[#c8963e]/40 border-r-[#c8963e]/40">
                        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9c6b1f]">
                          {sagaProgress.allPlayableCleared
                            ? 'All Playable Chapters Cleared'
                            : `Current Chapter · ${sagaProgress.currentBook.numeral}`}
                        </div>
                        <div className="font-display text-base font-bold text-[#2b221a] mt-0.5">
                          {sagaProgress.currentChapter
                            ? `Ch. ${sagaProgress.currentChapter.chapterId}: ${sagaProgress.currentChapter.title}`
                            : 'Awaiting Book IV: Yule Fjord'}
                        </div>
                        <p className="text-xs text-[#544636] mt-0.5 leading-snug">
                          {sagaProgress.currentChapter
                            ? sagaProgress.currentChapter.activePrompt
                            : 'Replay chapters, tend Hearthstrider, or expand New Oakhaven while future updates arrive.'}
                        </p>
                      </div>

                      {/* Pip's Living Margin Note */}
                      <div className="pt-2 flex items-start gap-3.5">
                        <img
                          src={ASSETS.portraitPip}
                          alt="Pip"
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border-2 border-[#a87c36]/75 shrink-0 bg-[#2a1d12]"
                        />
                        <div className="text-xs text-[#4e3f2f] leading-snug">
                          <div className="font-display text-sm font-bold text-[#2b221a]">
                            Pip&apos;s Margin Note
                          </div>
                          <p className="mt-0.5 italic">
                            &ldquo;Feeling lost, mun? Flip to <strong>Field Guide</strong> right
                            next to this tab—I drew proper diagrams for Sun/Moon/Star signs and
                            the Heart Locket!&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Ruled editorial book index links */}
                    <div className="grid grid-cols-3 border-t border-b border-[#8a6a3b]/35 divide-x divide-[#8a6a3b]/25 text-center tabular-nums">
                      <button
                        onClick={() => setChronicleView('story')}
                        className="py-3 px-2 hover:bg-[#efe2c2]/70 transition-colors"
                      >
                        <div className="font-display text-xl font-bold text-[#b54531]">
                          {sagaProgress.clearedCount}/{sagaProgress.totalChapters}
                        </div>
                        <div className="text-[11px] font-semibold text-[#5b4b38]">Story Log</div>
                      </button>
                      <button
                        onClick={() => setTab('guide')}
                        className="py-3 px-2 hover:bg-[#efe2c2]/70 transition-colors"
                      >
                        <div className="font-display text-xl font-bold text-[#2e5538]">
                          {save.seenTutorials.length}/{TUTORIAL_ORDER.length}
                        </div>
                        <div className="text-[11px] font-semibold text-[#5b4b38]">Field Guides</div>
                      </button>
                      <button
                        onClick={() => setTab('heart')}
                        className="py-3 px-2 hover:bg-[#efe2c2]/70 transition-colors"
                      >
                        <div className="font-display text-xl font-bold text-[#2f6c94]">
                          {save.heartVirtues.length}/8
                        </div>
                        <div className="text-[11px] font-semibold text-[#5b4b38]">Heart Locket</div>
                      </button>
                    </div>
                  </div>

                  {/* Right Book Page: Tipped-in Watercolor Plate + Live Active Party Blessings */}
                  <div className="p-6 md:p-7 flex flex-col justify-center gap-4">
                    <div className="relative p-1.5 rounded-lg bg-[#fffaf0] border border-[#9e7a42]/60 shadow-[0_10px_24px_rgba(44,29,12,0.2)]">
                      <div className="aspect-[4/3] rounded overflow-hidden bg-[#efe4cb]">
                        <img
                          src={ASSETS.companionBookPlate}
                          alt="Glowing golden Heart Locket, cedar star wand, dew vials, compass, and smiling leaf spirits"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-center text-[10px] italic text-[#735c3b] pt-1.5">
                        Plate I — Traveler&apos;s Locket, Mornstar Twig &amp; Forest Sprites
                      </div>
                    </div>

                    {/* Active Party Blessings — shows how every system unites into combat */}
                    <div className="border-t border-[#8a6a3b]/30 pt-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7c5c26]">
                          Active Party Blessings
                        </span>
                        <span className="text-[11px] text-[#5e4d37] tabular-nums">
                          {save.bloomwalker.purifiedPatches.length}/6 Higgledies · {meritPerks.totalStamps} Stamps
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
                        {[
                          { label: 'ATK', val: totalAtkBonus, color: 'text-[#b54531]' },
                          { label: 'DEF', val: totalDefBonus, color: 'text-[#2f6c94]' },
                          { label: 'MAG', val: totalMagBonus, color: 'text-[#6e4e96]' },
                          { label: 'MAX HP', val: totalHpBonus, color: 'text-[#2e5538]' },
                        ].map((s) => (
                          <div
                            key={s.label}
                            className="py-2 rounded-lg bg-[#f1e5c8]/85 border border-[#8a6a3b]/25"
                          >
                            <div className={`font-display text-lg font-bold ${s.color}`}>
                              +{s.val}
                            </div>
                            <div className="text-[10px] font-bold text-[#66543d]">{s.label}</div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#5c4c38] mt-2 leading-snug">
                        Combined from equipped relics, New Oakhaven workshops, Life Job ranks, and
                        awakened Bloomwalker Higgledies.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {chronicleView === 'story' && (
                <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                        The Living Saga — Story So Far
                      </h2>
                      <p className="text-xs text-[#5e4e3a] mt-0.5">
                        Clear chapters across Books I–III to fill your chronicle and reveal each
                        mystery thread.
                      </p>
                    </div>
                    <div className="text-xs font-bold text-[#2e5538] tabular-nums">
                      {sagaProgress.clearedCount} / {sagaProgress.totalChapters} Chapters Recorded
                    </div>
                  </div>

                  {/* Mystery Threads */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {STORY_THREADS.map((thread) => {
                      const unlocked = thread.entries.filter(
                        (e) =>
                          e.unlockChapterId === 0 ||
                          save.clearedChapters.includes(e.unlockChapterId)
                      );
                      const latest = unlocked[unlocked.length - 1];
                      return (
                        <div
                          key={thread.id}
                          className="rounded-xl bg-[#fff8e6] border border-[#c8963e]/45 p-3.5 space-y-1.5"
                        >
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#9c6b1f]">
                            Mystery Thread ({unlocked.length}/{thread.entries.length})
                          </div>
                          <div className="font-display text-sm font-bold text-[#2b221a]">
                            {thread.title}
                          </div>
                          <div className="text-[11px] italic text-[#735c3d]">{thread.question}</div>
                          <p className="text-xs text-[#4a3c2d] leading-snug pt-1">
                            {latest?.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Books I–III Chapter Chronicles */}
                  <div className="space-y-5">
                    {SAGA_BOOKS.map((book) => {
                      const bookCleared = book.chapters.filter((ch) =>
                        save.clearedChapters.includes(ch.chapterId)
                      ).length;
                      return (
                        <div key={book.id} className="space-y-2.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#8a6a3b]/25 pb-1.5">
                            <div>
                              <span className="text-xs font-bold uppercase tracking-wider text-[#8c6421] mr-2">
                                {book.numeral}
                              </span>
                              <span className="font-display text-xl font-bold text-[#2b221a]">
                                {book.title}
                              </span>
                            </div>
                            <span className="text-xs text-[#665540] tabular-nums">
                              {bookCleared}/{book.chapters.length} Cleared
                            </span>
                          </div>
                          <p className="text-xs text-[#574938]">{book.summary}</p>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {book.chapters.map((ch) => {
                              const cleared = save.clearedChapters.includes(ch.chapterId);
                              const isCurrent = sagaProgress.currentChapter?.chapterId === ch.chapterId;
                              return (
                                <div
                                  key={ch.chapterId}
                                  className={`rounded-xl border p-3.5 flex flex-col gap-1.5 ${
                                    cleared
                                      ? 'bg-[#eef6ee] border-[#3d784d]/50'
                                      : isCurrent
                                      ? 'bg-[#fff6dc] border-[#c8963e]'
                                      : 'bg-[#fffaf0]/80 border-[#8a6a3b]/25 opacity-85'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <span className="font-bold text-[#7a5d2d]">
                                      Ch. {ch.chapterId} · {ch.virtueLabel}
                                    </span>
                                    {cleared ? (
                                      <span className="inline-flex items-center gap-0.5 text-[#2e5538] font-bold">
                                        <Check className="w-3 h-3" /> Recorded
                                      </span>
                                    ) : isCurrent ? (
                                      <span className="text-[#b54531] font-bold">Active</span>
                                    ) : (
                                      <Lock className="w-3 h-3 text-[#8c7858]" />
                                    )}
                                  </div>
                                  <div className="font-display text-sm font-bold text-[#2b221a]">
                                    {ch.title}
                                  </div>
                                  <div className="text-[11px] italic text-[#766041]">
                                    {ch.epigraph}
                                  </div>
                                  <p className="text-xs text-[#4a3c2d] leading-snug pt-0.5">
                                    {cleared
                                      ? ch.clearedChronicle
                                      : isCurrent
                                      ? ch.activePrompt
                                      : ch.sealedHint}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {chronicleView === 'roadmap' && (
                <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                      Living Chronicle — Content Update Roadmap
                    </h2>
                    <p className="text-xs text-[#5e4e3a] mt-0.5">
                      Each sealed Star-Gate on the Great Atlas marks an upcoming book expanding
                      Linden&apos;s story, summonable allies, spells, and towns.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CONTENT_ROADMAP.map((upd) => {
                      const live = upd.status === 'playable';
                      return (
                        <div
                          key={upd.id}
                          className={`rounded-xl border-2 p-4 space-y-2.5 ${
                            live
                              ? 'bg-[#eef6ee] border-[#3d784d]/55'
                              : 'bg-[#fffaf0] border-[#8a6a3b]/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                live
                                  ? 'bg-[#2e5538] text-[#f3fff5]'
                                  : 'bg-[#6e4e96] text-[#faf5ff]'
                              }`}
                            >
                              {upd.version} · {upd.seasonLabel}
                            </span>
                            <span className="text-[11px] font-semibold text-[#6e5a3d]">
                              {upd.realmName}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#2b221a] leading-tight">
                            {upd.title}
                          </h3>
                          <p className="text-xs text-[#4f4132] leading-relaxed">{upd.teaser}</p>
                          <ul className="space-y-1 pt-1 border-t border-[#8a6a3b]/20 text-[11px] text-[#45382a]">
                            {upd.highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <Sparkles className="w-3 h-3 text-[#b8842e] shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 1B: PIP'S FIELD GUIDE & INTERACTIVE DIAGRAMS */}
          {!activeLock && tab === 'guide' && (
            <div className="h-full overflow-y-auto p-6 md:p-7 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[#8a6a3b]/30">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8c6421]">
                    Newcomer&apos;s Handbook
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                    Pip&apos;s Illustrated Field Guide
                  </h2>
                  <p className="text-xs text-[#574938] mt-0.5">
                    Every mechanic explained simply—with visual charts and replayable walkthroughs.
                  </p>
                </div>
                <div className="text-xs font-semibold text-[#2e5538] tabular-nums">
                  {save.seenTutorials.length} / {TUTORIAL_ORDER.length} Guides Read
                </div>
              </div>

              {/* Dual Hand-Inked Diagrams */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <SignTriangleDiagram />
                <div className="flex flex-col justify-between gap-3">
                  <HeartFlowDiagram />
                  <div className="rounded-xl bg-[#f1e5c8] border border-[#9c7840]/40 p-3.5 text-xs text-[#4a3c2d] leading-relaxed">
                    <div className="font-display text-sm font-bold text-[#2b221a] mb-1">
                      How Your Journey Connects
                    </div>
                    <p>
                      <strong>Battles</strong> restore Virtues &amp; drop materials ·{' '}
                      <strong>Hearthstrider</strong> walks away blight for Bloom Dew &amp; herbs ·{' '}
                      <strong>New Oakhaven</strong> turns supplies into workshops &amp; Life Job
                      ranks that permanently strengthen your party!
                    </p>
                  </div>
                </div>
              </div>

              {/* Replayable Tutorial Index */}
              <div className="space-y-3">
                <div className="border-b border-[#8a6a3b]/25 pb-1.5 flex items-baseline justify-between">
                  <h3 className="font-display text-lg font-bold text-[#2b221a]">
                    Replayable System Walkthroughs
                  </h3>
                  <span className="text-[11px] text-[#665540]">Click any guide to open</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {TUTORIAL_ORDER.map((tid) => {
                    const g = TUTORIAL_GUIDES[tid];
                    const read = save.seenTutorials.includes(tid);
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => {
                          sound.playPageTurn();
                          onOpenTutorial?.(tid);
                        }}
                        className="text-left p-3.5 rounded-xl bg-[#fffaf0] hover:bg-[#fff2d2] border border-[#9c7840]/35 hover:border-[#c8963e] transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8c6421]">
                            {g.chapterTag}
                          </div>
                          <div className="font-display text-base font-bold text-[#2b221a] leading-snug mt-0.5">
                            {g.title}
                          </div>
                          <div className="text-[11px] text-[#5e4e3a] mt-0.5">
                            {g.steps.length} steps · {g.steps[0].controlHint ?? 'Walkthrough'}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold shrink-0 mt-0.5 ${
                            read ? 'text-[#2e5538]' : 'text-[#b54531]'
                          }`}
                        >
                          {read ? '✓ Read' : 'New'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: HEART LOCKET & EIGHT VIRTUES */}
          {tab === 'heart' && (
            <div className="h-full overflow-y-auto p-6 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-[#8a6a3b]/25">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                    The Eight Virtues of the Heart
                  </h2>
                  <p className="text-xs text-[#5e4e3a] mt-0.5">
                    Cast <strong>Take Heart</strong> to borrow surplus virtue from generous neighbors,
                    then <strong>Give Heart</strong> to heal Brokenhearted townsfolk.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2b221a] tabular-nums">
                  <LocketIcon filledCount={Math.min(3, save.heartVirtues.length)} className="w-6 h-6" />
                  <span>{save.heartVirtues.length} / 8 Restored</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {EIGHT_VIRTUES.map((v) => {
                  const healed = save.heartVirtues.includes(v.id);
                  const held = save.takenVirtues.includes(v.id);
                  const chapterLocked = Boolean(v.chapterId) && !healed;

                  return (
                    <div
                      key={v.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        healed
                          ? 'bg-[#eef6ee] border-[#3d784d]/50'
                          : held
                          ? 'bg-[#fff6de] border-[#c8963e]/70'
                          : 'bg-[#fffaf0] border-[#8a6a3b]/28'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/20"
                            style={{ backgroundColor: v.color }}
                          />
                          <div>
                            <div className="font-display text-base font-bold text-[#2b221a] leading-none">
                              {v.name}
                            </div>
                            <div className="text-[11px] text-[#6d5b44] mt-0.5">
                              Void: {v.opposite} · {v.brokenName}
                            </div>
                          </div>
                        </div>
                        {healed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2e5538]">
                            <Check className="w-3.5 h-3.5" />
                            Restored
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#4f4132] mt-2.5 leading-snug">
                        {healed ? v.healedNote : v.brokenNote}
                      </p>

                      {!healed && (
                        <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#8a6a3b]/15">
                          <span className="text-[11px] text-[#6d5b44]">
                            Source: {v.sourceName} ({v.sourcePlace})
                          </span>
                          {chapterLocked ? (
                            <span className="text-[11px] font-semibold text-[#8c6421]">
                              Clear Ch. {v.chapterId}
                            </span>
                          ) : held ? (
                            <button
                              onClick={() => {
                                onGiveHeart(v.id);
                                flash(`Cast Give Heart! ${v.brokenName} is healed.`);
                              }}
                              className="px-3 py-1.5 rounded-md bg-[#2e5538] hover:bg-[#3a6b47] text-[#fffdf5] text-[11px] font-semibold whitespace-nowrap"
                            >
                              Give Heart
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                onTakeHeart(v.id);
                                flash(`Cast Take Heart! Borrowed ${v.name} into Locket.`);
                              }}
                              className="px-3 py-1.5 rounded-md bg-[#b8842e] hover:bg-[#cf9638] text-[#fffdf5] text-[11px] font-semibold whitespace-nowrap"
                            >
                              Take Heart
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: SPELLS & RUNES */}
          {tab === 'spells' && (
            <div className="h-full grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] overflow-y-auto">
              <div className="p-6 space-y-2 overflow-y-auto">
                <h2 className="font-display text-2xl font-bold text-[#2b221a] mb-1">
                  Spells &amp; Astram Runes
                </h2>
                <p className="text-xs text-[#665540] mb-3">
                  Select a spell to inspect its drawn rune and Nazcaän chant.
                </p>
                {SPELL_ENTRIES.map((sp) => {
                  const unlocked = isSpellUnlocked(sp.unlockByRiddleId);
                  const active = sp.id === selectedSpell.id;
                  return (
                    <button
                      key={sp.id}
                      onClick={() => setSelectedSpellId(sp.id)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                        active
                          ? 'bg-[#2c2116] text-[#fff3d4] border-[#c8963e]'
                          : 'bg-[#fffaf0] text-[#2b221a] border-[#8a6a3b]/28 hover:bg-[#efe4ca]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SignIcon sign={sp.sign} className="w-4 h-4 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{sp.name}</div>
                          <div
                            className={`text-[11px] ${
                              active ? 'text-[#d9be8b]' : 'text-[#6e5c45]'
                            }`}
                          >
                            {sp.category} · {sp.mpLabel}
                          </div>
                        </div>
                      </div>
                      {!unlocked && <Lock className="w-3.5 h-3.5 opacity-70 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="p-6 md:p-8 flex flex-col items-center justify-center text-center">
                <div className="w-44 h-44 rounded-full bg-[#2b2016] border-2 border-[#d4a148] shadow-[inset_0_0_24px_rgba(255,215,120,0.2)] flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-32 h-32">
                    <path
                      d={selectedSpell.runePath}
                      fill="none"
                      stroke={isSpellUnlocked(selectedSpell.unlockByRiddleId) ? '#ffdd88' : '#7d6b52'}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="mt-4 text-xs tracking-[0.22em] text-[#8c6421] font-mono">
                  {selectedSpell.nazcaan}
                </div>
                <h3 className="font-display text-3xl font-bold text-[#2b221a] mt-1">
                  {selectedSpell.name}
                </h3>
                <p className="text-sm text-[#4f4132] mt-2 max-w-sm leading-relaxed">
                  {selectedSpell.description}
                </p>
                {!isSpellUnlocked(selectedSpell.unlockByRiddleId) ? (
                  <button
                    onClick={() => setTab('tales')}
                    className="mt-5 px-5 py-2.5 rounded-lg bg-[#6e4e96] hover:bg-[#7d5ba8] text-[#fff8ff] text-xs font-semibold transition-colors"
                  >
                    Solve Horace&apos;s Riddle to Unlock
                  </button>
                ) : (
                  <div className="mt-5 flex flex-col items-center gap-2.5">
                    <button
                      onClick={() => {
                        sound.playPageTurn();
                        setPracticeRuneId(selectedSpell.id as RuneId);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#f8fff9] text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>Trace {selectedSpell.name} Rune</span>
                    </button>
                    {selectedSpell.unlockByRiddleId && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2e5538]">
                        <Check className="w-4 h-4" />
                        Available in Linden&apos;s Battle Skills!
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CREATURES, GENERA & METAMORPHOSIS */}
          {tab === 'familiars' && (
            <div className="h-full overflow-y-auto p-6 md:p-7 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                  Party Familiars &amp; Metamorphosis
                </h2>
                <p className="text-xs text-[#665540] mt-0.5">
                  Use a matching <strong>Sundrop</strong>, <strong>Moondrop</strong>, or{' '}
                  <strong>Stardrop</strong> to metamorphose familiars permanently (+22% power &amp;
                  Double Sign).
                </p>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {PARTY_MEMBERS.map((m) => {
                    const evolved = save.evolvedMembers.includes(m.id);
                    const eff = getMemberEffectiveSign(m, save.evolvedMembers);
                    const canEvo = canMetamorphose(m, save);
                    const dropItem = m.evolutionDropId ? getItemById(m.evolutionDropId) : undefined;
                    const boost = save.boosts[m.id];

                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl border p-4 flex gap-3.5 ${
                          evolved
                            ? 'bg-[#fff7df] border-[#c8963e]/75'
                            : 'bg-[#fffaf0] border-[#8a6a3b]/30'
                        }`}
                      >
                        <img
                          src={getMemberPortrait(m.id)}
                          alt={m.name}
                          referrerPolicy="no-referrer"
                          className={`w-18 h-18 rounded-xl object-cover shrink-0 border-2 ${
                            evolved ? 'border-[#e0ae52]' : 'border-[#8a6a3b]/40'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <DoubleSignIcon
                                sign={eff.sign}
                                doubleSign={eff.doubleSign}
                                className="w-4 h-4 shrink-0"
                              />
                              <span className="font-display text-base font-bold text-[#2b221a] truncate">
                                {getMemberDisplayName(m, save.evolvedMembers)}
                              </span>
                            </div>
                            <span className="text-[11px] font-semibold text-[#78603c] shrink-0">
                              {m.genus}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#665540] mt-0.5">
                            {SIGN_META[eff.sign].label}
                            {eff.doubleSign ? ' (Double)' : ''} · Bond Lv. {boost.bond}
                            {m.favoriteTreatCategory
                              ? ` · Loves ${TREAT_CATEGORY_LABEL[m.favoriteTreatCategory]}`
                              : ''}
                          </div>
                          <p className="text-xs text-[#4f4132] mt-1.5 leading-snug">
                            {evolved && m.evolvedBio ? m.evolvedBio : m.bio}
                          </p>
                          {m.evolutionDropId && (
                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              {evolved ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#996b1c]">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Metamorphosed!
                                </span>
                              ) : (
                                <>
                                  <span className="text-[11px] text-[#6d5b44]">
                                    Needs {dropItem?.name} (have {save.inventory[m.evolutionDropId] ?? 0})
                                  </span>
                                  <button
                                    disabled={!canEvo}
                                    onClick={() => {
                                      onMetamorphose(m.id);
                                      flash(`${m.name} metamorphosed into ${m.evolvedName}!`);
                                    }}
                                    className="px-3 py-1 rounded-md bg-[#b54531] hover:bg-[#cb553e] disabled:opacity-40 disabled:cursor-not-allowed text-[#fff8ee] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                                  >
                                    <ArrowUpCircle className="w-3.5 h-3.5" />
                                    Metamorphose
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#8a6a3b]/25">
                <h3 className="font-display text-lg font-bold text-[#2b221a] mb-3">
                  Oakhaven Bestiary
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allEnemies.map((e) => (
                    <div
                      key={e.id}
                      className="p-3 rounded-lg bg-[#fffaf0] border border-[#8a6a3b]/25"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <DoubleSignIcon
                            sign={e.sign}
                            doubleSign={e.doubleSign}
                            className="w-3.5 h-3.5"
                          />
                          <span className="font-display font-bold text-sm text-[#2b221a]">
                            {e.name}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#6d5b44]">{e.genus}</span>
                      </div>
                      <p className="text-[11px] text-[#564838] mt-1 leading-snug">{e.loreNote}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ALCHEMY CAULDRON */}
          {!activeLock && tab === 'alchemy' && (
            <div className="h-full grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] overflow-y-auto">
              <div className="p-6 flex flex-col gap-4">
                <div className="aspect-[16/9] rounded-xl overflow-hidden border-2 border-[#8a6a3b]/50 shadow-md bg-[#281b12]">
                  <img
                    src={ASSETS.alchemyCauldronArt}
                    alt="Smiling brass alchemy cauldron bubbling with starlight steam"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                    Genie of the Pot
                  </h2>
                  <p className="text-xs text-[#544636] mt-1 leading-relaxed">
                    Toss gathered <strong>Pixie Dew</strong>, <strong>Babana Bunches</strong>, and
                    gems into the smiling cauldron to brew Provisions, Genus-favorite Treats, and
                    rare Evolution Drops.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                  {[
                    'pixie_dew',
                    'babana_bunch',
                    'sunlit_amber',
                    'moonberry',
                    'starshard',
                    'wild_cocoa',
                  ].map((id) => {
                    const it = getItemById(id);
                    if (!it) return null;
                    return (
                      <div
                        key={id}
                        className="px-3 py-2 rounded-lg bg-[#efe3c6] border border-[#8a6a3b]/25 flex items-center justify-between"
                      >
                        <span className="text-[#3d3125] truncate">{it.name}</span>
                        <span className="font-bold text-[#2b221a]">x{save.inventory[id] ?? 0}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Free 2-Ingredient Experiment Mix */}
                <div className="p-3.5 rounded-xl bg-[#fff8e6] border border-[#c8963e]/45 space-y-2">
                  <div className="text-xs font-bold text-[#2b221a]">
                    Experiment in the Pot
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="First ingredient"
                      value={mixA}
                      onChange={(e) => setMixA(e.target.value)}
                      className="rounded-lg border border-[#8a6a3b]/35 bg-[#fffdf7] px-2 py-1.5 text-xs text-[#2b221a]"
                    >
                      {['pixie_dew', 'babana_bunch', 'sunlit_amber', 'moonberry', 'starshard', 'wild_cocoa'].map((id) => (
                        <option key={id} value={id}>
                          {getItemById(id)?.name ?? id}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Second ingredient"
                      value={mixB}
                      onChange={(e) => setMixB(e.target.value)}
                      className="rounded-lg border border-[#8a6a3b]/35 bg-[#fffdf7] px-2 py-1.5 text-xs text-[#2b221a]"
                    >
                      {['pixie_dew', 'babana_bunch', 'sunlit_amber', 'moonberry', 'starshard', 'wild_cocoa'].map((id) => (
                        <option key={id} value={id}>
                          {getItemById(id)?.name ?? id}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      const found = findRecipeByPair(ALCHEMY_RECIPES, mixA, mixB);
                      if (!found) {
                        sound.playClick();
                        flash('Those two fizzled harmlessly—try pairing another combo!');
                        return;
                      }
                      const rec = ALCHEMY_RECIPES.find((r) => r.id === found)!;
                      if (!canCraftRecipe(rec, save.inventory)) {
                        sound.playClick();
                        flash('Gather a few more ingredients first by exploring!');
                        return;
                      }
                      sound.playPageTurn();
                      setStirringRecipeId(found);
                    }}
                    className="w-full py-2 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#f8fff9] text-xs font-semibold transition-colors"
                  >
                    Toss In &amp; Stir!
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-2.5 overflow-y-auto">
                <div className="text-xs font-semibold text-[#665540] mb-1">
                  Cauldron Formulas (click Stir to brew by hand!)
                </div>
                {ALCHEMY_RECIPES.map((rec) => {
                  const out = getItemById(rec.outputId);
                  if (!out) return null;
                  const craftable = canCraftRecipe(rec, save.inventory);
                  return (
                    <div
                      key={rec.id}
                      className="p-3.5 rounded-xl bg-[#fffaf0] border border-[#8a6a3b]/28 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#2b221a]">
                          {out.name} {rec.outputQty > 1 ? `×${rec.outputQty}` : ''}
                        </div>
                        <div className="text-[11px] text-[#5e4e3a] mt-0.5">{rec.note}</div>
                        <div className="text-[11px] text-[#7c6546] mt-1 tabular-nums">
                          {rec.ingredients
                            .map((ing) => {
                              const def = getItemById(ing.id);
                              const have = save.inventory[ing.id] ?? 0;
                              return `${def?.name ?? ing.id} (${have}/${ing.qty})`;
                            })
                            .join(' · ')}
                        </div>
                      </div>
                      <button
                        disabled={!craftable}
                        onClick={() => {
                          sound.playPageTurn();
                          setStirringRecipeId(rec.id);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#2f6c94] hover:bg-[#3a80ad] disabled:opacity-40 disabled:cursor-not-allowed text-[#f5fbff] text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        Stir &amp; Brew
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 6: SWIFT SOLUTIONS & MERIT STAMP CARD */}
          {tab === 'swift' && (
            <div className="h-full overflow-y-auto p-6 md:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#8a6a3b]/25">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                    Swift Solutions Errand Board
                  </h2>
                  <p className="text-xs text-[#5e4e3a] mt-0.5">
                    Complete errands to fill your gilded <strong>Merit Stamp Card</strong> and
                    unlock permanent battle blessings.
                  </p>
                </div>
                <div className="rounded-xl bg-[#efe3c6] border border-[#b88735]/60 px-4 py-2.5 text-center shrink-0">
                  <div className="text-[10px] font-semibold tracking-wider uppercase text-[#7b5d2b]">
                    Merit Stamps
                  </div>
                  <div className="font-display text-2xl font-bold text-[#2b221a] leading-none mt-0.5 tabular-nums">
                    {meritPerks.totalStamps} / 12
                  </div>
                </div>
              </div>

              {/* Visual 12-Stamp Card */}
              <div className="rounded-xl bg-[#fff8e6] border-2 border-[#c8963e]/55 p-4">
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const filled = idx < meritPerks.totalStamps;
                    const isPerkMilestone = idx === 3 || idx === 7 || idx === 11;
                    return (
                      <div
                        key={idx}
                        className={`aspect-square rounded-full border-2 flex items-center justify-center text-[11px] font-bold transition-colors ${
                          filled
                            ? 'bg-[#c48d29] border-[#fff0bd] text-[#fff8e0] shadow-sm'
                            : isPerkMilestone
                            ? 'bg-[#f4e5c3] border-[#a87828]/70 border-dashed text-[#8c6421]'
                            : 'bg-[#f6edd7] border-[#8a6a3b]/25 text-[#9c8868]'
                        }`}
                      >
                        {filled ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div
                    className={`px-3 py-2 rounded-lg border ${
                      meritPerks.glimmerMagnet
                        ? 'bg-[#eef6ee] border-[#3d784d]/50 text-[#24472d]'
                        : 'bg-[#f5ebd4] border-[#8a6a3b]/20 text-[#6d5b44]'
                    }`}
                  >
                    <strong>4 Stamps · Glim Magnet</strong>
                    <div className="text-[11px] opacity-85">Wider Glim orb pull in combat</div>
                  </div>
                  <div
                    className={`px-3 py-2 rounded-lg border ${
                      meritPerks.sageFocus
                        ? 'bg-[#eef6ee] border-[#3d784d]/50 text-[#24472d]'
                        : 'bg-[#f5ebd4] border-[#8a6a3b]/20 text-[#6d5b44]'
                    }`}
                  >
                    <strong>8 Stamps · Sage Focus</strong>
                    <div className="text-[11px] opacity-85">+40% faster passive MP regen</div>
                  </div>
                  <div
                    className={`px-3 py-2 rounded-lg border ${
                      meritPerks.masterTamer
                        ? 'bg-[#eef6ee] border-[#3d784d]/50 text-[#24472d]'
                        : 'bg-[#f5ebd4] border-[#8a6a3b]/20 text-[#6d5b44]'
                    }`}
                  >
                    <strong>12 Stamps · Master Tamer</strong>
                    <div className="text-[11px] opacity-85">Serenade works at 50% foe HP</div>
                  </div>
                </div>
              </div>

              {/* Errand Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {SWIFT_SOLUTIONS_ERRANDS.map((err) => {
                  const prog = getErrandProgress(err, save);
                  const pct = Math.min(100, (prog.current / prog.target) * 100);
                  return (
                    <div
                      key={err.id}
                      className={`p-4 rounded-xl border ${
                        prog.claimed
                          ? 'bg-[#eef6ee] border-[#3d784d]/50'
                          : prog.complete
                          ? 'bg-[#fff4d4] border-[#c8963e]/75'
                          : 'bg-[#fffaf0] border-[#8a6a3b]/28'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-base font-bold text-[#2b221a]">
                            {err.title}
                          </div>
                          <div className="text-[11px] text-[#7a6342]">{err.rewardText}</div>
                        </div>
                        {prog.claimed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2e5538] shrink-0">
                            <Check className="w-3.5 h-3.5" />
                            Stamped
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#6d5635] tabular-nums shrink-0">
                            {prog.current}/{prog.target}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4f4132] mt-1.5 leading-snug">
                        {err.description}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex-1 h-2 rounded-full bg-[#dfd1b2] overflow-hidden">
                          <div
                            className="h-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: prog.claimed ? '#3d784d' : '#c8912c',
                            }}
                          />
                        </div>
                        {!prog.claimed && (
                          <button
                            disabled={!prog.complete}
                            onClick={() => {
                              sound.playStamp();
                              onClaimErrand(err.id);
                              flash(`Stamped! Earned ${err.stamps} Merit Stamps.`);
                            }}
                            className="px-3 py-1.5 rounded-md bg-[#b8842e] hover:bg-[#cf9638] disabled:opacity-40 disabled:cursor-not-allowed text-[#fffdf5] text-[11px] font-semibold whitespace-nowrap shrink-0"
                          >
                            Claim Stamp
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: FULL NI NO KUNI IP — CHARACTERS, LOCATIONS & LORE */}
          {!activeLock && tab === 'realms' && (
            <div className="h-full overflow-y-auto p-6 md:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#8a6a3b]/25">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                    Full Ni no Kuni World Encyclopedia
                  </h2>
                  <p className="text-xs text-[#5e4e3a] mt-0.5">
                    Explore heroes, companions, villains, and realms across{' '}
                    <em>Wrath of the White Witch</em>, <em>Revenant Kingdom</em>, the{' '}
                    <em>2019 Movie</em>, and <em>Cross Worlds</em>.
                  </p>
                </div>

                {/* Sub-view switcher */}
                <div className="flex items-center gap-1 p-1 bg-[#e8dab9] rounded-lg shrink-0">
                  {(
                    [
                      ['characters', `Characters (${UNIVERSE_CHARACTERS.length})`],
                      ['locations', `Locations (${UNIVERSE_LOCATIONS.length})`],
                      ['lore', 'Chronicles'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => {
                        sound.playPageTurn();
                        setIpView(id);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        ipView === id
                          ? 'bg-[#fffaf0] text-[#2b221a] shadow-sm'
                          : 'text-[#665540] hover:text-[#2b221a]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Era Filter Strip */}
              {ipView !== 'lore' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setIpEra('all')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                      ipEra === 'all'
                        ? 'bg-[#2b2117] text-[#ffefc9] border-[#c8963e]'
                        : 'bg-[#fffaf0] text-[#4f4132] border-[#8a6a3b]/30 hover:bg-[#efe4ca]'
                    }`}
                  >
                    All Eras
                  </button>
                  {UNIVERSE_ERAS.map((era) => {
                    const active = ipEra === era.id;
                    return (
                      <button
                        key={era.id}
                        onClick={() => setIpEra(era.id)}
                        className="px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors"
                        style={
                          active
                            ? {
                                backgroundColor: era.color,
                                color: '#fffdf7',
                                borderColor: era.color,
                              }
                            : {
                                backgroundColor: '#fffaf0',
                                color: '#4f4132',
                                borderColor: 'rgba(138,106,59,0.3)',
                              }
                        }
                      >
                        {era.shortLabel} ({era.year})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* CHARACTERS DIRECTORY */}
              {ipView === 'characters' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {UNIVERSE_CHARACTERS.filter((c) => ipEra === 'all' || c.era === ipEra).map((ch) => {
                    const era = UNIVERSE_ERA_MAP[ch.era];
                    return (
                      <article
                        key={ch.id}
                        className="rounded-xl bg-[#fffaf0] border border-[#8a6a3b]/30 p-4 flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm text-[#fffdf5] shrink-0 border border-[#fff2c9]"
                              style={{ backgroundColor: ch.color }}
                            >
                              {ch.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display text-base font-bold text-[#2b221a] leading-tight truncate">
                                {ch.name}
                              </h3>
                              <div className="text-[11px] text-[#6d5940] truncate">{ch.title}</div>
                            </div>
                          </div>
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded shrink-0"
                            style={{ backgroundColor: era.accentBg, color: era.color }}
                          >
                            {ch.role}
                          </span>
                        </div>
                        <p className="text-xs text-[#433627] leading-snug">{ch.bio}</p>
                        <div className="text-[11px] italic text-[#6d5738] bg-[#f3e7cb]/65 rounded-md px-2.5 py-1.5 border border-[#8a6a3b]/15">
                          &ldquo;{ch.quote}&rdquo;
                        </div>
                        <div className="mt-auto pt-2 border-t border-[#8a6a3b]/15 space-y-0.5 text-[11px] text-[#6d5940]">
                          <div>
                            <strong className="text-[#4a3a26]">{era.shortLabel}</strong> · {ch.origin}
                          </div>
                          <div>
                            <strong className="text-[#4a3a26]">Gift:</strong> {ch.weaponOrGift}
                          </div>
                          {ch.soulmateNote && (
                            <div className="text-[#7c52a3]">{ch.soulmateNote}</div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* LOCATIONS DIRECTORY */}
              {ipView === 'locations' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {UNIVERSE_LOCATIONS.filter((l) => ipEra === 'all' || l.era === ipEra).map((loc) => {
                    const era = UNIVERSE_ERA_MAP[loc.era];
                    return (
                      <article
                        key={loc.id}
                        className="rounded-xl bg-[#fffaf0] border border-[#8a6a3b]/30 p-4 flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div
                              className="text-[10px] font-bold uppercase tracking-wider"
                              style={{ color: era.color }}
                            >
                              {era.shortLabel} · {loc.kind}
                            </div>
                            <h3 className="font-display text-lg font-bold text-[#2b221a] leading-tight">
                              {loc.name}
                            </h3>
                          </div>
                          <span
                            className="w-3 h-3 rounded-full mt-1.5 shrink-0 border border-black/15"
                            style={{ backgroundColor: loc.color }}
                          />
                        </div>
                        <p className="text-xs text-[#433627] leading-relaxed">{loc.description}</p>
                        {loc.parallelLink && (
                          <div className="text-[11px] text-[#6e4e96] font-medium">
                            Twin-World Link: {loc.parallelLink}
                          </div>
                        )}
                        <div className="mt-auto pt-2 border-t border-[#8a6a3b]/15 text-[11px] text-[#6d5940]">
                          <strong className="text-[#4a3a26]">Notable Figures:</strong>{' '}
                          {loc.residents.join(', ')}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* CLASSIC SAGES & LORE CODEX */}
              {ipView === 'lore' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {GREAT_REALMS_CODEX.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-xl bg-[#fffaf0] border border-[#8a6a3b]/30 p-4 flex flex-col gap-2"
                    >
                      <div>
                        <div className="text-[11px] font-semibold text-[#8c6421]">{entry.era}</div>
                        <h3 className="font-display text-lg font-bold text-[#2b221a] leading-tight">
                          {entry.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#433627] leading-relaxed flex-1">
                        {entry.summary}
                      </p>
                      <div className="pt-2 border-t border-[#8a6a3b]/15 text-[11px] text-[#6d5940]">
                        <strong className="text-[#4a3a26]">Key Figures:</strong> {entry.keyFigures}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: TALES OF WONDER & HORACE'S RIDDLES */}
          {!activeLock && tab === 'tales' && (
            <div className="h-full grid grid-cols-1 lg:grid-cols-2 overflow-y-auto">
              <div className="p-6 flex flex-col gap-3">
                <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                  Tales of Wonder
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {TALES_OF_WONDER.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTaleId(t.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                        selectedTale.id === t.id
                          ? 'bg-[#2b2117] text-[#ffefc9] border-[#c8963e]'
                          : 'bg-[#fffaf0] text-[#4f4132] border-[#8a6a3b]/30 hover:bg-[#efe4ca]'
                      }`}
                    >
                      {t.number}
                    </button>
                  ))}
                </div>
                <div className="mt-1 p-5 rounded-xl bg-[#f3e7cb] border border-[#8a6a3b]/35 flex-1">
                  <div className="text-xs font-semibold text-[#8c6421]">{selectedTale.number}</div>
                  <h3 className="font-display text-xl font-bold text-[#2b221a] mt-0.5">
                    {selectedTale.title}
                  </h3>
                  <p className="text-sm text-[#3d3023] mt-3 leading-relaxed">
                    {selectedTale.excerpt}
                  </p>
                  <p className="text-xs italic text-[#6d5738] mt-4 pt-3 border-t border-[#8a6a3b]/20">
                    &ldquo;{selectedTale.moral}&rdquo;
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-3.5 overflow-y-auto">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#2b221a]">
                    Horace&apos;s Riddles
                  </h2>
                  <p className="text-xs text-[#665540]">
                    Read the Tales on the left to answer the sage and unlock secret magic.
                  </p>
                </div>
                {HORACE_RIDDLES.map((r) => {
                  const solved = save.solvedRiddles.includes(r.id);
                  const err = riddleError[r.id];
                  return (
                    <div
                      key={r.id}
                      className={`p-4 rounded-xl border ${
                        solved
                          ? 'bg-[#eef6ee] border-[#3d784d]/50'
                          : 'bg-[#fffaf0] border-[#8a6a3b]/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-base font-bold text-[#2b221a]">
                            {r.title}
                          </div>
                          <div className="text-[11px] text-[#736047]">{r.location}</div>
                        </div>
                        {solved && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2e5538]">
                            <Check className="w-3.5 h-3.5" />
                            Solved
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#3d3125] mt-2 leading-snug">{r.question}</p>
                      <div className="text-[11px] text-[#8c6421] mt-1 font-medium">
                        Reward: {r.rewardLabel}
                      </div>

                      {!solved && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {r.options.map((opt, idx) => (
                            <button
                              key={opt}
                              onClick={() => {
                                if (idx === r.answerIndex) {
                                  setRiddleError((prev) => ({ ...prev, [r.id]: '' }));
                                  onSolveRiddle(r.id);
                                  flash(`Horace smiled! ${r.rewardLabel}`);
                                } else {
                                  setRiddleError((prev) => ({
                                    ...prev,
                                    [r.id]: 'Not quite — check the matching Tale on the left!',
                                  }));
                                  setSelectedTaleId(r.clueTaleId);
                                }
                              }}
                              className="px-3 py-1.5 rounded-md border border-[#8a6a3b]/40 bg-[#f6ebd3] hover:bg-[#e8b346] hover:text-[#261808] text-xs font-semibold text-[#2b221a] transition-colors"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                      {err && <div className="mt-2 text-[11px] text-[#a33928] font-medium">{err}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* DS-style Rune Drawing Practice Slate */}
      {practiceRuneId && (
        <RuneCastModal
          runeId={practiceRuneId}
          title="Wizard’s Companion · Practice"
          onCastSuccess={(_id, res) => {
            setPracticeRuneId(null);
            flash(
              res.grade === 'BRILLIANT'
                ? `BRILLIANT! ${res.score}% mastery on the ${practiceRuneId.replace('_', ' ')} rune!`
                : `Spell rune cast cleanly (${res.score}%)!`
            );
          }}
          onClose={() => setPracticeRuneId(null)}
        />
      )}

      {/* Tactile Circular Brass Cauldron Stirring Minigame */}
      {stirringRecipeId && (() => {
        const rec = ALCHEMY_RECIPES.find((r) => r.id === stirringRecipeId);
        const out = rec ? getItemById(rec.outputId) : undefined;
        if (!rec || !out) return null;
        return (
          <CauldronStirModal
            outputName={`${out.name}${rec.outputQty > 1 ? `\u00A0×${rec.outputQty}` : ''}`}
            outputColor={out.color}
            ingredientLabels={rec.ingredients.map((i) => `${i.qty}× ${getItemById(i.id)?.name ?? i.id}`)}
            onComplete={() => {
              onCraft(rec.id);
              setStirringRecipeId(null);
              flash(`Brewed ${rec.outputQty}× ${out.name}!`);
            }}
            onClose={() => setStirringRecipeId(null)}
          />
        );
      })()}
    </div>
  );
}
