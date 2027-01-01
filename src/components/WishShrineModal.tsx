import React, { useMemo, useState } from 'react';
import { Check, Coins, Lock, Ticket, Users, X } from 'lucide-react';
import { ASSETS, SIGN_META } from '../game/data';
import { sound } from '../game/audio';
import {
  getAllyEffectPower,
  MAX_AWAKENING,
  TICKET_SINGLE_PRICE,
  TICKET_TEN_PRICE,
  WISH_BANNERS,
  WISH_HEROES,
  WISH_PITY_LIMIT,
  WishBannerId,
  WishBatchResult,
  WishHeroDef,
  WishPullResultItem,
} from '../game/gacha';
import { UNIVERSE_ERA_MAP } from '../game/universe';
import { SaveData } from '../game/types';
import { CornerFiligree, SignIcon } from './Icons';

interface WishShrineModalProps {
  save: SaveData;
  onClose: () => void;
  onPerformWish: (count: 1 | 10, bannerId: WishBannerId) => WishBatchResult | null;
  onBuyTickets: (qty: 1 | 10) => void;
  onEquipAlly: (heroId: string | null) => void;
}

function getHeroPortrait(kind: WishHeroDef['portraitKind']): string {
  switch (kind) {
    case 'bramble':
      return ASSETS.portraitBramble;
    case 'pebblefin':
      return ASSETS.portraitPebblefin;
    case 'galewisp':
      return ASSETS.portraitGalewisp;
    case 'pip':
      return ASSETS.portraitPip;
    case 'elder':
      return ASSETS.portraitElder;
    case 'vesper':
      return ASSETS.portraitVesper;
    default:
      return ASSETS.portraitLinden;
  }
}

function rarityTheme(rarity: 3 | 4 | 5) {
  if (rarity === 5) {
    return {
      border: 'border-[#dfb04c]',
      bg: 'bg-gradient-to-b from-[#2c2317] to-[#1a1510]',
      text: 'text-[#f8dc8c]',
      star: 'text-[#f2c45a]',
      accent: '#f0c558',
    };
  }
  if (rarity === 4) {
    return {
      border: 'border-[#8fa5c8]',
      bg: 'bg-gradient-to-b from-[#1f2633] to-[#141821]',
      text: 'text-[#dce8fc]',
      star: 'text-[#b5cdf2]',
      accent: '#9eb8e2',
    };
  }
  return {
    border: 'border-[#5a6678]/65',
    bg: 'bg-gradient-to-b from-[#1a2029] to-[#13171f]',
    text: 'text-[#cfd9e6]',
    star: 'text-[#8ea5bf]',
    accent: '#7c96b4',
  };
}

function AstrolabeEmblem({ className = 'w-5 h-5', color = '#e7be62' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="1.5" strokeOpacity="0.85" />
      <ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(-28 16 16)" stroke={color} strokeWidth="1.2" strokeOpacity="0.6" />
      <path d="M16 5 L18 14 L27 16 L18 18 L16 27 L14 18 L5 16 L14 14 Z" fill={color} />
      <circle cx="16" cy="16" r="2" fill="#fffaf0" />
    </svg>
  );
}

