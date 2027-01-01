import React, { useState } from 'react';
import {
  ArrowLeft,
  Footprints,
  Droplets,
  Sprout,
  Sparkles,
  FlaskConical,
  Flame,
  Shirt,
  Castle,
  Home,
  HelpCircle,
} from 'lucide-react';
import { ASSETS } from '../game/data';
import { BLIGHT_PATCHES, GARDEN_CROPS, canPurifyPatch } from '../game/kingdom';
import { SaveData } from '../game/types';

interface BloomwalkerModalProps {
  save: SaveData;
  onClose: () => void;
  onOpenTutorial?: () => void;
  onOpenKingdom: () => void;
  onOpenAlchemy: () => void;
  onWalkHouse: () => void;
  onPurifyPatch: (patchId: string) => void;
  onGardenAction: () => void;
  onSimmerMeal: () => void;
  onWeaveCloth: () => void;
}

function HiggledySvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 40 42" className="h-9 w-9 animate-float-soft drop-shadow-[0_3px_5px_rgba(20,16,8,0.45)]">
      {/* Tiny leaf sprout */}
      <path d="M20 8 C16 2, 10 3, 13 9" fill="#5da657" stroke="#2d4c26" strokeWidth="1.2" />
      <path d="M20 8 C24 2, 30 3, 27 9" fill="#77c46a" stroke="#2d4c26" strokeWidth="1.2" />
      {/* Round spirit body */}
      <path
        d="M8 26 C8 14, 14 9, 20 9 C26 9, 32 14, 32 26 C32 34, 27 37, 20 37 C13 37, 8 34, 8 26 Z"
        fill={color}
        stroke="#2f2419"
        strokeWidth="1.8"
      />
      {/* Rosy face */}
      <ellipse cx="20" cy="23" rx="8.5" ry="6.5" fill="#fff7e6" />
      <circle cx="16.5" cy="22.5" r="1.5" fill="#2b221a" />
      <circle cx="23.5" cy="22.5" r="1.5" fill="#2b221a" />
      <circle cx="14.5" cy="25" r="1.4" fill="#ee8d7a" opacity="0.7" />
      <circle cx="25.5" cy="25" r="1.4" fill="#ee8d7a" opacity="0.7" />
    </svg>
  );
}

function WildflowerCluster() {
  return (
    <svg viewBox="0 0 64 38" className="h-10 w-16 animate-bloom-pop pointer-events-none">
      <line x1="16" y1="36" x2="14" y2="18" stroke="#47874b" strokeWidth="2.2" />
      <line x1="32" y1="36" x2="32" y2="12" stroke="#3b7843" strokeWidth="2.4" />
      <line x1="48" y1="36" x2="50" y2="19" stroke="#4e8f4b" strokeWidth="2.2" />
      <circle cx="14" cy="17" r="5" fill="#f7f1dd" stroke="#c89e47" strokeWidth="1.2" />
      <circle cx="14" cy="17" r="2.2" fill="#e6a73e" />
      <circle cx="32" cy="11" r="6" fill="#df6f58" stroke="#6b2c20" strokeWidth="1.2" />
      <circle cx="32" cy="11" r="2.4" fill="#f8db7d" />
      <circle cx="50" cy="18" r="5" fill="#9b7fd1" stroke="#4c386e" strokeWidth="1.2" />
      <circle cx="50" cy="18" r="2" fill="#fff1bd" />
    </svg>
  );
}

