import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { ASSETS } from '../game/data';
import { sound } from '../game/audio';
import { ChapterDef, StoryLine } from '../game/types';

interface StoryOverlayProps {
  chapter: ChapterDef;
  lines: StoryLine[];
  mode: 'intro' | 'victory';
  onDone: () => void;
}

const AUTO_HOLD_MS = 3400;

function getPortraitSrc(line: StoryLine, chapterId: number): string {
  switch (line.portrait) {
    case 'bramble':
      return ASSETS.portraitBramble;
    case 'pebblefin':
      return ASSETS.portraitPebblefin;
    case 'galewisp':
      return ASSETS.portraitGalewisp;
    case 'vesper':
      return ASSETS.portraitVesper;
    case 'elder':
      return ASSETS.portraitElder;
    case 'pip':
      return ASSETS.portraitPip;
    case 'spirit':
      return chapterId === 1 ? ASSETS.portraitBramble : ASSETS.portraitPebblefin;
    default:
      return ASSETS.portraitLinden;
  }
}

function getCutoutSrc(line: StoryLine): string | null {
  switch (line.portrait) {
    case 'linden':
      return ASSETS.cutLinden;
    case 'bramble':
      return ASSETS.cutBramble;
    case 'pebblefin':
      return ASSETS.cutPebblefin;
    case 'galewisp':
      return ASSETS.cutGalewisp;
    case 'vesper':
      return ASSETS.cutVesper;
    default:
      return null;
  }
}

function getVoicePitch(line: StoryLine): number {
  switch (line.portrait) {
    case 'pip':
      return 565;
    case 'vesper':
      return 215;
    case 'elder':
      return 300;
    case 'bramble':
      return 495;
    case 'pebblefin':
      return 535;
    case 'galewisp':
      return 610;
    default:
      return 455;
  }
}

