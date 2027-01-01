import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../game/data';
import { sound } from '../game/audio';
import { MusicMood } from '../game/types';

interface PrologueCutsceneProps {
  onDone: () => void;
  onEnterChapter1?: () => void;
}

type AmbienceKind = 'sunbeams' | 'hush' | 'lanterns' | 'runes' | 'sparkles';
type CameraMotion = 'zoom' | 'panLeft' | 'panRight' | 'drift';

interface StageActor {
  name: string;
  src: string;
  alt: string;
  className: string;
  animClass: string;
  delayMs?: number;
  tint?: 'shadow' | 'glow' | 'normal';
}

interface PrologueBeat {
  act: string;
  actSubtitle: string;
  title: string;
  image: string;
  imageAlt: string;
  ambience: AmbienceKind;
  camera: CameraMotion;
  musicMood: MusicMood;
  sfx?: 'bell_warm' | 'bell_dark' | 'awaken' | 'tame' | 'whoosh';
  speaker: string;
  role: string;
  portrait: string;
  voicePitch: number;
  text: string;
  actors?: StageActor[];
}

const PROLOGUE_BEATS: PrologueBeat[] = [
  {
    act: 'Act I',
    actSubtitle: 'The Mirror Sky',
    title: 'Two Worlds Beneath One Sky',
    image: ASSETS.ghibliStoryVista,
    imageAlt: 'Sunlit valley with windmills, winding river, hillside castle, and distant cloud citadel',
    ambience: 'sunbeams',
    camera: 'panRight',
    musicMood: 'calm',
    sfx: 'bell_warm',
    speaker: 'Chronicle',
    role: 'Legend of the Twin Worlds',
    portrait: ASSETS.wizardCompanionCover,
    voicePitch: 360,
    text: 'If you’ve never heard of The Second Country, here’s how the elders tell it: behind our drifting clouds lies a mirror world—a painted realm where every town, hill, and beating heart shares a twin.',
  },
  {
    act: 'Act II',
    actSubtitle: 'The Hush Falls',
    title: 'What It Means to Be Brokenhearted',
    image: ASSETS.arenaShrine,
    imageAlt: 'Oakhaven hilltop bell shrine bathed in twilight mist',
    ambience: 'hush',
    camera: 'drift',
    musicMood: 'calm',
    sfx: 'bell_dark',
    speaker: 'Vesper',
    role: 'Warden of the Hush',
    portrait: ASSETS.portraitVesper,
    voicePitch: 215,
    text: 'Let the Great Bell sleep. When feelings like Courage, Kindness, and Belief are stripped away, people grow Brokenhearted—gray, weary, and too tired to dream.',
    actors: [
      {
        name: 'Vesper',
        src: ASSETS.cutVesper,
        alt: 'Vesper drifting in indigo shadow mist before the silent bell shrine',
        className: 'bottom-[24%] left-1/2 -translate-x-1/2 h-[48vh] max-h-[390px]',
        animClass: 'animate-float-soft',
        tint: 'shadow',
      },
    ],
  },
  {
    act: 'Act II',
    actSubtitle: 'The Hush Falls',
    title: 'Pip & the Heart Locket',
    image: ASSETS.oakhavenTownHub,
    imageAlt: 'Warm twilight lantern-lit square in Oakhaven village',
    ambience: 'lanterns',
    camera: 'panRight',
    musicMood: 'town',
    sfx: 'whoosh',
    speaker: 'Pip',
    role: 'Lantern Steward',
    portrait: ASSETS.portraitPip,
    voicePitch: 560,
    text: 'Oy, Linden! Don’t panic, mun—yer golden Heart Locket can fix this! With Take Heart, we borrow spare warmth from cheerful neighbors; with Give Heart, we pour it right back into folks who lost theirs!',
    actors: [
      {
        name: 'Linden',
        src: ASSETS.cutLinden,
        alt: 'Linden standing beneath warm lanterns in Oakhaven Square',
        className: 'bottom-[23%] left-[18%] md:left-[26%] h-[42vh] max-h-[320px]',
        animClass: 'animate-breathe',
        tint: 'glow',
      },
    ],
  },
  {
    act: 'Act II',
    actSubtitle: 'The Hush Falls',
    title: 'Linden’s Promise',
    image: ASSETS.oakhavenTownHub,
    imageAlt: 'Lanterns glowing softly across Oakhaven cobblestones',
    ambience: 'lanterns',
    camera: 'panLeft',
    musicMood: 'town',
    speaker: 'Linden',
    role: 'Apprentice Star-Keeper',
    portrait: ASSETS.portraitLinden,
    voicePitch: 455,
    text: 'Even the bakers stopped singing this morning… and nobody is lighting the bridge lanterns. If we can gather those Eight Virtues one chapter at a time, Oakhaven will wake up again.',
    actors: [
      {
        name: 'Linden',
        src: ASSETS.cutLinden,
        alt: 'Linden holding the cedar wand with quiet resolve',
        className: 'bottom-[23%] left-[22%] md:left-[29%] h-[44vh] max-h-[340px]',
        animClass: 'animate-breathe',
        tint: 'glow',
      },
    ],
  },
  {
    act: 'Act III',
    actSubtitle: 'The Companion',
    title: 'Your Book, Wand & Astral Signs',
    image: ASSETS.companionBookPlate,
    imageAlt: 'Glowing Heart Locket, cedar star wand, vials, compass, and curious leaf spirits on parchment',
    ambience: 'runes',
    camera: 'zoom',
    musicMood: 'title',
    sfx: 'awaken',
    speaker: 'Elder Mara',
    role: 'Hearth Keeper',
    portrait: ASSETS.portraitElder,
    voicePitch: 300,
    text: 'Keep The Wizard’s Companion close. It holds every spell rune you draw with your hand, every creature sign—Sun beats Moon, Moon beats Star, Star beats Sun—and Pip’s Field Guide whenever you feel stuck.',
  },
  {
    act: 'Act IV',
    actSubtitle: 'Sanctuary & Kingdom',
    title: 'A Town & Walking House That Grow With You',
    image: ASSETS.bloomwalkerHouse,
    imageAlt: 'Walking timber cottage stepping from gray ash blight into vibrant blooming flowers',
    ambience: 'sparkles',
    camera: 'panRight',
    musicMood: 'sky',
    speaker: 'Elder Mara',
    role: 'Hearth Keeper',
    portrait: ASSETS.portraitElder,
    voicePitch: 305,
    text: 'We won’t overwhelm you at once. After Chapter 1, you’ll found New Oakhaven on the terraced hill, practice craft jobs, and walk aboard Hearthstrider—turning gray ash back into wildflowers and Higgledy song.',
  },
  {
    act: 'Act V',
    actSubtitle: 'Friends Awakened',
    title: 'Three Loyal Familiars Step Forward',
    image: ASSETS.arenaMeadow,
    imageAlt: 'Sunlit meadow outside Oakhaven gate where three familiars gather',
    ambience: 'sunbeams',
    camera: 'drift',
    musicMood: 'map',
    sfx: 'tame',
    speaker: 'Bramble',
    role: 'Sun Familiar',
    portrait: ASSETS.portraitBramble,
    voicePitch: 495,
    text: 'These three are your Familiars—spirit partners who fight beside you! Bramble carries the Sun sign, Pebblefin the Moon, and Galewisp the Star. Swap between them anytime a stamina bar runs low!',
    actors: [
      {
        name: 'Linden',
        src: ASSETS.cutLinden,
        alt: 'Linden leading the party in Oakhaven Meadow',
        className: 'bottom-[24%] left-[12%] md:left-[20%] h-[40vh] max-h-[300px]',
        animClass: 'animate-breathe',
        delayMs: 0,
      },
      {
        name: 'Bramble',
        src: ASSETS.cutBramble,
        alt: 'Bramble the Sun familiar',
        className: 'bottom-[24%] left-[32%] md:left-[38%] h-[31vh] max-h-[240px]',
        animClass: 'animate-walk-bob',
        delayMs: 120,
      },
      {
        name: 'Pebblefin',
        src: ASSETS.cutPebblefin,
        alt: 'Pebblefin the Moon familiar',
        className: 'bottom-[24%] left-[52%] md:left-[54%] h-[28vh] max-h-[220px]',
        animClass: 'animate-float-soft',
        delayMs: 240,
      },
      {
        name: 'Galewisp',
        src: ASSETS.cutGalewisp,
        alt: 'Galewisp the Star familiar',
        className: 'bottom-[34%] left-[69%] md:left-[70%] h-[26vh] max-h-[205px]',
        animClass: 'animate-wing-flutter',
        delayMs: 360,
      },
    ],
  },
  {
    act: 'Act V',
    actSubtitle: 'Friends Awakened',
    title: 'Trouble in Whispering Meadow',
    image: ASSETS.arenaMeadow,
    imageAlt: 'A restless Mossboar guarding the meadow road just outside Oakhaven',
    ambience: 'sunbeams',
    camera: 'panLeft',
    musicMood: 'map',
    speaker: 'Pip',
    role: 'Lantern Steward',
    portrait: ASSETS.portraitPip,
    voicePitch: 575,
    text: 'Look lively, team! A grumpy Mossboar’s blocking the path just past the gate—the Hush pinched its Courage! Ready your guard for a Nice! chime and shake loose its Glims!',
    actors: [
      {
        name: 'Linden',
        src: ASSETS.cutLinden,
        alt: 'Linden preparing to face the Mossboar',
        className: 'bottom-[24%] left-[15%] md:left-[24%] h-[40vh] max-h-[300px]',
        animClass: 'animate-breathe',
      },
      {
        name: 'Bramble',
        src: ASSETS.cutBramble,
        alt: 'Bramble ready at Linden’s side',
        className: 'bottom-[24%] left-[31%] md:left-[38%] h-[29vh] max-h-[220px]',
        animClass: 'animate-breathe',
        delayMs: 90,
      },
      {
        name: 'Mossboar',
        src: ASSETS.cutMossboar,
        alt: 'Restless Mossboar guarding the sunlit meadow path',
        className: 'bottom-[24%] right-[12%] md:right-[22%] h-[38vh] max-h-[285px]',
        animClass: 'animate-float-soft',
        delayMs: 180,
      },
    ],
  },
  {
    act: 'Act V',
    actSubtitle: 'Friends Awakened',
    title: 'First Step in Oakhaven Valley',
    image: ASSETS.worldMap,
    imageAlt: 'Illustrated map of Oakhaven Valley showing the meadow, bridge, and hilltop shrine',
    ambience: 'sparkles',
    camera: 'zoom',
    musicMood: 'map',
    speaker: 'Pip',
    role: 'Lantern Steward',
    portrait: ASSETS.portraitPip,
    voicePitch: 550,
    text: 'One step at a time, mun! Let’s reclaim Courage in Whispering Meadow first—once that ember returns, New Oakhaven, your walking house, and the wider road will wake up!',
  },
];

