import { useEffect, useRef } from 'react';
import { sound } from '../game/audio';

interface BootSplashProps {
  onComplete: () => void;
}

const BOOT_DURATION_MS = 2100;

export function BootSplash({ onComplete }: BootSplashProps) {
  const completeRef = useRef(onComplete);
  const finishedRef = useRef(false);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const finish = (withChime: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (withChime) {
        sound.unlock();
        sound.playLogoChime(0);
      }
      completeRef.current();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        finish(true);
      }
    };

    const timer = window.setTimeout(() => finish(false), BOOT_DURATION_MS);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleAdvance = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    sound.unlock();
    sound.playLogoChime(0);
    completeRef.current();
  };

  return (
    <main
      onClick={handleAdvance}
      role="button"
      tabIndex={0}
      aria-label="Continue to The Second Country"
      className="relative flex h-full w-full cursor-default select-none items-center justify-center overflow-hidden bg-[#eef0df] text-[#29443e]"
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, rgba(255,255,249,0.98) 0%, rgba(239,239,218,0.98) 58%, rgba(215,222,201,1) 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 34%, rgba(92,106,77,0.10) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center animate-prologue-in">
        <svg
          viewBox="0 0 160 120"
          className="mb-6 h-28 w-36 sm:h-32 sm:w-44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M80 100 C77 79 78 55 81 22"
            stroke="#66815d"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M80 72 C58 69 43 55 40 34 C60 34 76 46 80 72"
            stroke="#66815d"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M81 60 C101 57 116 43 120 22 C100 22 85 34 81 60"
            stroke="#66815d"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M80 99 C62 88 52 85 38 87 M80 99 C98 88 108 85 122 87"
            stroke="#b18a4c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M80 10 C83 15 87 18 93 20 C87 22 83 26 80 32 C77 26 73 22 67 20 C73 18 77 15 80 10"
            fill="#d9b56a"
          />
          <circle cx="80" cy="20" r="22" stroke="#d9b56a" strokeOpacity="0.55" />
        </svg>

        <p className="font-display text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
          The Second Country
        </p>
        <span className="mt-4 h-px w-36 bg-gradient-to-r from-transparent via-[#b18a4c]/75 to-transparent" />
        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#63765d] sm:text-xs">
          An illustrated fantasy adventure
        </p>
      </div>

      <p className="absolute bottom-7 text-[10px] tracking-[0.22em] text-[#6c806a]/75">
        PRESS ANY KEY TO CONTINUE
      </p>
    </main>
  );
}