export function StoryOverlay({ chapter, lines, mode, onDone }: StoryOverlayProps) {
  const [idx, setIdx] = useState(0);
  const line = lines[idx] ?? lines[0];
  const isLast = idx >= lines.length - 1;
  const [revealedCount, setRevealedCount] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [autoProgress, setAutoProgress] = useState(0);
  const [showTitleCard, setShowTitleCard] = useState(mode === 'intro');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const lastVoiceRef = useRef(0);

  useEffect(() => {
    if (!showTitleCard) return;
    const t = window.setTimeout(() => setShowTitleCard(false), 1850);
    return () => window.clearTimeout(t);
  }, [showTitleCard]);

  const motes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${5 + ((i * 23) % 90)}%`,
        top: `${22 + ((i * 19) % 68)}%`,
        size: 3 + (i % 4),
        dur: `${7 + (i % 5) * 1.4}s`,
        delay: `${(i * 0.5) % 5}s`,
      })),
    []
  );

  useEffect(() => {
    setRevealedCount(0);
    setAutoProgress(0);
    const pitch = getVoicePitch(line);
    const id = window.setInterval(() => {
      setRevealedCount((n) => {
        if (n >= line.text.length) {
          window.clearInterval(id);
          return line.text.length;
        }
        const next = Math.min(line.text.length, n + 2);
        const now = performance.now();
        const ch = line.text[next - 1] ?? '';
        if (
          now - lastVoiceRef.current > 86 &&
          /[a-zA-Z]/.test(ch) &&
          !sound.isMuted() &&
          sound.isRunning()
        ) {
          lastVoiceRef.current = now;
          sound.playVoiceBlip(pitch);
        }
        return next;
      });
    }, 20);
    return () => window.clearInterval(id);
  }, [line, idx]);

  const fullyRevealed = revealedCount >= line.text.length;

  useEffect(() => {
    if (showTitleCard || !autoPlay || !fullyRevealed || isLast) {
      setAutoProgress(0);
      return;
    }
    const start = performance.now();
    const id = window.setInterval(() => {
      const pct = Math.min(1, (performance.now() - start) / AUTO_HOLD_MS);
      setAutoProgress(pct);
      if (pct >= 1) {
        window.clearInterval(id);
        setIdx((n) => Math.min(lines.length - 1, n + 1));
      }
    }, 60);
    return () => window.clearInterval(id);
  }, [autoPlay, fullyRevealed, isLast, idx, lines.length, showTitleCard]);

  const advance = () => {
    sound.unlock();
    if (!fullyRevealed) {
      setRevealedCount(line.text.length);
      return;
    }
    if (isLast) {
      sound.playPageTurn();
      onDone();
    } else {
      sound.playPageTurn();
      setIdx((n) => n + 1);
    }
  };

  const goPrev = () => {
    if (idx <= 0) return;
    sound.unlock();
    sound.playPageTurn();
    setIdx((n) => Math.max(0, n - 1));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showTitleCard && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setShowTitleCard(false);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advance();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        sound.unlock();
        setAutoPlay((p) => !p);
      } else if (e.key === 'Escape') {
        onDone();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const portraitSrc = getPortraitSrc(line, chapter.id);
  const cutoutSrc = getCutoutSrc(line);
  const isLanterns = chapter.ambientKind === 'lanterns';
  const isVesper = line.portrait === 'vesper';

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#1a140e]"
      onMouseMove={handleMouseMove}
    >
      {/* Multi-plane painted backdrop */}
      <div
        className="absolute inset-[-16px] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(-parallax.x * 10).toFixed(1)}px, ${(-parallax.y * 6).toFixed(1)}px, 0)`,
        }}
      >
        <img
          src={chapter.arenaImage}
          alt={chapter.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-ken-burns"
        />
      </div>

      {/* Sunbeams & breeze */}
      <div
        className="absolute -top-20 left-[12%] w-[32%] h-[140%] pointer-events-none animate-sunbeam"
        style={{
          background: isLanterns
            ? 'linear-gradient(180deg, rgba(255,214,132,0.22) 0%, rgba(255,190,92,0) 70%)'
            : 'linear-gradient(180deg, rgba(255,244,196,0.26) 0%, rgba(255,232,160,0) 70%)',
        }}
      />

      {/* Ambient motes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {motes.map((m, i) => (
          <span
            key={i}
            className={`absolute rounded-full ${isLanterns ? 'bg-[#ffcb6b] animate-lantern-rise' : 'bg-[#fff4c4] animate-pollen'}`}
            style={
              {
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                boxShadow: isLanterns
                  ? '0 0 12px rgba(255,196,88,0.9)'
                  : '0 0 10px rgba(255,240,166,0.85)',
                '--dur': m.dur,
                '--delay': m.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle cinema letterbox */}
      <div className="absolute top-0 inset-x-0 h-[4%] bg-[#0c0805]/92 pointer-events-none z-[12]" />
      <div className="absolute bottom-0 inset-x-0 h-[4%] bg-[#0c0805]/92 pointer-events-none z-[12]" />

      {/* Live cutout character stage for active speaker */}
      {!showTitleCard && cutoutSrc && (
        <div
          key={`actor-${idx}-${cutoutSrc}`}
          className={`pointer-events-none absolute bottom-[22%] z-[6] h-[44vh] max-h-[340px] animate-actor-speak ${
            isVesper ? 'right-[16%]' : 'left-[14%] md:left-[22%]'
          }`}
          style={{
            transform: `translate3d(${(parallax.x * 16).toFixed(1)}px, 0, 0)`,
          }}
        >
          <img
            src={cutoutSrc}
            alt={line.speaker}
            referrerPolicy="no-referrer"
            className="h-full w-auto object-contain animate-breathe"
            style={{
              filter: isVesper
                ? 'drop-shadow(0 0 24px rgba(132,96,214,0.8))'
                : 'drop-shadow(0 12px 26px rgba(255,222,140,0.45))',
            }}
          />
        </div>
      )}

      {/* Cinematic gradient scrim */}
      <div
        className="absolute inset-0 pointer-events-none z-[7]"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,12,8,0.46) 0%, transparent 26%, transparent 56%, rgba(12,9,6,0.84) 84%, rgba(10,7,4,0.96) 100%)',
        }}
      />

      <div className="relative z-10 h-full flex flex-col justify-between px-6 md:px-10 py-[5.5%]">
        {showTitleCard ? (
          <div
            onClick={() => setShowTitleCard(false)}
            className="flex-1 flex flex-col items-center justify-center text-center cursor-pointer animate-chapter-card"
            role="button"
            aria-label={`Begin Chapter ${chapter.id}: ${chapter.title}`}
          >
            <div className="flex items-center gap-4 mb-3">
              <span className="h-px w-12 md:w-20 bg-gradient-to-r from-transparent to-[#e9c164]/90" />
              <span className="text-[11px] md:text-xs font-semibold tracking-[0.28em] uppercase text-[#f6d98a] brass-text-shadow">
                Chapter {chapter.id} · {chapter.region}
              </span>
              <span className="h-px w-12 md:w-20 bg-gradient-to-l from-transparent to-[#e9c164]/90" />
            </div>
            <h2 className="font-display text-4xl md:text-6xl font-bold text-[#fffaf0] brass-text-shadow leading-tight">
              {chapter.title}
            </h2>
            <p className="mt-3 text-sm md:text-base italic text-[#f3e3bd]/90 max-w-md brass-text-shadow">
              {chapter.heartMeaning}
            </p>
            <div className="mt-5 flex items-center gap-3 text-[#f0c766]/80 text-xs">
              <span className="h-px w-8 bg-[#e9c164]/60" />
              <span aria-hidden="true">◆</span>
              <span className="h-px w-8 bg-[#e9c164]/60" />
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f5dfad] brass-text-shadow">
                  Chapter {chapter.id} · {chapter.region} · {mode === 'intro' ? 'Opening Scene' : 'Aftermath'}
                </div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#fffaf0] brass-text-shadow">
                  {chapter.title}
                </h2>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <button
                  onClick={() => {
                    sound.unlock();
                    setAutoPlay((p) => !p);
                  }}
                  className={`py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors brass-text-shadow ${
                    autoPlay ? 'text-[#ffd875]' : 'text-[#f2e5c9]/80 hover:text-[#ffe082]'
                  }`}
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>Cinema</span>
                </button>
                <button
                  onClick={onDone}
                  className="py-1.5 text-xs font-semibold text-[#f2e5c9]/75 hover:text-[#ffe082] brass-text-shadow"
                >
                  {mode === 'intro' ? 'To Battle' : 'Continue'}
                </button>
              </div>
            </div>

            {/* Sleek translucent film-subtitle bar */}
            <div
              key={idx}
              onClick={advance}
              className="max-w-4xl w-full mx-auto cursor-pointer animate-dialogue-pop"
            >
              <div className="flex items-end gap-4 md:gap-5">
                <div className="shrink-0 hidden sm:block">
                  <img
                    src={portraitSrc}
                    alt={line.speaker}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-[#e8c166] shadow-[0_6px_22px_rgba(0,0,0,0.65)] bg-[#281e14]"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-lg md:text-xl font-bold text-[#ffe394] brass-text-shadow">
                      {line.speaker}
                    </span>
                    {line.role && (
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#e8d6b3]/80 brass-text-shadow">
                        {line.role}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[16px] md:text-[19px] font-medium text-[#fff9ec] leading-snug brass-text-shadow min-h-[2.8rem]">
                    {line.text.slice(0, revealedCount)}
                  </p>

                  <div className="mt-3 flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex-1 h-[2px] bg-white/20 overflow-hidden rounded-full">
                      <div
                        className="h-full bg-[#f0c55b] transition-all duration-75"
                        style={{
                          width: `${
                            autoPlay && fullyRevealed && !isLast
                              ? Math.round(autoProgress * 100)
                              : Math.round(((idx + 1) / lines.length) * 100)
                          }%`,
                        }}
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={goPrev}
                        disabled={idx === 0}
                        className="p-1.5 rounded-full text-[#f5e6c5] disabled:opacity-30 hover:bg-white/10"
                        aria-label="Previous line"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] text-[#e8d5ad]/85 tabular-nums">
                        {idx + 1}/{lines.length}
                      </span>
                      <button
                        onClick={advance}
                        className="rpg-plate-gold rounded-lg px-4 py-1.5 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>
                          {!fullyRevealed
                            ? 'All'
                            : isLast
                            ? mode === 'intro'
                              ? 'Begin Battle'
                              : 'Continue'
                            : 'Next'}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