const AUTO_HOLD_MS = 3800;

export function PrologueCutscene({ onDone, onEnterChapter1 }: PrologueCutsceneProps) {
  const [idx, setIdx] = useState(0);
  const [prevImage, setPrevImage] = useState<string | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [autoProgress, setAutoProgress] = useState(0);
  const [muted, setMuted] = useState(() => sound.isMuted());
  const [actBannerKey, setActBannerKey] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const lastActRef = useRef(PROLOGUE_BEATS[0].act);
  const lastImageRef = useRef(PROLOGUE_BEATS[0].image);
  const lastVoiceTimeRef = useRef(0);

  const beat = PROLOGUE_BEATS[idx] ?? PROLOGUE_BEATS[0];
  const isLast = idx >= PROLOGUE_BEATS.length - 1;
  const fullyRevealed = revealedCount >= beat.text.length;

  const motes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: `${6 + ((i * 23) % 88)}%`,
        top: `${18 + ((i * 19) % 68)}%`,
        size: 3 + (i % 4),
        dur: `${6.8 + (i % 4) * 1.4}s`,
        delay: `${(i * 0.48) % 5.5}s`,
      })),
    []
  );

  useEffect(() => {
    if (beat.image !== lastImageRef.current) {
      setPrevImage(lastImageRef.current);
      lastImageRef.current = beat.image;
      const clearPrev = window.setTimeout(() => setPrevImage(null), 900);
      return () => window.clearTimeout(clearPrev);
    }
    return undefined;
  }, [beat.image]);

  useEffect(() => {
    if (beat.act !== lastActRef.current) {
      lastActRef.current = beat.act;
      setActBannerKey((k) => k + 1);
    }
    if (!sound.isMuted() && sound.isRunning()) {
      sound.startMusicLoop(beat.musicMood);
      if (beat.sfx === 'bell_warm') sound.playEveningBell(false);
      else if (beat.sfx === 'bell_dark') sound.playEveningBell(true);
      else if (beat.sfx === 'awaken') sound.playGlorm(true);
      else if (beat.sfx === 'tame') sound.playTame();
      else if (beat.sfx === 'whoosh') sound.playDash();
    }
  }, [idx, beat.act, beat.musicMood, beat.sfx]);

  useEffect(() => {
    setRevealedCount(0);
    setAutoProgress(0);
    const id = window.setInterval(() => {
      setRevealedCount((n) => {
        if (n >= beat.text.length) {
          window.clearInterval(id);
          return beat.text.length;
        }
        const next = Math.min(beat.text.length, n + 2);
        const now = performance.now();
        const ch = beat.text[next - 1] ?? '';
        if (
          now - lastVoiceTimeRef.current > 88 &&
          /[a-zA-Z]/.test(ch) &&
          !sound.isMuted() &&
          sound.isRunning()
        ) {
          lastVoiceTimeRef.current = now;
          sound.playVoiceBlip(beat.voicePitch);
        }
        return next;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [beat.text, beat.voicePitch, idx]);

  useEffect(() => {
    if (!autoPlay || !fullyRevealed || isLast) {
      setAutoProgress(0);
      return;
    }
    const start = performance.now();
    const id = window.setInterval(() => {
      const pct = Math.min(1, (performance.now() - start) / AUTO_HOLD_MS);
      setAutoProgress(pct);
      if (pct >= 1) {
        window.clearInterval(id);
        setIdx((n) => Math.min(PROLOGUE_BEATS.length - 1, n + 1));
      }
    }, 60);
    return () => window.clearInterval(id);
  }, [autoPlay, fullyRevealed, isLast, idx]);

  const advance = () => {
    sound.unlock();
    if (!fullyRevealed) {
      setRevealedCount(beat.text.length);
      return;
    }
    if (isLast) {
      sound.playVictory();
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

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
    if (!next) {
      sound.unlock();
      sound.startMusicLoop(beat.musicMood);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
        e.preventDefault();
        sound.unlock();
        onDone();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isHush = beat.ambience === 'hush';
  const isRunes = beat.ambience === 'runes';

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#120d09] select-none"
      onMouseMove={handleMouseMove}
    >
      {/* Multi-plane parallax backdrop wrapper */}
      <div
        className="absolute inset-[-18px] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${(-parallax.x * 10).toFixed(1)}px, ${(-parallax.y * 6).toFixed(1)}px, 0)`,
        }}
      >
        {prevImage && (
          <img
            src={prevImage}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        <img
          key={`bg-${idx}-${beat.image}`}
          src={beat.image}
          alt={beat.imageAlt}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${
            beat.camera === 'panLeft'
              ? 'animate-cam-pan-left'
              : beat.camera === 'panRight'
              ? 'animate-cam-pan-right'
              : beat.camera === 'drift'
              ? 'animate-cam-drift'
              : 'animate-cam-zoom'
          }`}
          style={{
            filter: isHush ? 'brightness(0.68) saturate(0.74)' : 'none',
          }}
        />
      </div>

      {/* Living painted clouds & soaring Ghibli birds */}
      {!isHush && !isRunes && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[3]">
          <div
            className="animate-cloud-drift absolute top-[7%] left-0 h-14 w-56 rounded-full bg-[#fff8e6]/25"
            style={{ animationDuration: '58s' }}
          />
          <div
            className="animate-breeze-ribbon absolute top-[28%] left-0 h-1.5 w-64 rounded-full bg-white/30"
            style={{ '--dur': '14s' } as React.CSSProperties}
          />
          {[
            { top: '18%', dur: '26s', delay: '-4s' },
            { top: '23%', dur: '31s', delay: '-15s' },
          ].map((bird, i) => (
            <svg
              key={i}
              viewBox="0 0 36 16"
              className="animate-bird-glide absolute w-7 h-3.5 text-[#2d2620]/55"
              style={
                {
                  top: bird.top,
                  '--dur': bird.dur,
                  '--delay': bird.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M2 12 Q10 2 18 10 Q26 2 34 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="animate-bird-flap"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Cinema letterbox framing */}
      <div className="absolute top-0 inset-x-0 h-[4%] bg-[#0c0805]/92 pointer-events-none z-[12]" />
      <div className="absolute bottom-0 inset-x-0 h-[4%] bg-[#0c0805]/92 pointer-events-none z-[12]" />

      {/* Mood lighting */}
      {beat.ambience === 'sunbeams' && (
        <>
          <div
            className="absolute -top-24 left-[8%] w-[36%] h-[145%] pointer-events-none animate-sunbeam z-[4]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,244,196,0.34) 0%, rgba(255,232,160,0.08) 65%, rgba(255,232,160,0) 100%)',
            }}
          />
          <div
            className="absolute -top-24 left-[50%] w-[24%] h-[135%] pointer-events-none animate-sunbeam z-[4]"
            style={{
              animationDelay: '-6s',
              background:
                'linear-gradient(180deg, rgba(255,248,214,0.22) 0%, rgba(255,236,174,0.05) 60%, rgba(255,236,174,0) 100%)',
            }}
          />
        </>
      )}

      {isHush && (
        <div
          className="absolute inset-0 pointer-events-none animate-hush-drift z-[4]"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(92,68,148,0.34) 0%, rgba(18,16,38,0.64) 65%, rgba(10,8,20,0.84) 100%)',
          }}
        />
      )}

      {isRunes && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-[4]">
          <div
            className="w-[460px] h-[460px] md:w-[560px] md:h-[560px] rounded-full border border-[#f5d57a]/45 animate-slow-spin opacity-60"
            style={{
              position: 'absolute',
              top: '44%',
              left: '50%',
              boxShadow: '0 0 60px rgba(246,204,104,0.28), inset 0 0 40px rgba(246,204,104,0.14)',
              background:
                'radial-gradient(circle, rgba(255,228,150,0.16) 0%, rgba(255,212,112,0.02) 60%, transparent 72%)',
            }}
          />
        </div>
      )}

      {/* Drifting motes / rising lanterns */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[4]">
        {motes.map((m, i) => {
          const isLantern = beat.ambience === 'lanterns';
          const color = isHush
            ? '#b99cff'
            : isLantern
            ? '#ffcf6b'
            : isRunes
            ? '#ffe794'
            : '#fff5c4';
          return (
            <span
              key={`${beat.ambience}-${i}`}
              className={`absolute rounded-full ${
                isLantern || isRunes ? 'animate-lantern-rise' : 'animate-pollen'
              }`}
              style={
                {
                  left: m.left,
                  top: m.top,
                  width: isLantern ? m.size + 2 : m.size,
                  height: isLantern ? m.size + 3 : m.size,
                  backgroundColor: color,
                  opacity: 0.78,
                  boxShadow: `0 0 6px ${color}`,
                  '--dur': m.dur,
                  '--delay': m.delay,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>

      {/* Animated Cutout Actors with foreground parallax & active-speaker focus */}
      {beat.actors && (
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden z-[6] transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${(parallax.x * 14).toFixed(1)}px, ${(parallax.y * 5).toFixed(1)}px, 0)`,
          }}
        >
          {beat.actors.map((actor, i) => {
            const isSpeaking =
              actor.name.toLowerCase() === beat.speaker.toLowerCase() ||
              beat.speaker === 'Pip';
            return (
              <div
                key={`${idx}-${i}-${actor.src}`}
                className={`absolute transition-all duration-300 ${actor.className}`}
                style={{
                  opacity: isSpeaking ? 1 : 0.8,
                  transform: isSpeaking ? 'scale(1.03)' : 'scale(0.95)',
                }}
              >
                <div
                  className={`w-full h-full ${isSpeaking ? 'animate-actor-speak' : 'animate-actor-in'}`}
                  style={{ animationDelay: `${actor.delayMs ?? 0}ms` }}
                >
                  <img
                    src={actor.src}
                    alt={actor.alt}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-contain ${actor.animClass}`}
                    style={{
                      filter:
                        actor.tint === 'shadow'
                          ? 'drop-shadow(0 0 28px rgba(132,96,214,0.86))'
                          : isSpeaking
                          ? 'drop-shadow(0 14px 28px rgba(255,222,138,0.52))'
                          : 'drop-shadow(0 12px 20px rgba(18,12,6,0.5)) brightness(0.92)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Soft cinematic bottom scrim so art stays 80% unobstructed */}
      <div
        className="absolute inset-0 pointer-events-none z-[7]"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,10,6,0.52) 0%, transparent 24%, transparent 56%, rgba(12,9,6,0.84) 84%, rgba(10,7,4,0.96) 100%)',
        }}
      />

      {/* Floating Act Title Card on act switch */}
      <div
        key={`act-${actBannerKey}-${beat.act}`}
        className="absolute top-[11%] inset-x-0 z-20 flex flex-col items-center pointer-events-none animate-act-banner"
      >
        <div className="flex items-center gap-4 px-6">
          <span className="h-px w-12 md:w-20 bg-gradient-to-r from-transparent to-[#e9c164]/85" />
          <div className="text-center">
            <div className="text-[11px] tracking-[0.28em] uppercase font-medium text-[#f6d98a] brass-text-shadow">
              {beat.act}
            </div>
            <div className="font-display text-2xl md:text-3xl font-bold text-[#fffaf0] brass-text-shadow">
              {beat.actSubtitle}
            </div>
          </div>
          <span className="h-px w-12 md:w-20 bg-gradient-to-l from-transparent to-[#e9c164]/85" />
        </div>
      </div>

      {/* Main Cinema Overlay */}
      <div className="relative z-10 h-full flex flex-col justify-between px-6 md:px-10 py-[5.5%]">
        {/* Quiet Top Bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#f6dca0] brass-text-shadow">
              {beat.act} · {beat.actSubtitle}
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#fffaf0] brass-text-shadow mt-0.5 leading-tight">
              {beat.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                sound.unlock();
                setAutoPlay((p) => !p);
              }}
              className={`py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors brass-text-shadow ${
                autoPlay ? 'text-[#ffe082]' : 'text-[#f3e6ca]/80 hover:text-[#ffe082]'
              }`}
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>Cinema</span>
            </button>
            <button
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="w-8 h-8 rounded-full bg-[#1a130c]/55 hover:bg-[#1a130c]/80 border border-[#e6c373]/35 flex items-center justify-center text-[#f3e6ca] hover:text-[#ffe082]"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => {
                sound.unlock();
                sound.playClick();
                onDone();
              }}
              className="py-1.5 pl-1 text-xs font-semibold text-[#f3e6ca]/75 hover:text-[#ffe082] brass-text-shadow"
            >
              End
            </button>
          </div>
        </div>

        {/* Sleek Ghibli Film-Subtitle Stage (replaces giant opaque parchment wall) */}
        <div
          onClick={advance}
          className="max-w-4xl w-full mx-auto cursor-pointer animate-dialogue-pop"
        >
          <div className="flex items-end gap-4 md:gap-5">
            {/* Circular brass-rimmed portrait medallion */}
            <div className="relative shrink-0 hidden sm:block">
              <img
                src={beat.portrait}
                alt={beat.speaker}
                referrerPolicy="no-referrer"
                className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-[#e8c166] shadow-[0_6px_22px_rgba(0,0,0,0.65)] bg-[#281e14]"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-lg md:text-xl font-bold text-[#ffe394] brass-text-shadow">
                  {beat.speaker}
                </span>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#e8d6b3]/80 brass-text-shadow">
                  {beat.role}
                </span>
              </div>

              <p className="mt-1 text-[16px] md:text-[19px] font-medium text-[#fff9ec] leading-snug brass-text-shadow min-h-[2.8rem]">
                {beat.text.slice(0, revealedCount)}
              </p>

              {/* Hairline auto-advance film progress */}
              <div className="mt-3 flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                <div className="flex-1 h-[2px] bg-white/20 overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#f0c55b] transition-all duration-75"
                    style={{
                      width: `${
                        autoPlay && fullyRevealed && !isLast
                          ? Math.round(autoProgress * 100)
                          : Math.round(((idx + 1) / PROLOGUE_BEATS.length) * 100)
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
                    {idx + 1}/{PROLOGUE_BEATS.length}
                  </span>
                  {isLast && fullyRevealed && onEnterChapter1 ? (
                    <button
                      onClick={() => {
                        sound.unlock();
                        sound.playVictory();
                        onEnterChapter1();
                      }}
                      className="rpg-plate-gold rounded-lg px-4 py-1.5 text-xs font-bold whitespace-nowrap"
                    >
                      Begin Ch. 1: Meadow
                    </button>
                  ) : (
                    <button
                      onClick={advance}
                      className="rpg-plate-gold rounded-lg px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>{!fullyRevealed ? 'All' : isLast ? 'Open Map' : 'Next'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
