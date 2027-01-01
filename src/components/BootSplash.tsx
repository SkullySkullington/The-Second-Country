import { useEffect, useState } from 'react';
import { sound } from '../game/audio';

interface BootSplashProps {
  onComplete: () => void;
}

const STAGE_DURATION_MS = 2500;

export function BootSplash({ onComplete }: BootSplashProps) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    setPhase('in');
    const hold = window.setTimeout(() => setPhase('hold'), 90);
    const out = window.setTimeout(() => setPhase('out'), STAGE_DURATION_MS - 420);
    const next = window.setTimeout(() => {
      if (stage < 2) {
        setStage((s) => (s + 1) as 0 | 1 | 2);
      } else {
        onComplete();
      }
    }, STAGE_DURATION_MS);

    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(out);
      window.clearTimeout(next);
    };
  }, [stage, onComplete]);

  const handleAdvance = () => {
    sound.unlock();
    sound.playLogoChime(stage);
    if (stage < 2) {
      setStage((s) => (s + 1) as 0 | 1 | 2);
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const bgClass =
    stage === 0
      ? 'bg-[#f8f3e8] text-[#241c14]'
      : stage === 1
      ? 'bg-[#fffaf2] text-[#221912]'
      : 'bg-[#122638] text-[#f8f3e6]';

  const visible = phase === 'hold';

  return (
    <div
      data-boot-stage={stage}
      onClick={handleAdvance}
      className={`relative w-full h-full flex flex-col items-center justify-center cursor-default select-none overflow-hidden transition-colors duration-500 ${bgClass}`}
    >
      {/* Subtle theatrical radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            stage === 2
              ? 'radial-gradient(circle at center, rgba(255,228,162,0.09) 0%, rgba(7,16,26,0.58) 100%)'
              : 'radial-gradient(circle at center, rgba(255,255,255,0) 42%, rgba(110,84,46,0.09) 100%)',
        }}
      />

      {/* Bare, unhurried studio ident */}
      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 transition-all duration-700 ease-out ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-[0.97] translate-y-1'
        }`}
      >
        {stage === 0 && (
          <>
            <svg
              viewBox="0 0 120 120"
              className="w-24 h-24 md:w-28 md:h-28 mb-5"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="lvl4Gold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f0cb66" />
                  <stop offset="55%" stopColor="#cf8e29" />
                  <stop offset="100%" stopColor="#945b17" />
                </linearGradient>
              </defs>
              <polygon
                points="60,8 106,36 106,84 60,112 14,84 14,36"
                fill="url(#lvl4Gold)"
                stroke="#442d12"
                strokeWidth="3.2"
              />
              <polygon
                points="60,19 95,41 95,79 60,101 25,79 25,41"
                fill="#faf4e6"
                stroke="#cf8e29"
                strokeWidth="1.8"
              />
              <path
                d="M66 33 L41 69 H64 V86 H75 V69 H82 V59 H75 V33 Z M64 47 V59 H55 Z"
                fill="#291d10"
              />
            </svg>
            <div className="font-display text-4xl md:text-6xl font-bold tracking-[0.12em] text-[#241b12]">
              LEVEL<span className="text-[#c07e20]">-4</span>
            </div>
            <div className="mt-3 h-px w-36 bg-gradient-to-r from-transparent via-[#c07e20]/75 to-transparent" />
            <p className="mt-2.5 text-xs tracking-[0.3em] uppercase font-medium text-[#6a563b]">
              Interactive Storyworks
            </p>
          </>
        )}

        {stage === 1 && (
          <>
            <svg
              viewBox="0 0 220 96"
              className="w-44 md:w-52 h-auto mb-3"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="kcArc" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#c93124" />
                  <stop offset="55%" stopColor="#e6641f" />
                  <stop offset="100%" stopColor="#eba924" />
                </linearGradient>
              </defs>
              <path
                d="M22 66 C48 16, 134 10, 198 48 C144 34, 68 42, 34 76 Z"
                fill="url(#kcArc)"
              />
              <path
                d="M44 74 C82 48, 146 44, 192 64 C146 62, 92 68, 56 84 Z"
                fill="#b82929"
                opacity="0.9"
              />
              <circle cx="176" cy="24" r="6.5" fill="#eba924" />
            </svg>
            <div className="font-display text-4xl md:text-6xl font-bold tracking-[0.08em]">
              <span className="text-[#b82924]">KANDI</span>{' '}
              <span className="text-[#211913]">CAMCO</span>
            </div>
            <p className="mt-2.5 text-xs tracking-[0.34em] uppercase font-medium text-[#754929]">
              Entertainment
            </p>
          </>
        )}

        {stage === 2 && (
          <>
            <svg
              viewBox="0 0 120 120"
              className="w-24 h-24 md:w-28 md:h-28 mb-5"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="49"
                fill="none"
                stroke="#e8cc84"
                strokeWidth="1.5"
                strokeDasharray="2 4"
                opacity="0.55"
              />
              <circle cx="60" cy="60" r="41" fill="#18344c" stroke="#f0d794" strokeWidth="2.2" />
              <path
                d="M60 25 C46 37, 41 54, 35 71 C43 67, 51 66, 60 66 C69 66, 77 67, 85 71 C79 54, 74 37, 60 25 Z"
                fill="#f2d896"
              />
              <circle cx="60" cy="72" r="4.5" fill="#f7c85c" />
              <path
                d="M52 25 Q60 16 68 25"
                fill="none"
                stroke="#f0d794"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <div className="font-display text-3xl md:text-5xl font-bold tracking-[0.12em] text-[#faf3e0]">
              STUDIO <span className="text-[#ecc464]">BELLFLOWER</span>
            </div>
            <div className="mt-3 h-px w-40 bg-gradient-to-r from-transparent via-[#ecc464]/70 to-transparent" />
            <p className="mt-2.5 text-xs tracking-[0.28em] uppercase font-medium text-[#cddde9]">
              Hand-Painted Animation
            </p>
          </>
        )}
      </div>

      {/* Silent theatrical fade-to-black curtain between studio cards */}
      <div
        className={`absolute inset-0 bg-[#120d08] pointer-events-none transition-opacity duration-500 ${
          phase === 'out' ? 'opacity-90' : 'opacity-0'
        }`}
      />
    </div>
  );
}
