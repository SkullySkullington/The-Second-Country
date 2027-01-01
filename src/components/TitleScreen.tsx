import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../game/data';
import { sound } from '../game/audio';
import { SAGA_VERSION } from '../game/saga';

interface TitleScreenProps {
  hasSave: boolean;
  muted: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onWatchPrologue: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  hasSave,
  muted,
  onStartNew,
  onContinue,
  onWatchPrologue,
  onToggleMute,
}: TitleScreenProps) {
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() => sound.isRunning());
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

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

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (hasSave) onContinue();
        else onStartNew();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasSave, onContinue, onStartNew]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const nx = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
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

  const menuButton =
    'group relative px-3 py-2 font-display text-lg sm:text-xl md:text-2xl font-semibold text-[#fff8e8] brass-text-shadow transition-colors hover:text-[#ffe49a] focus-visible:text-[#ffe49a] whitespace-nowrap';

  return (
    <main
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative h-full w-full overflow-hidden bg-[#253c45]"
      aria-label="The Second Country title screen"
    >
      <img
        src={ASSETS.ghibliStoryVista}
        alt="A sunlit, hand-painted fantasy valley with a winding path, distant village and green hills."
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          transform: `scale(1.025) translate3d(${(-parallax.x * 2.5).toFixed(1)}px, ${(-parallax.y * 2).toFixed(1)}px, 0)`,
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(20,39,48,0.22) 0%, rgba(20,39,48,0.02) 36%, rgba(15,29,28,0.08) 56%, rgba(13,25,24,0.66) 100%)',
        }}
      />

      <div className="relative z-10 flex h-full flex-col items-center justify-between px-5 pb-7 pt-[9vh] sm:px-8 sm:pb-9">
        <div className="absolute right-5 top-5 sm:right-7 sm:top-7">
          <button
            onClick={handlePlayThemeClick}
            aria-label={muted ? 'Unmute music' : 'Mute music'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#fff5da]/55 bg-[#18313b]/30 text-[#fff8e8] transition-colors hover:bg-[#18313b]/55 hover:text-[#ffe49a]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>

        <header className="mt-2 flex flex-col items-center text-center animate-title-menu-in">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#fff8e8]/90 brass-text-shadow sm:text-xs">
            An illustrated fantasy adventure
          </p>
          <h1
            className="font-display text-[clamp(2.9rem,7.4vw,6.7rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[#fff8e7] brass-text-shadow"
            style={{ textShadow: '0 3px 4px rgba(27,42,44,0.72), 0 8px 26px rgba(16,30,34,0.55)' }}
          >
            The Second Country
          </h1>
          <div className="mt-5 flex items-center gap-3 text-[#fff0c9]/90" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-current sm:w-20" />
            <span className="text-sm">✧</span>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-current sm:w-20" />
          </div>
        </header>

        <div className="flex w-full flex-col items-center gap-3">
          <nav
            aria-label="Main menu"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:gap-x-10"
          >
            {hasSave && (
              <button onClick={onContinue} className={menuButton} data-start="true">
                Continue
                <span className="absolute bottom-0 left-1/2 h-px w-0 -translate-x-1/2 bg-[#ffe49a] transition-all duration-300 group-hover:w-[72%] group-focus-visible:w-[72%]" />
              </button>
            )}
            <button
              onClick={onStartNew}
              className={menuButton}
              data-start={!hasSave ? 'true' : undefined}
            >
              {hasSave ? 'New Game' : 'Begin Adventure'}
              <span className="absolute bottom-0 left-1/2 h-px w-0 -translate-x-1/2 bg-[#ffe49a] transition-all duration-300 group-hover:w-[72%] group-focus-visible:w-[72%]" />
            </button>
            <button onClick={onWatchPrologue} className={menuButton}>
              Prologue
              <span className="absolute bottom-0 left-1/2 h-px w-0 -translate-x-1/2 bg-[#ffe49a] transition-all duration-300 group-hover:w-[72%] group-focus-visible:w-[72%]" />
            </button>
          </nav>

          <div className="w-full max-w-6xl text-left text-[10px] font-medium tracking-[0.12em] text-[#fff4d9]/75 brass-text-shadow">
            Ver. {SAGA_VERSION.replace(/^v/i, '')}
          </div>
        </div>
      </div>
    </main>
  );
}
