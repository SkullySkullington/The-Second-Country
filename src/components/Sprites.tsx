import { ASSETS } from '../game/data';
import { SpriteId } from '../game/types';

export type SpritePose =
  | 'idle'
  | 'move'
  | 'attack'
  | 'cast'
  | 'telegraph'
  | 'stagger'
  | 'defend'
  | 'ko';

interface SpriteProps {
  id: SpriteId;
  size?: number;
  facing?: number; // 1 = right, -1 = left
  moving?: boolean;
  defending?: boolean;
  hitFlash?: boolean;
  attackSwing?: boolean;
  pose?: SpritePose;
  elementColor?: string;
  isBoss?: boolean;
  koProgress?: number; // 0 = alive, 0..1 = KO topple/dissolve
  className?: string;
}

const PAINTED_SPRITE_SRC: Partial<Record<SpriteId, { src: string; nativeFacing: 1 | -1 }>> = {
  linden: { src: ASSETS.cutLinden, nativeFacing: 1 },
  bramble: { src: ASSETS.cutBramble, nativeFacing: 1 },
  pebblefin: { src: ASSETS.cutPebblefin, nativeFacing: 1 },
  galewisp: { src: ASSETS.cutGalewisp, nativeFacing: 1 },
  mossboar: { src: ASSETS.cutMossboar, nativeFacing: -1 },
  vesper: { src: ASSETS.cutVesper, nativeFacing: -1 },
};

