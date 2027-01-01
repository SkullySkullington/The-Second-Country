import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Hammer,
  Sparkles,
  Trees,
  Mountain,
  Sprout,
  Droplets,
  ScrollText,
  Users,
  Smile,
  Check,
  Home,
  HelpCircle,
} from 'lucide-react';
import { ASSETS } from '../game/data';
import {
  BASE_RESIDENTS,
  KINGDOM_DECREES,
  KINGDOM_PLOTS,
  LIFE_JOBS,
  KingdomPlotDef,
  canUpgradePlot,
  computeKingdomYieldPerMin,
  computePendingHarvest,
  computeTotalKingdomLevels,
  getLifeRank,
} from '../game/kingdom';
import { WISH_HEROES } from '../game/gacha';
import { KingdomPlotId, LifeJobId, SaveData } from '../game/types';

interface KingdomModalProps {
  save: SaveData;
  onClose: () => void;
  onOpenTutorial?: () => void;
  onOpenBloomwalker: () => void;
  onUpgradePlot: (plotId: KingdomPlotId) => void;
  onAssignResident: (plotId: KingdomPlotId, residentId: string | null) => void;
  onPerformLifeAction: (jobId: LifeJobId) => void;
  onCollectHarvest: () => void;
  onEnactDecree: (decreeId: string) => void;
}

