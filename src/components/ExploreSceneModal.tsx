import { useEffect, useState } from 'react';
import { Check, Compass, Heart, Search, Sparkles, Wand2, X } from 'lucide-react';
import { ASSETS, getItemById } from '../game/data';
import { EXPLORE_ZONES, ExploreHotspot } from '../game/exploration';
import { RuneMatchResult } from '../game/runeLogic';
import { sound } from '../game/audio';
import { SaveData } from '../game/types';
import { CornerFiligree } from './Icons';
import { RuneCastModal } from './RuneCastModal';

interface ExploreSceneModalProps {
  save: SaveData;
  initialZoneId?: string;
  onClaimSpot: (spot: ExploreHotspot, brilliantBonus: boolean) => void;
  onClose: () => void;
}

export function ExploreSceneModal({
  save,
  initialZoneId,
  onClaimSpot,
  onClose,
}: ExploreSceneModalProps) {
  const [zoneId, setZoneId] = useState(initialZoneId ?? EXPLORE_ZONES[0].id);
  const [playerPos, setPlayerPos] = useState({ x: 30, y: 66 });
  const [companionPos, setCompanionPos] = useState({ x: 22, y: 70 });
  const [facing, setFacing] = useState(1);
  const [activeSpot, setActiveSpot] = useState<ExploreHotspot | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const zone = EXPLORE_ZONES.find((z) => z.id === zoneId) ?? EXPLORE_ZONES[0];
  const solvedCount = zone.spots.filter((s) => save.exploredSpots.includes(s.id)).length;

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  // Gentle trailing companion movement & keyboard WASD walking
  useEffect(() => {
    const keys = new Set<string>();
    const onDown = (e: KeyboardEvent) => {
      if (activeSpot) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      keys.add(e.key.toLowerCase());
    };
    const onUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);

    const id = window.setInterval(() => {
      let dx = 0;
      let dy = 0;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1.4;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1.4;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1.4;
      if (keys.has('d') || keys.has('arrowright')) dx += 1.4;
      if (dx !== 0 || dy !== 0) {
        if (dx > 0) setFacing(1);
        if (dx < 0) setFacing(-1);
        setPlayerPos((prev) => ({
          x: Math.max(10, Math.min(90, prev.x + dx)),
          y: Math.max(36, Math.min(82, prev.y + dy)),
        }));
      }
      setCompanionPos((c) => ({
        x: c.x + (playerPos.x - 7 * facing - c.x) * 0.14,
        y: c.y + (playerPos.y + 2 - c.y) * 0.14,
      }));
    }, 55);

    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.clearInterval(id);
    };
  }, [activeSpot, facing, onClose, playerPos.x, playerPos.y]);

  const handleWalkTo = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 100;
    const ny = ((e.clientY - rect.top) / rect.height) * 100;
    if (nx > playerPos.x) setFacing(1);
    else if (nx < playerPos.x) setFacing(-1);
    setPlayerPos({
      x: Math.max(10, Math.min(90, nx)),
      y: Math.max(36, Math.min(82, ny)),
    });
  };

  const handleHotspotClick = (e: React.MouseEvent, spot: ExploreHotspot) => {
    e.stopPropagation();
    sound.unlock();
    if (spot.x > playerPos.x) setFacing(1);
    else setFacing(-1);
    setPlayerPos({
      x: Math.max(12, Math.min(88, spot.x - (spot.x > 50 ? 6 : -6))),
      y: Math.max(38, Math.min(80, spot.y + 4)),
    });

    if (save.exploredSpots.includes(spot.id)) {
      sound.playClick();
      flash(`${spot.label}: ${spot.solvedText}`);
      return;
    }

    if (spot.kind === 'forage') {
      sound.playGlorm(true);
      onClaimSpot(spot, false);
      const rewardStr = spot.rewards
        .map((r) => `${r.qty}× ${getItemById(r.id)?.name ?? r.id}`)
        .join(', ');
      flash(`${spot.solvedText} (+${spot.guilders} G, ${rewardStr})`);
      return;
    }

    sound.playPageTurn();
    setActiveSpot(spot);
  };

  const handleCastSuccess = (_runeId: string, result: RuneMatchResult) => {
    if (!activeSpot) return;
    const spot = activeSpot;
    const brilliant = result.grade === 'BRILLIANT';
    setActiveSpot(null);
    onClaimSpot(spot, brilliant);
    const rewardStr = spot.rewards
      .map((r) => `${r.qty}× ${getItemById(r.id)?.name ?? r.id}`)
      .join(', ');
    flash(
      `${brilliant ? 'BRILLIANT CAST! ' : ''}${spot.solvedText} (+${
        brilliant ? spot.guilders + 25 : spot.guilders
      } G, ${rewardStr})`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#140e09]/84 flex items-center justify-center p-3 md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Explore Valley & Cast Spells"
    >
      <div className="relative w-full max-w-6xl h-full max-h-[820px] rounded-2xl bg-[#3d2817] p-2.5 md:p-3.5 border-2 border-[#a87c36]/75 shadow-[0_28px_80px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2.5 text-[#f8e7bf] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-5 h-5 text-[#f3ca6b] shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-lg md:text-xl font-bold leading-none truncate">
                Explore &amp; Cast · {zone.title}
              </div>
              <div className="text-[11px] text-[#d6ba86] mt-0.5 truncate">
                Click or tap anywhere to walk · Click glowing spots to forage or draw spell runes!
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-[#261a10] border border-[#c8963e]/45 text-xs font-semibold text-[#ffe49e] tabular-nums">
              {solvedCount}/{zone.spots.length} Found
            </span>
            <button
              onClick={onClose}
              aria-label="Close exploration"
              className="w-9 h-9 rounded-lg bg-[#28190d] hover:bg-[#52351d] border border-[#c8963e]/50 flex items-center justify-center text-[#f7e3b7]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Zone Switcher Tabs */}
        <div className="flex items-center gap-1.5 px-2 pb-2 overflow-x-auto shrink-0">
          {EXPLORE_ZONES.map((z) => {
            const done = z.spots.filter((s) => save.exploredSpots.includes(s.id)).length;
            const active = z.id === zone.id;
            return (
              <button
                key={z.id}
                onClick={() => {
                  sound.playPageTurn();
                  setZoneId(z.id);
                  setPlayerPos({ x: 30, y: 66 });
                  setCompanionPos({ x: 22, y: 70 });
                }}
                className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold whitespace-nowrap border-t border-x transition-colors ${
                  active
                    ? 'bg-[#f7efd9] text-[#2b221a] border-[#c8963e]'
                    : 'bg-[#2a1b10] text-[#d2b581] border-[#6b4d2a]/60 hover:bg-[#3f2918]'
                }`}
              >
                {z.title} ({done}/{z.spots.length})
              </button>
            );
          })}
        </div>

        {/* Walkable Painted Exploration Stage */}
        <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-[#c8963e]/75 bg-[#201811]">
          <div
            onClick={handleWalkTo}
            className="relative w-full h-full cursor-pointer select-none overflow-hidden"
          >
            <img
              src={zone.image}
              alt={zone.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16100a]/55 via-transparent to-[#16100a]/25 pointer-events-none" />

            {/* Interactive hotspots */}
            {zone.spots.map((spot) => {
              const solved = save.exploredSpots.includes(spot.id);
              const Icon =
                spot.kind === 'spell'
                  ? Wand2
                  : spot.kind === 'heart'
                  ? Heart
                  : Search;
              const badgeBg = solved
                ? '#2e5538'
                : spot.kind === 'spell'
                ? '#6e4e96'
                : spot.kind === 'heart'
                ? '#b84b58'
                : '#c98824';
              return (
                <button
                  key={spot.id}
                  onClick={(e) => handleHotspotClick(e, spot)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center group focus:outline-none"
                >
                  <div className="relative w-11 h-11 flex items-center justify-center">
                    {!solved && (
                      <span className="absolute inset-0 rounded-full border-2 border-[#fff2b5] animate-pin-halo pointer-events-none" />
                    )}
                    <div
                      className="w-10 h-10 rounded-full border-2 border-[#fff6d4] shadow-xl flex items-center justify-center text-[#fffdf5] group-hover:scale-115 transition-transform"
                      style={{ backgroundColor: badgeBg }}
                    >
                      {solved ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                  </div>
                  <span
                    className={`mt-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap shadow-md border ${
                      solved
                        ? 'bg-[#1f3b26]/92 text-[#d8ffe0] border-[#8ed49d]/60'
                        : 'bg-[#21170e]/92 text-[#ffefd0] border-[#e6be63]/75'
                    }`}
                  >
                    {spot.label}
                  </span>
                </button>
              );
            })}

            {/* Bramble companion following Linden */}
            <img
              src={ASSETS.cutBramble}
              alt="Bramble following you"
              referrerPolicy="no-referrer"
              style={{
                left: `${companionPos.x}%`,
                top: `${companionPos.y}%`,
                transform: `translate(-50%, -82%) scaleX(${facing})`,
                transition: 'left 0.16s linear, top 0.16s linear',
                filter: 'drop-shadow(0 8px 10px rgba(18,12,6,0.55))',
              }}
              className="absolute w-16 md:w-20 h-auto pointer-events-none z-10 animate-breathe"
            />

            {/* Linden walkable character */}
            <img
              src={ASSETS.cutLinden}
              alt="Linden exploring"
              referrerPolicy="no-referrer"
              style={{
                left: `${playerPos.x}%`,
                top: `${playerPos.y}%`,
                transform: `translate(-50%, -82%) scaleX(${facing})`,
                transition: 'left 0.35s ease-out, top 0.35s ease-out',
                filter: 'drop-shadow(0 10px 14px rgba(18,12,6,0.6))',
              }}
              className="absolute w-20 md:w-24 h-auto pointer-events-none z-15 animate-breathe"
            />

            {/* Reward toast */}
            {toast && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-xl px-4 py-2 rounded-xl storybook-panel text-xs md:text-sm font-semibold text-[#2b221a] flex items-center gap-2 shadow-xl">
                <CornerFiligree className="hidden" />
                <Sparkles className="w-4 h-4 text-[#c98824] shrink-0" />
                <span>{toast}</span>
              </div>
            )}

            {/* Quiet bottom hint bar */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#1a120b]/78 border border-[#e0ae52]/45 text-[11px] font-medium text-[#f5e7c9] whitespace-nowrap pointer-events-none">
              Click / Tap Ground or WASD to Walk · Purple = Draw Spell · Gold = Forage · Rose = Heart Rune
            </div>
          </div>
        </div>
      </div>

      {/* DS-style Rune Drawing modal when triggering a spell/heart hotspot */}
      {activeSpot && activeSpot.requiredRune && (
        <RuneCastModal
          runeId={activeSpot.requiredRune}
          title={activeSpot.label}
          subtitle={activeSpot.prompt}
          onCastSuccess={handleCastSuccess}
          onClose={() => setActiveSpot(null)}
        />
      )}
    </div>
  );
}