export const BloomwalkerModal: React.FC<BloomwalkerModalProps> = ({
  save,
  onClose,
  onOpenTutorial,
  onOpenKingdom,
  onOpenAlchemy,
  onWalkHouse,
  onPurifyPatch,
  onGardenAction,
  onSimmerMeal,
  onWeaveCloth,
}) => {
  const [view, setView] = useState<'exterior' | 'interior'>('exterior');
  const [isStepping, setIsStepping] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const bw = save.bloomwalker;
  const kingdom = save.kingdom;
  const purifiedCount = bw.purifiedPatches.length;
  const totalPatches = BLIGHT_PATCHES.length;
  const blightAlpha = Math.max(0, 0.55 - (purifiedCount / totalPatches) * 0.55);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((cur) => (cur === msg ? null : cur)), 2500);
  };

  const handleStep = () => {
    setIsStepping(true);
    onWalkHouse();
    flash('Hearthstrider takes a gentle stride · +1 Bloom Dew & wildflower seeds!');
    window.setTimeout(() => setIsStepping(false), 920);
  };

  const handlePurify = (patchId: string) => {
    const def = BLIGHT_PATCHES.find((p) => p.id === patchId);
    if (!def) return;
    if (!canPurifyPatch(patchId, bw, kingdom)) {
      flash(`Need ${def.dewCost} Bloom Dew to awaken ${def.name}. Walk forward or brew dew!`);
      return;
    }
    onPurifyPatch(patchId);
    flash(`${def.name} blooms! ${def.higgledyName} joins your sanctuary.`);
  };

  const gardenLabel =
    bw.gardenStage === 0
      ? 'Plant Seeds'
      : bw.gardenStage === 1
      ? 'Water Sprouts'
      : bw.gardenStage === 2
      ? 'Sun-Ripen'
      : 'Harvest Blooms';

  const currentCrop = bw.gardenCrop ?? GARDEN_CROPS[0];

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#1b150e] text-[#f9f1de] overflow-hidden">
      {/* Header Bar */}
      <header className="rpg-plate z-20 flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 border-b border-[#d6a84e]/45">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="rpg-plate flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#f5dfb0] hover:bg-[#3f2e1e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Map
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold leading-tight text-[#fceec9] truncate">
              {bw.houseName} Sanctuary
            </h1>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#d9bc82] truncate">
              Bloomwalker Grove · {purifiedCount} / {totalPatches} Cleared
            </p>
          </div>
        </div>

        {/* Exterior / Interior Switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('exterior')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              view === 'exterior'
                ? 'rpg-plate-gold'
                : 'rpg-plate text-[#d9c7a4] hover:text-[#fff1cc]'
            }`}
          >
            <Sprout className="h-3.5 w-3.5" />
            Grove Outside
          </button>
          <button
            type="button"
            onClick={() => setView('interior')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              view === 'interior'
                ? 'rpg-plate-gold'
                : 'rpg-plate text-[#d9c7a4] hover:text-[#fff1cc]'
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            Inside House
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs tabular-nums">
          <span className="flex items-center gap-1.5 text-[#87d0f5] font-semibold">
            <Droplets className="h-3.5 w-3.5" />
            {kingdom.materials.bloomDew} Dew
          </span>
          {onOpenTutorial && (
            <button
              type="button"
              onClick={onOpenTutorial}
              className="rpg-plate flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#f5dfb0] hover:bg-[#3f2e1e]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#f0c76e]" />
              <span>Guide</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenKingdom}
            className="rpg-plate hidden sm:flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#f5dfb0] hover:bg-[#3f2e1e]"
          >
            <Castle className="h-3.5 w-3.5" />
            Kingdom
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#1e1a15]">
        {view === 'exterior' ? (
          <div className={`relative h-full w-full ${isStepping ? 'animate-house-step' : ''}`}>
            <img
              src={ASSETS.bloomwalkerHouse}
              alt="Hearthstrider Walking House parting the ash blight into blooming meadows"
              className="h-full w-full object-cover scale-[1.05] select-none"
            />

            {/* Dynamic gray ash blight haze across left half (dissolves as purified!) */}
            {blightAlpha > 0.02 && (
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-700"
                style={{
                  background: `linear-gradient(90deg, rgba(44,48,46,${blightAlpha}) 0%, rgba(54,56,52,${blightAlpha * 0.65}) 32%, transparent 56%)`,
                }}
              />
            )}

            {/* Golden blooming warmth rising on the right side */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 76% 32%, rgba(255,238,176,0.22), transparent 46%)',
              }}
            />

            {/* Interactive Blight Patches & Awakened Higgledies */}
            {BLIGHT_PATCHES.map((patch) => {
              const purified = bw.purifiedPatches.includes(patch.id);
              const affordable = kingdom.materials.bloomDew >= patch.dewCost;

              return (
                <div
                  key={patch.id}
                  style={{ left: `${patch.x}%`, top: `${patch.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                >
                  {purified ? (
                    <div className="flex flex-col items-center gap-0.5 pointer-events-none">
                      <HiggledySvg color={patch.higgledyColor} />
                      <WildflowerCluster />
                      <span className="rounded bg-[#223320]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#c9f0b8] border border-[#8ed179]/50">
                        {patch.higgledyName}
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePurify(patch.id)}
                      className={`group flex flex-col items-center gap-1 rounded-xl border px-3 py-2 text-center transition hover:scale-105 ${
                        affordable
                          ? 'border-[#b9e6ff] bg-[#242c30]/90 shadow-[0_0_20px_rgba(128,210,255,0.45)]'
                          : 'border-[#7c786e]/65 bg-[#242422]/85 opacity-90'
                      }`}
                    >
                      <span className="flex items-center gap-1 text-[11px] font-bold text-[#eef6ff]">
                        <Sparkles className="h-3 w-3 text-[#8ad5ff]" />
                        {patch.name}
                      </span>
                      <span className="text-[10px] font-semibold text-[#9edbff] tabular-nums">
                        Purify · {patch.dewCost} Dew
                      </span>
                    </button>
                  )}
                </div>
              );
            })}

            {/* Bottom Controls Bar */}
            <div className="rpg-plate absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 rounded-xl px-5 py-3">
              <div className="text-xs">
                <div className="text-[10px] uppercase tracking-[0.15em] text-[#d6b779]">
                  Steps Across Luminoa
                </div>
                <div className="font-display text-base font-bold text-[#fcf0d0] tabular-nums">
                  {bw.stepsTaken} Strides
                </div>
              </div>
              <div className="h-8 w-px bg-[#d6a84e]/35" />
              <button
                type="button"
                onClick={handleStep}
                disabled={isStepping}
                className="rpg-plate-gold flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold"
              >
                <Footprints className="h-4 w-4" />
                {isStepping ? 'Stepping...' : 'Walk Forward (+1 Dew)'}
              </button>
              <button
                type="button"
                onClick={() => setView('interior')}
                className="rpg-plate flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-[#f5dfb0] hover:bg-[#3f2e1e]"
              >
                <Home className="h-3.5 w-3.5" />
                Step Inside
              </button>
            </div>
          </div>
        ) : (
          /* Pocket-Dimension Interior */
          <div className="relative h-full w-full">
            <img
              src={ASSETS.bloomwalkerInterior}
              alt="Inside Hearthstrider's spacious sunlit pocket-dimension workshop"
              className="h-full w-full object-cover select-none"
            />

            {/* Floating sunlit pollen */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className="animate-pollen absolute h-1.5 w-1.5 rounded-full bg-[#fff3c2]"
                  style={
                    {
                      left: `${12 + ((i * 17) % 76)}%`,
                      top: `${28 + ((i * 13) % 52)}%`,
                      '--dur': `${8 + (i % 5)}s`,
                      '--delay': `${-(i * 0.7)}s`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>

            {/* 1. Alchemy Workbench (Left) */}
            <button
              type="button"
              onClick={onOpenAlchemy}
              style={{ left: '20%', top: '63%' }}
              className="rpg-plate group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 rounded-xl px-3.5 py-2.5 transition hover:scale-105"
            >
              <FlaskConical className="h-4 w-4 text-[#a98ef2]" />
              <span className="font-display text-xs font-bold text-[#fcf0d0]">Alchemy Desk</span>
              <span className="text-[10px] text-[#d6be8e]">Brew Tonics & Potions</span>
            </button>

            {/* 2. Weaving Loom (Mid-left) */}
            <button
              type="button"
              onClick={() => {
                if (kingdom.materials.herb < 2) {
                  flash('Need 2 Herbs to weave Hearth Cloth.');
                  return;
                }
                onWeaveCloth();
                flash('Wove fine Hearth Cloth! +1 Cloth, +30 KG');
              }}
              style={{ left: '41%', top: '64%' }}
              className="rpg-plate group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 rounded-xl px-3.5 py-2.5 transition hover:scale-105"
            >
              <Shirt className="h-4 w-4 text-[#e8a4bc]" />
              <span className="font-display text-xs font-bold text-[#fcf0d0]">Weaving Loom</span>
              <span className="text-[10px] text-[#d6be8e]">2 Herbs → +1 Cloth, +30 KG</span>
            </button>

            {/* 3. Stove Hearth (Mid-right) */}
            <button
              type="button"
              onClick={() => {
                if (kingdom.materials.herb < 1) {
                  flash('Need 1 Herb to simmer hearth stew.');
                  return;
                }
                onSimmerMeal();
                flash('Warm meadow stew fills the room! +4 Happiness, +25 KG');
              }}
              style={{ left: '59%', top: '64%' }}
              className="rpg-plate group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 rounded-xl px-3.5 py-2.5 transition hover:scale-105"
            >
              <Flame className="h-4 w-4 text-[#f0a256]" />
              <span className="font-display text-xs font-bold text-[#fcf0d0]">Stove Hearth</span>
              <span className="text-[10px] text-[#d6be8e]">1 Herb → +4 Happiness</span>
            </button>

            {/* 4. Skylight Garden Bed (Right) */}
            <button
              type="button"
              onClick={() => {
                const wasReady = bw.gardenStage >= 3;
                onGardenAction();
                if (wasReady) {
                  flash(`Harvested ${currentCrop}! +3 Herbs, +2 Bloom Dew`);
                } else {
                  flash(`Tended ${currentCrop} · Growth stage ${Math.min(3, bw.gardenStage + 1)}/3`);
                }
              }}
              style={{ left: '79%', top: '76%' }}
              className="rpg-plate-gold group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 rounded-xl px-4 py-2.5 transition hover:scale-105"
            >
              <Sprout className="h-4 w-4" />
              <span className="font-display text-xs font-bold">{gardenLabel}</span>
              <span className="text-[10px] font-semibold opacity-85">
                {currentCrop} · {bw.gardenStage}/3
              </span>
            </button>

            {/* Bottom Interior Summary */}
            <div className="rpg-plate absolute bottom-5 left-5 z-20 rounded-xl px-4 py-2.5 text-xs">
              <div className="text-[10px] uppercase tracking-[0.15em] text-[#d6b779]">
                Pocket-Dimension Workshop
              </div>
              <div className="mt-0.5 flex items-center gap-4 text-[#f6ead0] tabular-nums">
                <span>Cloth: {kingdom.materials.cloth}</span>
                <span>Herbs: {kingdom.materials.herb}</span>
                <span>Dew: {kingdom.materials.bloomDew}</span>
                <span>Stews: {bw.mealsSimmered}</span>
              </div>
            </div>
          </div>
        )}

        {notice && (
          <div className="rpg-plate animate-dialogue-pop absolute top-4 left-1/2 z-30 -translate-x-1/2 rounded-lg px-4 py-2 text-xs font-semibold text-[#fae7b5] shadow-xl">
            {notice}
          </div>
        )}
      </div>
    </div>
  );
};