function BuildingSvg({ id, level }: { id: KingdomPlotId; level: number }) {
  if (level <= 0) {
    return (
      <svg viewBox="0 0 80 64" className="h-14 w-16 drop-shadow-[0_4px_6px_rgba(25,18,10,0.4)]">
        <ellipse cx="40" cy="54" rx="28" ry="8" fill="rgba(74,56,30,0.38)" />
        <rect x="20" y="34" width="40" height="20" rx="2" fill="none" stroke="#8a6435" strokeWidth="2.5" strokeDasharray="5 4" />
        <rect x="37" y="18" width="6" height="28" rx="1.5" fill="#7a5328" />
        <rect x="24" y="14" width="32" height="14" rx="2" fill="#f3e2b8" stroke="#6c4922" strokeWidth="2" />
        <path d="M32 21 H48" stroke="#8a6435" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  const scale = 1 + (level - 1) * 0.08;
  const roofColor =
    id === 'guild_hall'
      ? level >= 3
        ? '#c98831'
        : '#a94833'
      : id === 'bakery'
      ? '#c85d38'
      : id === 'lumber_mill'
      ? '#4d6f49'
      : id === 'quarry'
      ? '#5c6f7c'
      : id === 'herb_garden'
      ? '#4f8c56'
      : '#6e528e';

  const wallColor = level >= 3 ? '#fff6df' : level >= 2 ? '#f5ead0' : '#eadac0';

  return (
    <svg
      viewBox="0 0 100 84"
      className="h-16 w-20 drop-shadow-[0_7px_10px_rgba(24,16,8,0.46)] transition-transform duration-300"
      style={{ transform: `scale(${scale})` }}
    >
      {/* Ground shadow */}
      <ellipse cx="50" cy="74" rx="36" ry="9" fill="rgba(26,18,10,0.34)" />

      {/* Main timber/plaster body */}
      <rect x="22" y="38" width="56" height="34" rx="2" fill={wallColor} stroke="#5d4022" strokeWidth="2.4" />

      {/* Timber framing */}
      {level >= 2 && (
        <>
          <line x1="36" y1="38" x2="36" y2="72" stroke="#7a5328" strokeWidth="2" opacity="0.65" />
          <line x1="64" y1="38" x2="64" y2="72" stroke="#7a5328" strokeWidth="2" opacity="0.65" />
        </>
      )}

      {/* Special plot details */}
      {id === 'lumber_mill' && (
        <g transform="translate(80 56)">
          <circle r="13" fill="#7c542b" stroke="#452b12" strokeWidth="2.4" />
          <circle r="9" fill="none" stroke="#c89b5a" strokeWidth="1.5" />
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#452b12" strokeWidth="2" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#452b12" strokeWidth="2" />
        </g>
      )}

      {id === 'guild_hall' && level >= 2 && (
        <g>
          <rect x="43" y="8" width="14" height="22" fill={wallColor} stroke="#5d4022" strokeWidth="2" />
          <polygon points="40,10 50,0 60,10" fill={roofColor} stroke="#4e2918" strokeWidth="1.8" />
          <circle cx="50" cy="18" r="3.2" fill="#f2cf70" stroke="#5d4022" strokeWidth="1.2" />
        </g>
      )}

      {/* Chimney */}
      <rect x="64" y="18" width="9" height="19" fill="#9a5b3e" stroke="#4e2f1e" strokeWidth="1.8" />

      {/* Pitched Ghibli roof */}
      <polygon
        points="12,42 50,14 88,42"
        fill={roofColor}
        stroke="#462b19"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Roof ridge highlight */}
      <path d="M22 39 L50 19 L78 39" fill="none" stroke="rgba(255,244,210,0.45)" strokeWidth="2" />

      {/* Door & glowing warm windows */}
      <path d="M43 72 V57 A7 7 0 0 1 57 57 V72 Z" fill="#6e4826" stroke="#3c2612" strokeWidth="1.8" />
      <rect x="27" y="48" width="10" height="10" rx="1.5" fill="#ffd983" stroke="#5d4022" strokeWidth="1.6" />
      <rect x="63" y="48" width="10" height="10" rx="1.5" fill="#ffd983" stroke="#5d4022" strokeWidth="1.6" />

      {/* Lv. 3 gilded banner flag */}
      {level >= 3 && (
        <g>
          <line x1="20" y1="36" x2="20" y2="12" stroke="#5d4022" strokeWidth="2" />
          <polygon points="20,13 33,17 20,22" fill="#e9b956" stroke="#6c4918" strokeWidth="1.2" />
        </g>
      )}

      {/* Flower boxes at herb garden / apothecary / bakery */}
      {(id === 'herb_garden' || id === 'apothecary' || id === 'bakery') && (
        <g>
          <circle cx="29" cy="68" r="3" fill="#e06f58" />
          <circle cx="34" cy="69" r="2.6" fill="#f2d36b" />
          <circle cx="67" cy="68" r="3" fill="#8fb8de" />
          <circle cx="72" cy="69" r="2.5" fill="#f2d36b" />
        </g>
      )}
    </svg>
  );
}

export const KingdomModal: React.FC<KingdomModalProps> = ({
  save,
  onClose,
  onOpenTutorial,
  onOpenBloomwalker,
  onUpgradePlot,
  onAssignResident,
  onPerformLifeAction,
  onCollectHarvest,
  onEnactDecree,
}) => {
  const [selectedPlotId, setSelectedPlotId] = useState<KingdomPlotId>('guild_hall');
  const [tab, setTab] = useState<'build' | 'life' | 'decrees'>('build');
  const [toast, setToast] = useState<string | null>(null);
  const [activeJobPulse, setActiveJobPulse] = useState<LifeJobId | null>(null);

  const kingdom = save.kingdom;
  const purifiedCount = save.bloomwalker.purifiedPatches.length;

  const unlockedResidents = useMemo(() => {
    const summoned = WISH_HEROES.filter((a) => (save.wishRoster[a.id] ?? 0) > 0).map((a) => ({
      id: a.id,
      name: a.name,
      title: a.title,
      specialtyJob: (a.sign === 'sun'
        ? 'chef'
        : a.sign === 'moon'
        ? 'farmer'
        : a.sign === 'star'
        ? 'alchemist'
        : 'florist') as LifeJobId,
      quote: a.quote,
      color: a.color,
    }));
    return [...BASE_RESIDENTS, ...summoned];
  }, [save.wishRoster]);

  const extraCitizens = Math.max(0, unlockedResidents.length - BASE_RESIDENTS.length);
  const yieldPerMin = computeKingdomYieldPerMin(kingdom, purifiedCount, extraCitizens);
  const totalLevels = computeTotalKingdomLevels(kingdom);
  const pending = computePendingHarvest(kingdom, Date.now(), purifiedCount, extraCitizens);
  const selectedPlot: KingdomPlotDef =
    KINGDOM_PLOTS.find((p) => p.id === selectedPlotId) ?? KINGDOM_PLOTS[0];
  const plotState = kingdom.plots[selectedPlot.id];
  const upgradeInfo = canUpgradePlot(selectedPlot.id, kingdom);
  const assignedResident = unlockedResidents.find((r) => r.id === plotState.assignedId) ?? null;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const handleLifeClick = (jobId: LifeJobId, label: string) => {
    setActiveJobPulse(jobId);
    onPerformLifeAction(jobId);
    const job = LIFE_JOBS.find((j) => j.id === jobId);
    if (job) showToast(`${label} · +${job.kgGain} KG, +${job.xpGain} XP`);
    window.setTimeout(() => setActiveJobPulse((cur) => (cur === jobId ? null : cur)), 380);
  };

  const handleUpgrade = () => {
    if (!upgradeInfo.canUpgrade) return;
    onUpgradePlot(selectedPlot.id);
    showToast(`${selectedPlot.name} upgraded to Lv. ${upgradeInfo.nextLevel}!`);
  };

  const handleCollect = () => {
    if (pending.kg <= 0 && Object.values(pending.materials).every((v) => v <= 0)) {
      showToast('Coffers are still filling—check back soon or work a Life Job.');
      return;
    }
    onCollectHarvest();
    showToast(`Collected +${pending.kg} KG & terrace supplies!`);
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#1b150e] text-[#f9f1de] overflow-hidden">
      {/* Top Brass Bar */}
      <header className="rpg-plate z-20 flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 border-b border-[#d6a84e]/45">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="rpg-plate flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#f5dfb0] hover:bg-[#3f2e1e] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Map
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold leading-tight text-[#fceec9] truncate">
              New Oakhaven
            </h1>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#d9bc82] truncate">
              Terraced Kingdom · Lv. {totalLevels} Realm
            </p>
          </div>
        </div>

        {/* Clean compact resource readouts (zero pills) */}
        <div className="hidden lg:flex items-center gap-5 text-xs tabular-nums">
          <div className="flex items-center gap-1.5 text-[#f4cf72]" title="Kingsguilders">
            <Coins className="h-3.5 w-3.5" />
            <span className="font-bold">{kingdom.kingsguilders}</span>
            <span className="text-[#c8b38a]">KG</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#d7bc8e]" title="Timber">
            <Trees className="h-3.5 w-3.5 text-[#8cc468]" />
            <span>{kingdom.materials.timber}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#d7bc8e]" title="Stone">
            <Mountain className="h-3.5 w-3.5 text-[#a9bbc8]" />
            <span>{kingdom.materials.stone}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#d7bc8e]" title="Herbs">
            <Sprout className="h-3.5 w-3.5 text-[#6cc48c]" />
            <span>{kingdom.materials.herb}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#d7bc8e]" title="Bloom Dew">
            <Droplets className="h-3.5 w-3.5 text-[#7ec9f0]" />
            <span>{kingdom.materials.bloomDew}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#f5d5c6]" title="Happiness">
            <Smile className="h-3.5 w-3.5 text-[#f0be67]" />
            <span>{kingdom.happiness}%</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenTutorial && (
            <button
              type="button"
              onClick={onOpenTutorial}
              className="rpg-plate flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#f5dfb0] hover:bg-[#3f2e1e] transition"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#f0c76e]" />
              <span>Guide</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenBloomwalker}
            className="rpg-plate-gold flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold shrink-0"
          >
            <Home className="h-3.5 w-3.5" />
            Walking House
          </button>
        </div>
      </header>

      {/* Main Split Stage: Terraced Watercolor Diorama + Docked Walnut Inspector */}
      <div className="relative flex flex-1 min-h-0">
        {/* Left: Full interactive painted hillside */}
        <div className="relative flex-1 min-w-0 overflow-hidden bg-[#273828]">
          <img
            src={ASSETS.oakhavenKingdomBuild}
            alt="New Oakhaven terraced hillside kingdom"
            className="h-full w-full object-cover select-none"
          />

          {/* Soft golden sunlight wash & drifting clouds */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 52% 18%, rgba(255,244,196,0.22), transparent 52%), linear-gradient(180deg, rgba(20,16,10,0.08) 0%, transparent 45%, rgba(16,12,7,0.28) 100%)',
            }}
          />

          {/* Gentle breeze clouds */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden">
            <div
              className="animate-cloud-drift absolute top-4 left-0 h-10 w-44 rounded-full bg-white/30"
              style={{ animationDuration: '52s' }}
            />
            <div
              className="animate-cloud-drift absolute top-11 left-1/3 h-8 w-36 rounded-full bg-white/25"
              style={{ animationDuration: '64s', animationDelay: '-18s' }}
            />
          </div>

          {/* 6 Interactive Building Plots */}
          {KINGDOM_PLOTS.map((plot) => {
            const st = kingdom.plots[plot.id];
            const isSelected = selectedPlotId === plot.id;
            const resident = unlockedResidents.find((r) => r.id === st.assignedId);
            const info = canUpgradePlot(plot.id, kingdom);

            return (
              <button
                key={plot.id}
                type="button"
                onClick={() => {
                  setSelectedPlotId(plot.id);
                  setTab('build');
                }}
                style={{ left: `${plot.x}%`, top: `${plot.y}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform duration-200 focus:outline-none ${
                  isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                }`}
              >
                {/* Chimney smoke for built cottages */}
                {st.level >= 1 && (
                  <div className="pointer-events-none absolute -top-2 right-2">
                    <span
                      className="animate-chimney-puff block h-2.5 w-2.5 rounded-full bg-[#fdf6e7]/80"
                      style={{ '--dur': '3.8s' } as React.CSSProperties}
                    />
                    <span
                      className="animate-chimney-puff block h-2 w-2 rounded-full bg-[#fdf6e7]/70"
                      style={{ '--dur': '3.8s', '--delay': '1.9s' } as React.CSSProperties}
                    />
                  </div>
                )}

                {/* Selection ring on grass right under building */}
                {isSelected && (
                  <span className="pointer-events-none absolute top-[50px] h-5 w-20 rounded-full border-2 border-[#fae193] shadow-[0_0_16px_rgba(248,214,108,0.85)]" />
                )}

                <BuildingSvg id={plot.id} level={st.level} />

                {/* Compact wooden plaque label */}
                <div
                  className={`mt-0.5 flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-[#e6b655] text-[#261808] shadow-md border border-[#fff2c2]'
                      : 'bg-[#2a1f14]/92 text-[#f6ead0] border border-[#c89c4e]/55'
                  }`}
                >
                  <span>{plot.name}</span>
                  <span className="opacity-80 font-mono text-[10px]">
                    {st.level === 0 ? 'Plot' : `Lv.${st.level}`}
                  </span>
                  {info.canUpgrade && st.level > 0 && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#68e08a]" />
                  )}
                </div>

                {/* Tiny resident badge if staffed */}
                {resident && (
                  <span
                    className="mt-0.5 text-[10px] font-medium text-[#fff6dc] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                  >
                    {resident.name}
                  </span>
                )}
              </button>
            );
          })}

          {/* Subtle bottom-left yield summary & quick Collect button */}
          <div className="rpg-plate absolute bottom-4 left-4 z-20 flex items-center gap-4 rounded-xl px-4 py-2.5">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-[#d6ba82]">
                Treasury Rate
              </div>
              <div className="font-display text-base font-bold text-[#fae8b8] tabular-nums">
                +{yieldPerMin} KG / min
              </div>
            </div>
            <div className="h-7 w-px bg-[#d6a84e]/35" />
            <button
              type="button"
              onClick={handleCollect}
              className="rpg-plate-gold rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums"
            >
              Collect{pending.kg > 0 ? ` (+${pending.kg} KG)` : ''}
            </button>
          </div>

          {toast && (
            <div className="rpg-plate animate-dialogue-pop absolute top-4 left-1/2 z-30 -translate-x-1/2 rounded-lg px-4 py-2 text-xs font-semibold text-[#fae7b5] shadow-xl">
              {toast}
            </div>
          )}
        </div>

        {/* Right: Docked Walnut Inspector */}
        <aside className="rpg-plate z-20 flex w-[340px] shrink-0 flex-col border-l border-[#d6a84e]/45 bg-[#241b13]">
          {/* Tab Strip */}
          <div className="grid grid-cols-3 border-b border-[#d6a84e]/35 text-xs font-semibold">
            {[
              { id: 'build', label: 'Build', icon: Hammer },
              { id: 'life', label: 'Life Jobs', icon: Sparkles },
              { id: 'decrees', label: 'Decrees', icon: ScrollText },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as 'build' | 'life' | 'decrees')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 transition ${
                    active
                      ? 'bg-[#3c2d1d] text-[#f8e4af] border-b-2 border-[#e3b251]'
                      : 'text-[#bfaa83] hover:text-[#f2e2be] hover:bg-[#2d2217]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {tab === 'build' && (
              <>
                <div className="border-b border-[#d6a84e]/25 pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#d6b779]">
                        {selectedPlot.subtitle}
                      </p>
                      <h2 className="font-display text-xl font-bold text-[#fcf0d0]">
                        {selectedPlot.name}
                      </h2>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#f2cb6f] pt-1">
                      Lv. {plotState.level} / 3
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#d7c7a7]">
                    {selectedPlot.perkNote}
                  </p>
                </div>

                {/* Upgrade Cost & Action */}
                <div className="rounded-lg border border-[#d6a84e]/35 bg-[#1b140d] p-3 space-y-2.5">
                  <div className="text-[10px] uppercase tracking-[0.14em] text-[#cdb482]">
                    {upgradeInfo.isMax
                      ? 'Completed Landmark'
                      : plotState.level === 0
                      ? 'Construct Foundation'
                      : `Upgrade to Lv. ${upgradeInfo.nextLevel}`}
                  </div>

                  {upgradeInfo.cost ? (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 text-xs tabular-nums">
                        <span
                          className={
                            kingdom.kingsguilders >= upgradeInfo.cost.kg
                              ? 'text-[#f2d075]'
                              : 'text-[#e07d6d]'
                          }
                        >
                          {upgradeInfo.cost.kg} KG
                        </span>
                        <span
                          className={
                            kingdom.materials.timber >= upgradeInfo.cost.timber
                              ? 'text-[#a5d17d]'
                              : 'text-[#e07d6d]'
                          }
                        >
                          {upgradeInfo.cost.timber} Timber
                        </span>
                        <span
                          className={
                            kingdom.materials.stone >= upgradeInfo.cost.stone
                              ? 'text-[#bccad4]'
                              : 'text-[#e07d6d]'
                          }
                        >
                          {upgradeInfo.cost.stone} Stone
                        </span>
                        {upgradeInfo.cost.herb && (
                          <span
                            className={
                              kingdom.materials.herb >= upgradeInfo.cost.herb
                                ? 'text-[#7cd198]'
                                : 'text-[#e07d6d]'
                            }
                          >
                            {upgradeInfo.cost.herb} Herbs
                          </span>
                        )}
                        {upgradeInfo.cost.cloth && (
                          <span
                            className={
                              kingdom.materials.cloth >= upgradeInfo.cost.cloth
                                ? 'text-[#e6a4bd]'
                                : 'text-[#e07d6d]'
                            }
                          >
                            {upgradeInfo.cost.cloth} Cloth
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!upgradeInfo.canUpgrade}
                        onClick={handleUpgrade}
                        className={`w-full rounded-lg py-2 text-xs font-bold transition ${
                          upgradeInfo.canUpgrade
                            ? 'rpg-plate-gold'
                            : 'bg-[#362b20] text-[#8f8068] border border-[#594732] cursor-not-allowed'
                        }`}
                      >
                        {plotState.level === 0 ? 'Raise Building' : 'Expand Building'}
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#8ed89b]">
                      <Check className="h-4 w-4" />
                      Fully built and thriving!
                    </div>
                  )}
                </div>

                {/* Citizen Steward Assignment */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d6b779]">
                      <Users className="h-3.5 w-3.5" />
                      Assign Steward (+30% Yield)
                    </span>
                    {assignedResident && (
                      <button
                        type="button"
                        onClick={() => onAssignResident(selectedPlot.id, null)}
                        className="text-[11px] text-[#c7ab7c] hover:text-[#f8e1a6]"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {assignedResident && (
                    <div className="rounded-lg border border-[#d6a84e]/35 bg-[#2e2318] px-3 py-2 text-xs italic text-[#efe0bc]">
                      “{assignedResident.quote}”
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {unlockedResidents.map((res) => {
                      const assignedHere = plotState.assignedId === res.id;
                      const isMatch = res.specialtyJob === selectedPlot.preferredJob;
                      return (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => onAssignResident(selectedPlot.id, res.id)}
                          className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                            assignedHere
                              ? 'border-[#e6b655] bg-[#3f301e] text-[#fff1cb]'
                              : 'border-[#5a452d] bg-[#1d160f] text-[#dfd0b1] hover:border-[#b68d46]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: res.color }}
                            />
                            <div className="min-w-0">
                              <div className="font-semibold truncate">{res.name}</div>
                              <div className="text-[10px] text-[#baa681] truncate">
                                {res.title}
                              </div>
                            </div>
                          </div>
                          {isMatch && (
                            <span className="text-[10px] font-semibold text-[#f1cb6a] shrink-0">
                              Best Fit
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {tab === 'life' && (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-[#d7c6a5]">
                  Practice each craft to earn supplies, Kingsguilders, Life ranks, and permanent battle blessings for your party.
                </p>
                {LIFE_JOBS.map((job) => {
                  const xp = kingdom.lifeXp[job.id] ?? 0;
                  const info = getLifeRank(xp);
                  const pulsing = activeJobPulse === job.id;
                  return (
                    <div
                      key={job.id}
                      className={`rounded-lg border border-[#5e472d] bg-[#1b140d] p-3 space-y-2 transition-transform ${
                        pulsing ? 'scale-[0.98] border-[#e6b655]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: job.color }}
                            />
                            <span className="font-display text-sm font-bold text-[#faeec9]">
                              {job.name}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#bfaa83]">
                            {info.rank} · {job.perkLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleLifeClick(job.id, job.actionLabel)}
                          className="rpg-plate-gold rounded-md px-2.5 py-1 text-[11px] font-bold shrink-0"
                        >
                          {job.actionLabel}
                        </button>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#31261b]">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${Math.round(info.progress * 100)}%`,
                            backgroundColor: job.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'decrees' && (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-[#d7c6a5]">
                  Sign realm charters to brighten New Oakhaven’s roads, invite festivals, and boost terrace output.
                </p>
                {KINGDOM_DECREES.map((d) => {
                  const enacted = kingdom.decrees.includes(d.id);
                  const canAfford =
                    kingdom.kingsguilders >= d.costKg &&
                    kingdom.materials.timber >= d.costTimber &&
                    kingdom.materials.stone >= d.costStone &&
                    kingdom.materials.bloomDew >= d.costDew;

                  return (
                    <div
                      key={d.id}
                      className="rounded-lg border border-[#5e472d] bg-[#1b140d] p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#faeec9]">
                          {d.title}
                        </h3>
                        {enacted && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-[#8ed89b]">
                            <Check className="h-3 w-3" /> Enacted
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#cdbca0]">
                        {d.description}
                      </p>
                      <div className="text-[11px] font-semibold text-[#efd07b]">
                        {d.combatNote}
                      </div>
                      {!enacted && (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[10px] text-[#bfa980] tabular-nums">
                            {d.costKg} KG · {d.costTimber}T · {d.costStone}S · {d.costDew}D
                          </span>
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              onEnactDecree(d.id);
                              showToast(`Charter signed: ${d.title}!`);
                            }}
                            className={`rounded-md px-3 py-1 text-[11px] font-bold ${
                              canAfford
                                ? 'rpg-plate-gold'
                                : 'bg-[#362b20] text-[#8f8068] border border-[#594732] cursor-not-allowed'
                            }`}
                          >
                            Enact
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