export function WishShrineModal({
  save,
  onClose,
  onPerformWish,
  onBuyTickets,
  onEquipAlly,
}: WishShrineModalProps) {
  const [view, setView] = useState<'banner' | 'roster' | 'shop'>('banner');
  const [bannerId, setBannerId] = useState<WishBannerId>('all_star');
  const [pullResults, setPullResults] = useState<WishPullResultItem[] | null>(null);
  const [revealPhase, setRevealPhase] = useState<'idle' | 'shooting' | 'revealed'>('idle');
  const [burstRarity, setBurstRarity] = useState<3 | 4 | 5>(4);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeBanner = WISH_BANNERS.find((b) => b.id === bannerId) ?? WISH_BANNERS[0];
  const ownedIds = Object.keys(save.wishRoster);
  const featuredHeroes = activeBanner.featuredHeroIds
    .map((id) => WISH_HEROES.find((h) => h.id === id))
    .filter((h): h is WishHeroDef => Boolean(h));

  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: `${(i * 19 + 5) % 94}%`,
        top: `${(i * 23 + 8) % 88}%`,
        size: i % 5 === 0 ? 2.5 : 1.5,
        dur: `${6 + (i % 5) * 1.6}s`,
        delay: `${-(i * 0.8)}s`,
      })),
    []
  );

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2400);
  };

  const triggerPull = (count: 1 | 10) => {
    if (save.starlightTickets < count) {
      sound.playClick();
      setView('shop');
      flash(`Requires ${count} Starlight Tickets.`);
      return;
    }
    const res = onPerformWish(count, bannerId);
    if (!res) return;
    const best = Math.max(...res.items.map((x) => x.hero.rarity)) as 3 | 4 | 5;
    setBurstRarity(best);
    setPullResults(res.items);
    setRevealPhase('shooting');
    sound.unlock();
    if (best === 5) sound.playMiracle();
    else if (best === 4) sound.playVictory();
    else sound.playGlorm(true);

    window.setTimeout(() => {
      setRevealPhase('revealed');
    }, 980);
  };

  const burstColor =
    burstRarity === 5 ? '#f2c45a' : burstRarity === 4 ? '#adc8f5' : '#89a7c7';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b0e14]/88 flex items-center justify-center p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Starlight Shrine"
    >
      <div className="relative w-full max-w-6xl h-full max-h-[820px] rounded-xl overflow-hidden border border-[#c89a45]/60 shadow-[0_28px_80px_rgba(0,0,0,0.82)] bg-[#141821] flex flex-col">
        {/* Painted observatory backdrop */}
        <img
          src={ASSETS.arenaShrine}
          alt="Hilltop bell shrine under twilight sky"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-22 pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,20,28,0.86) 0%, rgba(16,20,28,0.84) 55%, rgba(13,16,22,0.97) 100%)',
          }}
        />
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {stars.map((s, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#fff5d6] animate-pollen"
              style={
                {
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  '--dur': s.dur,
                  '--delay': s.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Clean Observatory Header */}
        <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#c89a45]/30 bg-[#12161e]/92 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <AstrolabeEmblem className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-xl md:text-2xl font-bold text-[#f7eed8] leading-none truncate">
                Starlight Shrine
              </h2>
              <p className="text-[11px] text-[#b8b09e] mt-1 truncate">
                Echoes from White Witch · Revenant Kingdom · 2019 Film · Cross Worlds
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 tabular-nums text-xs">
            {feedback && (
              <span className="hidden lg:inline text-[#f0d181] font-medium">{feedback}</span>
            )}
            <span className="flex items-center gap-1.5 text-[#f2e8cf] font-semibold">
              <Ticket className="w-3.5 h-3.5 text-[#e5ba5c]" />
              {save.starlightTickets}
            </span>
            <span className="text-[#696254]" aria-hidden="true">·</span>
            <span className="flex items-center gap-1.5 text-[#e8c670] font-semibold">
              <Coins className="w-3.5 h-3.5" />
              {save.guilders} G
            </span>
            <button
              onClick={onClose}
              aria-label="Close Starlight Shrine"
              className="ml-1 w-8 h-8 rounded-md bg-[#1f2530] hover:bg-[#2d3544] border border-[#c89a45]/40 flex items-center justify-center text-[#f2e8cf] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Quiet Tab Navigation */}
        <nav className="relative z-10 flex items-center gap-6 px-6 border-b border-white/10 shrink-0">
          {(
            [
              ['banner', 'Star-Gates'],
              ['roster', `Allies (${ownedIds.length}/${WISH_HEROES.length})`],
              ['shop', 'Exchange'],
            ] as const
          ).map(([id, label]) => {
            const active = view === id;
            return (
              <button
                key={id}
                onClick={() => {
                  sound.playPageTurn();
                  setView(id);
                }}
                className={`relative py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active ? 'text-[#f5d57f]' : 'text-[#a9a499] hover:text-[#f2e8cf]'
                }`}
              >
                {label}
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#dfb04c]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Content Area */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 md:px-6 pb-5 pt-4">
          {/* === CRAFTED ASTROLABE REVEAL OVERLAY === */}
          {revealPhase === 'shooting' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0f131b]/95 overflow-hidden">
              <div className="relative w-52 h-52 flex items-center justify-center">
                <svg
                  viewBox="0 0 200 200"
                  className="absolute inset-0 w-full h-full animate-astrolabe-turn"
                  aria-hidden="true"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r="86"
                    fill="none"
                    stroke={burstColor}
                    strokeWidth="1"
                    strokeOpacity="0.45"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="72"
                    fill="none"
                    stroke={burstColor}
                    strokeWidth="1.2"
                    strokeDasharray="4 6"
                    strokeOpacity="0.65"
                  />
                  <ellipse
                    cx="100"
                    cy="100"
                    rx="84"
                    ry="28"
                    transform="rotate(-24 100 100)"
                    fill="none"
                    stroke={burstColor}
                    strokeWidth="1.1"
                    strokeOpacity="0.55"
                  />
                  <ellipse
                    cx="100"
                    cy="100"
                    rx="84"
                    ry="28"
                    transform="rotate(36 100 100)"
                    fill="none"
                    stroke={burstColor}
                    strokeWidth="1"
                    strokeOpacity="0.35"
                  />
                </svg>
                <svg
                  viewBox="0 0 120 120"
                  className="w-24 h-24 animate-star-burst-bloom"
                  aria-hidden="true"
                >
                  <path
                    d="M60 4 L69 51 L116 60 L69 69 L60 116 L51 69 L4 60 L51 51 Z"
                    fill={burstColor}
                  />
                  <circle cx="60" cy="60" r="10" fill="#fffaf0" />
                </svg>
              </div>
              <div className="mt-4 font-display text-2xl md:text-3xl font-bold text-[#f7eed8]">
                {burstRarity === 5
                  ? 'A Mythic Echo Answers'
                  : burstRarity === 4
                  ? 'An Epic Echo Answers'
                  : 'Across the Mirror Sky'}
              </div>
              <div className="text-xs text-[#b5b0a4] mt-1 tracking-wide">
                {activeBanner.name}
              </div>
            </div>
          )}

          {/* === PULL RESULTS GRID === */}
          {revealPhase === 'revealed' && pullResults && (
            <div className="space-y-4 animate-page-in">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#f7eed8]">
                    Answered Echoes
                  </h3>
                  <p className="text-xs text-[#b8b09e] mt-0.5">
                    Equip any companion below to summon their ability with <strong className="text-[#f2e8cf]">H</strong> in battle.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerPull(pullResults.length === 10 ? 10 : 1)}
                    className="px-4 py-2 rounded-md rpg-plate-gold text-xs font-bold whitespace-nowrap"
                  >
                    Call Again ({pullResults.length}×)
                  </button>
                  <button
                    onClick={() => {
                      setPullResults(null);
                      setRevealPhase('idle');
                    }}
                    className="px-4 py-2 rounded-md bg-[#222834] hover:bg-[#2d3544] text-[#f2e8cf] text-xs font-medium border border-white/15"
                  >
                    Return
                  </button>
                </div>
              </div>

              <div
                className={`grid gap-3 ${
                  pullResults.length === 1
                    ? 'grid-cols-1 max-w-sm mx-auto'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                }`}
              >
                {pullResults.map((res, idx) => {
                  const theme = rarityTheme(res.hero.rarity);
                  const era = UNIVERSE_ERA_MAP[res.hero.era];
                  const equipped = save.equippedAllyId === res.hero.id;
                  return (
                    <div
                      key={`${res.hero.id}-${idx}`}
                      className={`relative rounded-lg border p-3 flex flex-col gap-2.5 ${theme.border} ${theme.bg}`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] tracking-wide">
                        <span className={`font-semibold ${theme.star}`}>
                          {'★'.repeat(res.hero.rarity)}
                        </span>
                        {res.isNew ? (
                          <span className="font-semibold text-[#96d9a8]">New</span>
                        ) : (
                          <span className="font-medium text-[#e9c875] tabular-nums">
                            Awk +{res.newAwakening}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-11 h-11 rounded-md overflow-hidden border shrink-0"
                          style={{ borderColor: era.color }}
                        >
                          <img
                            src={getHeroPortrait(res.hero.portraitKind)}
                            alt={res.hero.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className={`font-display text-sm font-bold leading-tight ${theme.text}`}>
                            {res.hero.name}
                          </div>
                          <div className="text-[10px] text-[#a9a49a] mt-0.5 leading-tight">
                            {era.shortLabel}
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-[#ede4cf] border-t border-white/10 pt-2 flex-1">
                        <div className="font-semibold flex items-center gap-1.5">
                          <SignIcon sign={res.hero.sign} className="w-3 h-3 shrink-0" />
                          <span className="leading-tight">{res.hero.abilityName}</span>
                        </div>
                        <div className="text-[10px] text-[#b8b1a3] mt-1 leading-snug">
                          {res.hero.abilityDesc}
                        </div>
                      </div>

                      {res.duplicateGuilders > 0 && (
                        <div className="text-[10px] text-[#dfc074] tabular-nums">
                          +{res.duplicateGuilders} G duplicate bonus
                        </div>
                      )}

                      <button
                        onClick={() => {
                          sound.playSwitch();
                          onEquipAlly(res.hero.id);
                          flash(`${res.hero.name} set as Battle Ally.`);
                        }}
                        className={`w-full py-1.5 rounded text-[11px] font-semibold transition-colors ${
                          equipped
                            ? 'bg-[#2c4f38] text-[#e8f8ed] border border-[#5f9e73]/50'
                            : 'bg-[#272f3d] hover:bg-[#343e50] text-[#f5ebd4] border border-[#c89a45]/40'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Set Ally'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 1: STAR-GATES === */}
          {revealPhase === 'idle' && view === 'banner' && (
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5">
              {/* Banner Selector */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#b5ae9f] pb-1 border-b border-white/10">
                  Star-Gates
                </div>
                {WISH_BANNERS.map((b) => {
                  const active = b.id === bannerId;
                  return (
                    <button
                      key={b.id}
                      onClick={() => {
                        sound.playPageTurn();
                        setBannerId(b.id);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors ${
                        active
                          ? 'bg-[#222938] border-[#dfb04c]/80 text-[#f8f0dc]'
                          : 'bg-transparent border-transparent text-[#b8b2a5] hover:bg-white/[0.04] hover:text-[#f2e8cf]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[9px] leading-none"
                          style={{ color: active ? '#f0c558' : b.color }}
                        >
                          ◆
                        </span>
                        <span className="font-display text-sm font-semibold leading-tight">
                          {b.name}
                        </span>
                      </div>
                      <div className="text-[10px] opacity-75 mt-0.5 pl-3.5">{b.subtitle}</div>
                    </button>
                  );
                })}

                {/* Pity Ledger */}
                <div className="mt-4 pt-3 border-t border-white/10 space-y-2 px-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#c8c0af]">Mythic Guarantee</span>
                    <span className="font-semibold text-[#f2d079] tabular-nums">
                      {save.wishPityCount} / {WISH_PITY_LIMIT}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-sm bg-[#0d1016] overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-[#dfb04c] transition-all"
                      style={{
                        width: `${Math.min(100, (save.wishPityCount / WISH_PITY_LIMIT) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="text-[10px] text-[#9e988c] leading-snug tabular-nums">
                    {save.totalWishes} total calls · Guaranteed ★5 at {WISH_PITY_LIMIT}
                  </div>
                </div>
              </div>

              {/* Featured Observatory Panel */}
              <div className="relative rounded-lg border border-[#c89a45]/45 bg-gradient-to-br from-[#1d222e] via-[#171c26] to-[#231c17] p-5 md:p-6 flex flex-col justify-between gap-6">
                <CornerFiligree className="absolute top-2.5 left-2.5 w-5 h-5 text-[#c89a45]/60 pointer-events-none" />
                <CornerFiligree flipX className="absolute top-2.5 right-2.5 w-5 h-5 text-[#c89a45]/60 pointer-events-none" />

                <div>
                  <div className="text-[11px] font-medium text-[#d8ba76]">
                    {activeBanner.subtitle}
                  </div>
                  <h3 className="font-display text-3xl md:text-4xl font-bold text-[#f8f0dc] mt-0.5">
                    {activeBanner.name}
                  </h3>
                  <p className="text-xs text-[#c6beae] mt-1.5 max-w-xl leading-relaxed">
                    Call companions across mirrored timelines to fight at Linden&apos;s side.
                    Press <strong className="text-[#f5ebd4]">H</strong> in battle to invoke your
                    equipped ally&apos;s signature skill. Duplicate echoes awaken rank up to +{MAX_AWAKENING}.
                  </p>

                  {/* Featured Heroes Grid */}
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {featuredHeroes.map((h) => {
                      const theme = rarityTheme(h.rarity);
                      const era = UNIVERSE_ERA_MAP[h.era];
                      const ownedRank = save.wishRoster[h.id];
                      return (
                        <div
                          key={h.id}
                          className={`rounded-md border p-3 flex items-start gap-3 ${theme.border} bg-[#10141c]/72`}
                        >
                          <img
                            src={getHeroPortrait(h.portraitKind)}
                            alt={h.name}
                            referrerPolicy="no-referrer"
                            className="w-13 h-13 rounded-md object-cover border shrink-0"
                            style={{ borderColor: h.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`font-display text-sm font-bold leading-tight ${theme.text}`}>
                                {h.name}
                              </span>
                              <span className={`text-[10px] shrink-0 ${theme.star}`}>
                                {'★'.repeat(h.rarity)}
                              </span>
                            </div>
                            <div className="text-[10px] text-[#aba496] mt-0.5">
                              {era.shortLabel} · {SIGN_META[h.sign].label}
                              {ownedRank !== undefined ? ` · Rank +${ownedRank}` : ''}
                            </div>
                            <div className="mt-1.5 text-[11px] font-semibold text-[#f3ead4]">
                              {h.abilityName}
                            </div>
                            <div className="text-[10px] text-[#b9b2a4] leading-snug">
                              {h.abilityDesc}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                  <div className="text-[11px] text-[#aea89b] tabular-nums">
                    ★5 6% · ★4 28% · ★3 66%
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => triggerPull(1)}
                      className="px-5 py-2.5 rounded-md bg-[#232936] hover:bg-[#2f3747] border border-[#c89a45]/45 text-[#f5ebd4] text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Ticket className="w-3.5 h-3.5 text-[#e5ba5c]" />
                      <span>Call Once</span>
                    </button>
                    <button
                      onClick={() => triggerPull(10)}
                      className="px-6 py-2.5 rounded-md rpg-plate-gold text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <span>Call Ten (10 Tickets)</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === TAB 2: ALLY ROSTER === */}
          {revealPhase === 'idle' && view === 'roster' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#f7eed8]">
                    Ally Roster
                  </h3>
                  <p className="text-xs text-[#b8b09e] mt-0.5">
                    One equipped ally travels with Linden across the Atlas and enters battle on{' '}
                    <strong className="text-[#f2e8cf]">H</strong>.
                  </p>
                </div>
                {save.equippedAllyId && (
                  <button
                    onClick={() => {
                      onEquipAlly(null);
                      flash('Cleared active Battle Ally.');
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#222834] text-[#cfc6b4] text-xs hover:text-[#f8f0dc] border border-white/15"
                  >
                    Remove Active Ally
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {WISH_HEROES.map((hero) => {
                  const ownedRank = save.wishRoster[hero.id];
                  const owned = ownedRank !== undefined;
                  const equipped = save.equippedAllyId === hero.id;
                  const era = UNIVERSE_ERA_MAP[hero.era];
                  const theme = rarityTheme(hero.rarity);
                  const scaledPower = owned
                    ? getAllyEffectPower(hero.abilityPower, ownedRank)
                    : hero.abilityPower;

                  return (
                    <div
                      key={hero.id}
                      className={`rounded-md border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                        owned
                          ? `${theme.border} ${equipped ? 'bg-[#252a38]' : 'bg-[#1a1f29]/90'}`
                          : 'border-white/10 bg-[#14171f]/65 opacity-65'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="relative w-13 h-13 rounded-md overflow-hidden border shrink-0 bg-[#101319]"
                          style={{ borderColor: owned ? era.color : '#3c4352' }}
                        >
                          {owned ? (
                            <img
                              src={getHeroPortrait(hero.portraitKind)}
                              alt={hero.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#6e7787]">
                              <Lock className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`font-display text-sm font-bold leading-tight ${
                                owned ? theme.text : 'text-[#8e95a3]'
                              }`}
                            >
                              {owned ? hero.name : 'Unmet Traveler'}
                            </span>
                            <span className={`text-[10px] shrink-0 ${theme.star}`}>
                              {'★'.repeat(hero.rarity)}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#aba496] mt-0.5">
                            {era.shortLabel} · {SIGN_META[hero.sign].label}
                            {owned ? ` · Awk +${ownedRank}/${MAX_AWAKENING}` : ''}
                          </div>
                          <div className="mt-1.5 text-[11px] font-semibold text-[#f3ead4]">
                            {hero.abilityName} {owned ? `· Power ${scaledPower}` : ''}
                          </div>
                          <p className="text-[10px] text-[#b9b2a4] leading-snug mt-0.5">
                            {owned
                              ? hero.abilityDesc
                              : `Appears through the ${era.shortLabel} star-gate.`}
                          </p>
                        </div>
                      </div>

                      {owned && (
                        <>
                          <p className="text-[10px] italic text-[#d5ccb8]/85 border-t border-white/10 pt-2">
                            &ldquo;{hero.quote}&rdquo;
                          </p>
                          <button
                            onClick={() => {
                              sound.playSwitch();
                              onEquipAlly(hero.id);
                              flash(`${hero.name} set as Battle Ally.`);
                            }}
                            className={`w-full py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                              equipped
                                ? 'bg-[#2c4f38] text-[#e8f8ed] border border-[#5f9e73]/50'
                                : 'bg-[#272f3d] hover:bg-[#343e50] text-[#f5ebd4] border border-[#c89a45]/45'
                            }`}
                          >
                            {equipped ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Active Ally (H)</span>
                              </>
                            ) : (
                              <span>Set as Battle Ally</span>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 3: EXCHANGE === */}
          {revealPhase === 'idle' && view === 'shop' && (
            <div className="max-w-3xl mx-auto space-y-5 py-2">
              <div className="border-b border-white/10 pb-3">
                <h3 className="font-display text-2xl font-bold text-[#f7eed8]">
                  Ticket Exchange
                </h3>
                <p className="text-xs text-[#b8b09e] mt-1">
                  Tickets are earned by clearing chapters (+5), Solosseum trials (+3), Horace&apos;s
                  riddles (+2), and exploration spots (+1), or traded for Guilders below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg border border-white/15 bg-[#1b202b] p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="font-display text-xl font-bold text-[#f7eed8] flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-[#e5ba5c]" />
                      <span>Single Ticket</span>
                    </div>
                    <p className="text-xs text-[#b5ae9f] mt-1.5 leading-relaxed">
                      Good for one call at any Star-Gate and advancing your Mythic guarantee by 1.
                    </p>
                  </div>
                  <button
                    disabled={save.guilders < TICKET_SINGLE_PRICE}
                    onClick={() => {
                      sound.playGlorm(true);
                      onBuyTickets(1);
                      flash('Exchanged 120 G for 1 Ticket.');
                    }}
                    className="w-full py-2.5 rounded-md bg-[#283040] hover:bg-[#343e52] border border-[#c89a45]/45 disabled:opacity-40 disabled:cursor-not-allowed text-[#f5ebd4] font-semibold text-xs tabular-nums"
                  >
                    Trade {TICKET_SINGLE_PRICE} G
                  </button>
                </div>

                <div className="rounded-lg border border-[#dfb04c]/65 bg-gradient-to-br from-[#23201b] to-[#1a1f29] p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="font-display text-xl font-bold text-[#f6d98a] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#e5ba5c]" />
                      <span>Ten-Ticket Folio</span>
                    </div>
                    <p className="text-xs text-[#c7bfae] mt-1.5 leading-relaxed">
                      Bundle of ten calls at a 200 G discount. Guarantees at least one ★4 or higher
                      companion.
                    </p>
                  </div>
                  <button
                    disabled={save.guilders < TICKET_TEN_PRICE}
                    onClick={() => {
                      sound.playVictory();
                      onBuyTickets(10);
                      flash('Exchanged 1,000 G for 10 Tickets.');
                    }}
                    className="w-full py-2.5 rounded-md rpg-plate-gold disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs tabular-nums"
                  >
                    Trade {TICKET_TEN_PRICE} G
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
