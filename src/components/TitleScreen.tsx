import React, { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../game/data';
import { sound } from '../game/audio';
import { SAGA_VERSION } from '../game/saga';
import { TitleCrestEmblem } from './Icons';

interface TitleScreenProps {
  hasSave: boolean;
  muted: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onWatchPrologue: () => void;
  onToggleMute: () => void;
}

const HEARTH_LIGHTS = [
  { left: '11%', top: '72%', size: 22, dur: '4.1s', delay: '0s' },
  { left: '21%', top: '57%', size: 18, dur: '5.0s', delay: '-1.3s' },
  { left: '44%', top: '58%', size: 18, dur: '3.9s', delay: '-2.1s' },
  { left: '70.5%', top: '48%', size: 24, dur: '4.6s', delay: '-0.7s' },
  { left: '78%', top: '60%', size: 16, dur: '5.2s', delay: '-2.8s' },
];

export function TitleScreen({
  hasSave,
  muted,
  onStartNew,
  onContinue,
  onWatchPrologue,
  onToggleMute,
}: TitleScreenProps) {
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() => sound.isRunning());
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const fireflies = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: `${6 + ((i * 17) % 88)}%`,
        top: `${36 + ((i * 19) % 58)}%`,
        size: 3 + (i % 4),
        dur: `${7.5 + (i % 5) * 1.6}s`,
        delay: `${-(i * 0.7) % 6}s`,
        tint: i % 3 === 0 ? '#9be0ff' : '#ffe285',
      })),
    []
  );

  // Sync title overture when audio unlocks on first gesture
  useEffect(() => {
    const sync = () => {
      if (!muted) {
        sound.unlock();
        sound.startMusicLoop('title');
      }
      setAudioUnlocked(sound.isRunning());
    };

    const timer = window.setInterval(() => {
      setAudioUnlocked(sound.isRunning());
    }, 500);

    window.addEventListener('pointerdown', sync, { once: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pointerdown', sync);
    };
  }, [muted]);

  // Enter / Space handshake starts the game immediately
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasSave) onContinue();
        else onStartNew();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasSave, onContinue, onStartNew]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setParallax({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handlePlayThemeClick = () => {
    if (!audioUnlocked && !muted) {
      sound.unlock();
      sound.playTitleFanfare();
      sound.startMusicLoop('title');
      setAudioUnlocked(true);
      return;
    }
    onToggleMute();
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative w-full h-full overflow-hidden bg-[#1e1812]"
    >
      {/* Depth Layer 1: Twilight astrolabe vista with gentle camera parallax */}
      <div
        className="absolute -inset-5 transition-transform duration-700 ease-out"
        style={{
          transform: `translate3d(${(-parallax.x * 7).toFixed(1)}px, ${(-parallax.y * 5).toFixed(1)}px, 0)`,
        }}
      >
        <img
          src={ASSETS.titleTwilightVista}
          alt="Traveler standing beneath a glowing stone astrolabe archway overlooking a lantern-lit twilight valley and sky-ships"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-ken-burns"
        />

        {/* Soft ambient brass glow centered inside the painted astrolabe archway */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none rounded-full animate-hearth-pulse"
          style={
            {
              left: '11.5%',
              top: '30.5%',
              width: '120px',
              height: '120px',
              marginLeft: '-60px',
              marginTop: '-60px',
              background:
                'radial-gradient(circle, rgba(255,224,132,0.28) 0%, rgba(255,196,86,0.08) 52%, rgba(255,196,86,0) 76%)',
              '--dur': '5.4s',
              '--delay': '-1.1s',
            } as React.CSSProperties
          }
        />

        {/* Warm pulsing lantern pools along the cliff arch & hilltop bell tower */}
        {HEARTH_LIGHTS.map((h, idx) => (
          <span
            key={idx}
            className="absolute rounded-full pointer-events-none animate-hearth-pulse"
            style={
              {
                left: h.left,
                top: h.top,
                width: h.size,
                height: h.size,
                background:
                  'radial-gradient(circle, rgba(255,224,132,0.88) 0%, rgba(255,170,68,0.34) 55%, rgba(255,150,48,0) 100%)',
                '--dur': h.dur,
                '--delay': h.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Depth Layer 2: Drifting translucent cumulus clouds, distant sky-ship & gliding birds */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden transition-transform duration-700 ease-out"
        style={{
          transform: `translate3d(${(-parallax.x * 13).toFixed(1)}px, ${(-parallax.y * 8).toFixed(1)}px, 0)`,
        }}
      >
        {/* High drifting cloud wisps */}
        <div
          className="absolute top-[11%] left-0 w-[44%] h-24 rounded-full opacity-25 animate-cloud-drift"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,253,242,0.92) 0%, rgba(255,248,224,0.38) 52%, rgba(255,248,224,0) 78%)',
          }}
        />
        <div
          className="absolute top-[22%] left-0 w-[32%] h-16 rounded-full opacity-20 animate-cloud-drift"
          style={{
            animationDuration: '58s',
            animationDelay: '-26s',
            background:
              'radial-gradient(ellipse at center, rgba(255,253,244,0.9) 0%, rgba(255,245,214,0.3) 56%, rgba(255,245,214,0) 80%)',
          }}
        />

        {/* Distant storybook sky-ship sailing silently along the horizon */}
        <div
          className="absolute top-[29%] left-0 animate-airship-sail opacity-70"
          style={{ animationDuration: '68s', animationDelay: '-18s' }}
          aria-hidden="true"
        >
          <svg width="56" height="32" viewBox="0 0 56 32" fill="none">
            <ellipse cx="26" cy="12" rx="18" ry="8" fill="#efe2c4" fillOpacity="0.88" stroke="#6f583d" strokeWidth="1" />
            <path d="M12 10 Q26 15 40 10" stroke="#b98a4a" strokeWidth="0.9" strokeOpacity="0.65" />
            <path d="M18 19 L34 19 L31 24 L21 24 Z" fill="#6d4c2f" />
            <path d="M22 19 L22 17 M30 19 L30 17" stroke="#5b4028" strokeWidth="0.9" />
            <path d="M44 10 L51 6 L49 15 Z" fill="#d9c6a1" stroke="#6f583d" strokeWidth="0.7" />
          </svg>
        </div>

        {/* Three distant gliding white birds crossing the upper sunlit sky */}
        {[
          { top: '17%', dur: '29s', delay: '-4s', scale: 1 },
          { top: '20%', dur: '32s', delay: '-7s', scale: 0.78 },
          { top: '14%', dur: '35s', delay: '-14s', scale: 0.68 },
        ].map((b, i) => (
          <div
            key={i}
            className="absolute left-0 animate-bird-glide"
            style={
              {
                top: b.top,
                '--dur': b.dur,
                '--delay': b.delay,
              } as React.CSSProperties
            }
            aria-hidden="true"
          >
            <svg
              width={22 * b.scale}
              height={10 * b.scale}
              viewBox="0 0 24 12"
              fill="none"
              className="animate-bird-flap"
              style={{ animationDelay: `${-i * 0.25}s` }}
            >
              <path
                d="M1 8 Q6 1 12 7 Q18 1 23 8"
                stroke="#fffaf0"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeOpacity="0.9"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Warm twilight horizon rays */}
      <div
        className="absolute -top-24 left-[8%] w-[30%] h-[140%] pointer-events-none animate-sunbeam opacity-45"
        style={{
          background:
            'linear-gradient(180deg, rgba(162,202,255,0.22) 0%, rgba(255,214,132,0.06) 65%, rgba(255,214,132,0) 100%)',
        }}
      />

      {/* Measured twilight vignette so the cream/gold crest & ruled menu gleam effortlessly */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,16,32,0.48) 0%, rgba(16,18,30,0.08) 44%, rgba(12,9,10,0.88) 100%)',
        }}
      />

      {/* Depth Layer 3: Rising golden twilight fireflies & pale blue star motes */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(${(parallax.x * 16).toFixed(1)}px, ${(parallax.y * 10).toFixed(1)}px, 0)`,
        }}
      >
        {fireflies.map((f, i) => (
          <span
            key={`firefly-${i}`}
            className="absolute rounded-full animate-lantern-rise"
            style={
              {
                left: f.left,
                top: f.top,
                width: f.size,
                height: f.size,
                backgroundColor: f.tint,
                boxShadow: `0 0 8px ${f.tint}`,
                '--dur': f.dur,
                '--delay': f.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Top right quiet audio toggle */}
      <div className="absolute top-5 right-6 z-20">
        <button
          onClick={handlePlayThemeClick}
          aria-label={muted ? 'Unmute music' : 'Mute music'}
          className="w-10 h-10 rounded-full bg-[#1a130c]/55 hover:bg-[#1a130c]/80 border border-[#e6c373]/35 flex items-center justify-center text-[#f7ecd5] hover:text-[#ffd875] transition-colors"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Negative-space crest lockup + classic Steam JRPG title menu */}
      <div className="relative z-10 h-full flex flex-col justify-between items-center text-center px-6 pt-12 pb-6 md:pt-16 md:pb-8">
        <div
          className="flex flex-col items-center transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${(parallax.x * 5).toFixed(1)}px, ${(parallax.y * 4).toFixed(1)}px, 0)`,
          }}
        >
          <div className="animate-float-soft" style={{ animationDuration: '5.6s' }}>
            <TitleCrestEmblem className="w-[340px] sm:w-[455px] md:w-[540px]" />
          </div>
        </div>

        <div className="w-full flex flex-col items-center animate-title-menu-in">
          {/* Classic clean JRPG command menu — ruled brass hairlines, zero SaaS pills */}
          <nav
            aria-label="Main Menu"
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 py-2.5 border-y border-[#e6c16c]/35"
          >
            {hasSave ? (
              <>
                <button
                  data-start="true"
                  onClick={onContinue}
                  className="group relative py-1.5 font-display text-xl md:text-2xl font-bold text-[#fff5d8] hover:text-[#ffd773] brass-text-shadow flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span className="text-[11px] text-[#f2c45a] transition-transform group-hover:scale-125">◆</span>
                  <span>Continue</span>
                </button>
                <button
                  onClick={onStartNew}
                  className="group relative py-1.5 font-display text-lg md:text-xl font-semibold text-[#efe2c4]/90 hover:text-[#ffd773] brass-text-shadow flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span className="text-[10px] text-[#f2c45a] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">◆</span>
                  <span>New Game</span>
                </button>
              </>
            ) : (
              <button
                data-start="true"
                onClick={onStartNew}
                className="group relative py-1.5 font-display text-xl md:text-2xl font-bold text-[#fff5d8] hover:text-[#ffd773] brass-text-shadow flex items-center gap-2.5 transition-colors whitespace-nowrap"
              >
                <span className="text-[11px] text-[#f2c45a] transition-transform group-hover:scale-125">◆</span>
                <span>Start Game</span>
                <span className="text-[11px] text-[#f2c45a] transition-transform group-hover:scale-125">◆</span>
              </button>
            )}
            <button
              onClick={onWatchPrologue}
              className="group relative py-1.5 font-display text-lg md:text-xl font-semibold text-[#efe2c4]/90 hover:text-[#ffd773] brass-text-shadow flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span className="text-[10px] text-[#f2c45a] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">◆</span>
              <span>Prologue</span>
            </button>
          </nav>

          {/* Quiet console/Steam bottom line */}
          <div className="mt-5 w-full max-w-6xl flex items-center justify-between text-[11px] text-[#f3e3c2]/75 brass-text-shadow">
            <span className="tabular-nums">Ver. {SAGA_VERSION.replace(/^v/i, '')}</span>
            <span className="tracking-[0.2em] uppercase font-medium">
              © LEVEL-4 · Kandi Camco · Studio Bellflower
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