export function CharacterSprite({
  id,
  size = 96,
  facing = 1,
  moving = false,
  defending = false,
  hitFlash = false,
  attackSwing = false,
  pose,
  elementColor = '#f7d56a',
  isBoss = false,
  koProgress = 0,
  className = '',
}: SpriteProps) {
  const isFlyer = id === 'galewisp' || id === 'mistmoth';
  const painted = PAINTED_SPRITE_SRC[id];
  const flipX = painted ? (facing === painted.nativeFacing ? 1 : -1) : facing;

  const resolvedPose: SpritePose =
    pose ??
    (koProgress > 0
      ? 'ko'
      : attackSwing
      ? 'attack'
      : defending
      ? 'defend'
      : moving
      ? 'move'
      : 'idle');

  const opacity = koProgress > 0 ? Math.max(0, 1 - koProgress * 1.18) : 1;
  const koScale = koProgress > 0 ? 1 - koProgress * 0.16 : 1;
  const koTilt = koProgress > 0 ? koProgress * -24 * facing : 0;

  // Inner wrapper drives rich motion (lunge, squash/stretch, cast levitate, windup tremble, hit recoil)
  const motionClass =
    resolvedPose === 'ko'
      ? ''
      : hitFlash
      ? 'animate-hit-recoil'
      : resolvedPose === 'attack'
      ? facing >= 0
        ? 'animate-lunge-right'
        : 'animate-lunge-left'
      : resolvedPose === 'telegraph'
      ? 'animate-enemy-windup'
      : resolvedPose === 'stagger'
      ? 'animate-stagger-wobble'
      : resolvedPose === 'cast'
      ? 'animate-cast-levitate'
      : resolvedPose === 'move'
      ? 'animate-walk-bob'
      : isFlyer
      ? 'animate-wing-flutter'
      : 'animate-breathe';

  const renderedHeight = painted ? Math.round(size * (isBoss ? 1.18 : 1.06)) : size;

  return (
    <div
      className={`relative select-none pointer-events-none ${className}`}
      style={{
        width: renderedHeight,
        height: renderedHeight,
        opacity,
        transform: `translateY(${koProgress * 10}px) rotate(${koTilt}deg) scale(${koScale})`,
        transition: 'opacity 100ms ease-out',
      }}
    >
      {/* Grounded watercolor contact shadow */}
      <div
        className="absolute bottom-[3%] left-1/2 -translate-x-1/2 rounded-full transition-transform duration-150"
        style={{
          width: renderedHeight * (isBoss ? 0.68 : 0.62),
          height: renderedHeight * 0.14,
          transform:
            resolvedPose === 'cast'
              ? 'translateX(-50%) scale(0.84)'
              : resolvedPose === 'attack'
              ? 'translateX(-50%) scale(1.12)'
              : 'translateX(-50%)',
          background:
            'radial-gradient(ellipse, rgba(24, 18, 10, 0.58) 0%, rgba(24, 18, 10, 0) 74%)',
        }}
      />

      {/* Enemy heavy windup warning glow halo */}
      {resolvedPose === 'telegraph' && (
        <div
          className="absolute inset-[-8%] rounded-full animate-pulse"
          style={{
            background:
              'radial-gradient(circle, rgba(255,96,64,0.06) 35%, rgba(255,108,58,0.42) 82%, transparent 100%)',
          }}
        />
      )}

      {/* Casting elemental aura ring */}
      {resolvedPose === 'cast' && (
        <div
          className="absolute inset-[-10%] rounded-full border-2 animate-pulse"
          style={{
            borderColor: elementColor,
            boxShadow: `0 0 22px ${elementColor}`,
            background: `radial-gradient(circle, transparent 45%, ${elementColor}33 100%)`,
          }}
        />
      )}

      {/* Active guard golden rune dome */}
      {defending && (
        <div
          className="absolute inset-[-6%] rounded-full border-2 border-[#ffe27a]/90"
          style={{
            background:
              'radial-gradient(circle, rgba(255,232,140,0.08) 40%, rgba(255,212,96,0.34) 100%)',
          }}
        />
      )}

      {/* Motion pose wrapper (in screen coordinates so lunges always move toward target!) */}
      <div
        className={`w-full h-full origin-bottom ${motionClass}`}
        style={{
          filter: hitFlash
            ? 'brightness(1.9) saturate(0.28) drop-shadow(0 0 12px rgba(255,238,176,0.9))'
            : resolvedPose === 'telegraph'
            ? 'brightness(1.18) drop-shadow(0 0 14px rgba(255,112,62,0.85))'
            : resolvedPose === 'cast'
            ? `brightness(1.15) drop-shadow(0 0 14px ${elementColor})`
            : undefined,
        }}
      >
        <div
          className="w-full h-full flex items-end justify-center origin-bottom"
          style={{
            transform: `scaleX(${flipX})`,
          }}
        >
          {painted ? (
            <img
              src={painted.src}
              alt=""
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain object-bottom"
              style={{
                filter: 'drop-shadow(0 4px 5px rgba(24, 16, 8, 0.3))',
              }}
            />
          ) : (
            <SecondarySvgSprite id={id} />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Richly shaded ink-and-watercolor fallback sprites for secondary Chapter 1/2 foes
 * harmonizing cleanly with the full-body painted actors.
 */
function SecondarySvgSprite({ id }: { id: SpriteId }) {
  switch (id) {
    case 'thornimp':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <radialGradient id="impBody" cx="38%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#b2ce76" />
              <stop offset="55%" stopColor="#6c9442" />
              <stop offset="100%" stopColor="#3c5924" />
            </radialGradient>
            <linearGradient id="impHat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#bfa0e3" />
              <stop offset="58%" stopColor="#75529e" />
              <stop offset="100%" stopColor="#493066" />
            </linearGradient>
            <linearGradient id="impCloak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6d4f78" />
              <stop offset="100%" stopColor="#3c2a42" />
            </linearGradient>
          </defs>
          <path d="M84 56 Q92 42 98 28" fill="none" stroke="#4f3724" strokeWidth="4" strokeLinecap="round" />
          <circle cx="99" cy="25" r="8" fill="#ebd6ff" stroke="#46315e" strokeWidth="2.2" />
          <circle cx="96.5" cy="22.5" r="2.6" fill="#fffdff" />
          <ellipse cx="45" cy="101" rx="5.5" ry="3.8" fill="#4f3827" stroke="#362418" strokeWidth="2" />
          <ellipse cx="71" cy="101" rx="5.5" ry="3.8" fill="#4f3827" stroke="#362418" strokeWidth="2" />
          <path d="M47 84 L45 98 M69 84 L71 98" stroke="#3e2b1d" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M36 74 Q32 88 38 94 L50 88 L58 95 L66 88 L78 94 Q84 86 80 74 Z" fill="url(#impCloak)" stroke="#38262e" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="58" cy="68" rx="22" ry="19.5" fill="url(#impBody)" stroke="#3c2c1e" strokeWidth="2.4" />
          <ellipse cx="58" cy="73" rx="13" ry="8.5" fill="#d8eba8" opacity="0.52" />
          <ellipse cx="44" cy="75" rx="3.4" ry="1.8" fill="#df8e6e" opacity="0.45" />
          <ellipse cx="72" cy="75" rx="3.4" ry="1.8" fill="#df8e6e" opacity="0.45" />
          <path d="M27 56 Q58 34 89 56 Q72 64 58 58 Q44 64 27 56 Z" fill="url(#impHat)" stroke="#3a292b" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M40 46 Q57 18 76 46 Q62 49 40 46 Z" fill="url(#impHat)" stroke="#3a292b" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M44 49 Q58 45 73 49" fill="none" stroke="#f0d9ff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <path d="M46 66 L54 69 M70 66 L62 69" stroke="#3b2a1c" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="51" cy="72" rx="3" ry="3.4" fill="#ffe794" stroke="#3b2a1c" strokeWidth="1.4" />
          <ellipse cx="65" cy="72" rx="3" ry="3.4" fill="#ffe794" stroke="#3b2a1c" strokeWidth="1.4" />
          <circle cx="51.6" cy="72.4" r="1.1" fill="#3b2a1c" />
          <circle cx="64.4" cy="72.4" r="1.1" fill="#3b2a1c" />
          <path d="M51 80 Q58 85 65 80" fill="#4f2d2b" stroke="#3b2a1c" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'cindertoad':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <radialGradient id="toadBody" cx="36%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#f0894a" />
              <stop offset="55%" stopColor="#bd4c28" />
              <stop offset="100%" stopColor="#5e2112" />
            </radialGradient>
            <linearGradient id="toadBelly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffdfa1" />
              <stop offset="100%" stopColor="#e89a56" />
            </linearGradient>
          </defs>
          <path d="M36 96 L28 104 M84 96 L92 104" stroke="#2c1d13" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="60" cy="72" rx="34" ry="26" fill="url(#toadBody)" stroke="#261912" strokeWidth="3.2" />
          <ellipse cx="60" cy="82" rx="22" ry="13" fill="url(#toadBelly)" />
          <circle cx="42" cy="54" r="10.5" fill="url(#toadBody)" stroke="#261912" strokeWidth="2.8" />
          <circle cx="76" cy="54" r="10.5" fill="url(#toadBody)" stroke="#261912" strokeWidth="2.8" />
          <circle cx="42" cy="53" r="5" fill="#fff199" stroke="#261912" strokeWidth="1.8" />
          <circle cx="76" cy="53" r="5" fill="#fff199" stroke="#261912" strokeWidth="1.8" />
          <circle cx="43" cy="53" r="2.2" fill="#261912" />
          <circle cx="75" cy="53" r="2.2" fill="#261912" />
          <circle cx="38" cy="72" r="5" fill="#ffe285" opacity="0.65" />
          <circle cx="82" cy="72" r="4.5" fill="#ffe285" opacity="0.65" />
          <path d="M40 74 Q60 88 80 74" fill="none" stroke="#261912" strokeWidth="3" strokeLinecap="round" />
          <path d="M56 38 Q62 24 68 38" fill="#ffcf5c" stroke="#261912" strokeWidth="2" />
        </svg>
      );

    case 'mistmoth':
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <linearGradient id="mothWing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d9cbff" />
              <stop offset="55%" stopColor="#7f63ba" />
              <stop offset="100%" stopColor="#3c2b66" />
            </linearGradient>
          </defs>
          <path d="M56 62 Q18 20 12 58 Q18 82 54 74 Z" fill="url(#mothWing)" stroke="#231a30" strokeWidth="2.8" />
          <path d="M64 62 Q102 20 108 58 Q102 82 66 74 Z" fill="url(#mothWing)" stroke="#231a30" strokeWidth="2.8" />
          <circle cx="32" cy="54" r="6" fill="#fff0b8" stroke="#3c2b66" strokeWidth="1.8" />
          <circle cx="88" cy="54" r="6" fill="#fff0b8" stroke="#3c2b66" strokeWidth="1.8" />
          <ellipse cx="60" cy="64" rx="14" ry="20" fill="#eee8f7" stroke="#231a30" strokeWidth="2.8" />
          <path d="M54 46 Q46 32 42 36 M66 46 Q74 32 78 36" fill="none" stroke="#231a30" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="55" cy="58" r="2.8" fill="#231a30" />
          <circle cx="65" cy="58" r="2.8" fill="#231a30" />
          <circle cx="54" cy="57" r="1" fill="#ffffff" />
          <circle cx="64" cy="57" r="1" fill="#ffffff" />
        </svg>
      );
  }
}
