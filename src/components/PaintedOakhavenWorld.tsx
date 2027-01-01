import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BellRing, Compass, Sparkles, X } from 'lucide-react';
import { ASSETS } from '../game/data';
import { sound } from '../game/audio';
import { OakhavenProgress } from '../game/types';
import { canRingOakhavenBell } from '../game/world/oakhavenQuest';

interface PaintedOakhavenWorldProps {
  progress: OakhavenProgress;
  onUpdateProgress: (patch: Partial<OakhavenProgress>) => void;
  onClose: () => void;
}

interface Point {
  x: number;
  y: number;
}

type DirectionKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'w' | 'a' | 's' | 'd';
type Conversation = 'keeper' | 'bell' | 'complete' | null;

const PLAYER_START: Point = { x: 48, y: 83 };
const KEEPER_POINT: Point = { x: 29, y: 77 };
const BELL_POINT: Point = { x: 82, y: 64 };
const MOVE_SPEED = 245;
const WORLD_BOUNDS = { minX: 5, maxX: 95, minY: 57, maxY: 89 };

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function distanceInPixels(a: Point, b: Point, width: number, height: number): number {
  return Math.hypot((a.x - b.x) * width / 100, (a.y - b.y) * height / 100);
}

export function PaintedOakhavenWorld({
  progress,
  onUpdateProgress,
  onClose,
}: PaintedOakhavenWorldProps) {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef(new Set<string>());
  const targetRef = useRef<Point | null>(null);
  const playerRef = useRef<Point>(PLAYER_START);
  const companionRef = useRef<Point>({ x: PLAYER_START.x - 5, y: PLAYER_START.y + 2 });
  const facingRef = useRef(1);
  const [player, setPlayer] = useState<Point>(PLAYER_START);
  const [companion, setCompanion] = useState<Point>(companionRef.current);
  const [facing, setFacing] = useState(1);
  const [moving, setMoving] = useState(false);
  const [nearKeeper, setNearKeeper] = useState(false);
  const [nearBell, setNearBell] = useState(false);
  const [conversation, setConversation] = useState<Conversation>(null);

  const activePoint = progress.elderMaraMet ? BELL_POINT : KEEPER_POINT;
  const canRingBell = canRingOakhavenBell(progress);

  const setMoveKey = useCallback((key: string, pressed: boolean) => {
    const normalized = key.length === 1 ? key.toLowerCase() : key;
    if (pressed) keysRef.current.add(normalized);
    else keysRef.current.delete(normalized);
    if (pressed) targetRef.current = null;
  }, []);

  const moveToPointer = useCallback((clientX: number, clientY: number) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const rect = scene.getBoundingClientRect();
    targetRef.current = {
      x: clamp(((clientX - rect.left) / rect.width) * 100, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX),
      y: clamp(((clientY - rect.top) / rect.height) * 100, WORLD_BOUNDS.minY, WORLD_BOUNDS.maxY),
    };
  }, []);

  const interact = useCallback(() => {
    if (nearKeeper && !progress.elderMaraMet) {
      sound.playPageTurn();
      onUpdateProgress({ elderMaraMet: true });
      setConversation('keeper');
      return;
    }
    if (nearBell && canRingBell) {
      sound.playVictory();
      onUpdateProgress({ oldBellRung: true });
      setConversation('bell');
      return;
    }
    if (nearKeeper && progress.elderMaraMet) {
      setConversation('keeper');
      return;
    }
    if (progress.oldBellRung) {
      setConversation('complete');
    }
  }, [nearKeeper, nearBell, canRingBell, progress.elderMaraMet, progress.oldBellRung, onUpdateProgress]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key.toLowerCase())) {
        event.preventDefault();
        setMoveKey(event.key, true);
      } else if (event.key === 'Shift') {
        setMoveKey('Shift', true);
      } else if (key.toLowerCase() === 'e' || key === 'Enter') {
        event.preventDefault();
        interact();
      } else if (key === 'Escape') {
        if (conversation) setConversation(null);
        else onClose();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => setMoveKey(event.key, false);
    const clearKeys = () => keysRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [setMoveKey, interact, conversation, onClose]);

  useEffect(() => {
    let frame = 0;
    let lastTime = 0;
    let lastUiUpdate = 0;

    const tick = (time: number) => {
      const scene = sceneRef.current;
      const rect = scene?.getBoundingClientRect();
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;

      if (rect && rect.width > 0 && rect.height > 0 && dt > 0 && !conversation) {
        const current = playerRef.current;
        const keys = keysRef.current;
        let dx = 0;
        let dy = 0;

        if (keys.has('ArrowLeft') || keys.has('a')) dx -= 1;
        if (keys.has('ArrowRight') || keys.has('d')) dx += 1;
        if (keys.has('ArrowUp') || keys.has('w')) dy -= 1;
        if (keys.has('ArrowDown') || keys.has('s')) dy += 1;

        if (dx !== 0 || dy !== 0) {
          targetRef.current = null;
        } else if (targetRef.current) {
          dx = (targetRef.current.x - current.x) * rect.width / 100;
          dy = (targetRef.current.y - current.y) * rect.height / 100;
        }

        let next = current;
        const magnitude = Math.hypot(dx, dy);
        let isMoving = false;
        if (magnitude > 0.5) {
          const step = Math.min(MOVE_SPEED * (keys.has('Shift') ? 1.6 : 1) * dt, magnitude);
          const pixelX = current.x * rect.width / 100 + dx / magnitude * step;
          const pixelY = current.y * rect.height / 100 + dy / magnitude * step;
          next = {
            x: clamp(pixelX / rect.width * 100, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX),
            y: clamp(pixelY / rect.height * 100, WORLD_BOUNDS.minY, WORLD_BOUNDS.maxY),
          };
          isMoving = distanceInPixels(current, next, rect.width, rect.height) > 0.2;
          if (Math.abs(dx) > 0.2) {
            facingRef.current = dx > 0 ? 1 : -1;
          }
          if (targetRef.current && magnitude <= step + 0.5) {
            targetRef.current = null;
          }
        }

        if (isMoving) {
          playerRef.current = next;
          setPlayer(next);
        }
        setMoving((previous) => previous !== isMoving ? isMoving : previous);
        setFacing((previous) => previous !== facingRef.current ? facingRef.current : previous);

        const follow = 1 - Math.exp(-5.5 * dt);
        const companionTarget = {
          x: clamp(next.x - facingRef.current * 5.2, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX),
          y: clamp(next.y + 1.5, WORLD_BOUNDS.minY, WORLD_BOUNDS.maxY),
        };
        const remainingCompanionDistance = distanceInPixels(
          companionRef.current,
          companionTarget,
          rect.width,
          rect.height
        );
        const companionNext = remainingCompanionDistance < 1.5
          ? companionTarget
          : {
              x: companionRef.current.x + (companionTarget.x - companionRef.current.x) * follow,
              y: companionRef.current.y + (companionTarget.y - companionRef.current.y) * follow,
            };
        const companionChanged =
          Math.abs(companionNext.x - companionRef.current.x) > 0.001 ||
          Math.abs(companionNext.y - companionRef.current.y) > 0.001;
        companionRef.current = companionNext;
        if (companionChanged) setCompanion(companionNext);

        if (time - lastUiUpdate > 90) {
          const keeperDistance = distanceInPixels(next, KEEPER_POINT, rect.width, rect.height);
          const bellDistance = distanceInPixels(next, BELL_POINT, rect.width, rect.height);
          setNearKeeper(keeperDistance < 100);
          setNearBell(bellDistance < 105);
          lastUiUpdate = time;
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [conversation]);

  const handleScenePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    if (event.button !== 0) return;
    moveToPointer(event.clientX, event.clientY);
  };

  const handleMarkerClick = (point: Point, isKeeper: boolean) => {
    const scene = sceneRef.current;
    const rect = scene?.getBoundingClientRect();
    if (!rect) return;
    const distance = distanceInPixels(playerRef.current, point, rect.width, rect.height);
    if (distance < 100) {
      if (isKeeper) {
        if (!progress.elderMaraMet) {
          sound.playPageTurn();
          onUpdateProgress({ elderMaraMet: true });
          setConversation('keeper');
        } else {
          setConversation('keeper');
        }
      } else if (canRingBell) {
        sound.playVictory();
        onUpdateProgress({ oldBellRung: true });
        setConversation('bell');
      } else if (progress.oldBellRung) {
        setConversation('complete');
      }
    } else {
      targetRef.current = point;
    }
  };

  const playerScale = 0.78 + ((player.y - WORLD_BOUNDS.minY) / (WORLD_BOUNDS.maxY - WORLD_BOUNDS.minY)) * 0.32;
  const companionScale = playerScale * 0.72;
  const objectiveTitle = progress.oldBellRung
    ? 'The valley has heard its bell'
    : progress.elderMaraMet
    ? 'Reach the old bell'
    : 'Find the valley keeper';
  const objectiveDetail = progress.oldBellRung
    ? 'Your first journey through the painted valley is complete.'
    : progress.elderMaraMet
    ? 'Follow the rising path toward the tower in the distance.'
    : 'Follow the path and speak with the keeper beside the meadow.';

  return (
    <main
      ref={sceneRef}
      onPointerDown={handleScenePointerDown}
      className="relative h-full w-full overflow-hidden select-none bg-[#dbe8d5] text-white"
      aria-label="Painted valley exploration"
    >
      <img
        src={ASSETS.ghibliStoryVista}
        alt="A hand-painted valley of green hills, a winding river, a village and a distant castle."
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(31,54,46,0.16) 0%, rgba(28,55,42,0.02) 42%, rgba(17,40,30,0.12) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[27%]"
        style={{ background: 'linear-gradient(180deg, rgba(29,53,38,0) 0%, rgba(25,45,32,0.18) 100%)' }}
      />

      <header className="absolute left-4 right-4 top-4 z-30 flex items-start justify-between gap-3 sm:left-6 sm:right-6 sm:top-6">
        <section className="max-w-[min(440px,70vw)] rounded-2xl border border-white/35 bg-[#20372e]/74 px-4 py-3 shadow-lg backdrop-blur-sm sm:px-5 sm:py-4">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f1dca6]">
            <Compass className="h-3.5 w-3.5" />
            Exploration
          </div>
          <h1 className="mt-1 font-display text-xl font-semibold leading-tight text-[#fff9e9] sm:text-2xl">
            The Painted Valley
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#f6f0df]/85 sm:text-sm">{objectiveTitle}</p>
          <p className="mt-1 hidden text-[11px] leading-relaxed text-[#f6f0df]/70 sm:block">{objectiveDetail}</p>
        </section>

        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/50 bg-[#20372e]/55 text-white shadow-md transition hover:bg-[#20372e]/85"
          aria-label="Return to map"
          title="Return to map"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {!progress.elderMaraMet && (
        <button
          type="button"
          onClick={() => handleMarkerClick(KEEPER_POINT, true)}
          className="absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center gap-1"
          style={{ left: '29%', top: '77%' }}
          aria-label="Approach the valley keeper"
        >
          <span className="rounded-full bg-[#fff5df]/90 px-2.5 py-1 text-[10px] font-semibold text-[#53422d] shadow">
            Valley keeper
          </span>
          <span className={`relative h-[78px] w-[78px] overflow-hidden rounded-full border-[3px] border-[#fff4d8] bg-[#f6e8cb] shadow-[0_8px_24px_rgba(23,39,28,0.34)] sm:h-[94px] sm:w-[94px] ${nearKeeper ? 'ring-4 ring-[#ffe59b]/80' : ''}`}>
            <img src={ASSETS.portraitElder} alt="" draggable={false} className="h-full w-full object-cover object-[50%_26%]" />
          </span>
          <span className="h-3 w-8 rounded-full bg-[#1c3227]/25 blur-[2px]" />
          {!progress.elderMaraMet && <span className="absolute -top-3 right-0 animate-pulse text-lg text-[#fff0a8]">✦</span>}
        </button>
      )}

      <button
        type="button"
        onClick={() => handleMarkerClick(BELL_POINT, false)}
        className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 ${progress.oldBellRung ? 'opacity-65' : ''}`}
        style={{ left: '82%', top: '64%' }}
        aria-label="Approach the old bell"
      >
        <span className="rounded-full bg-[#20372e]/72 px-2.5 py-1 text-[10px] font-semibold text-[#fff4d4] shadow">
          {progress.oldBellRung ? 'Bell answered' : 'Old bell'}
        </span>
        <span className={`flex h-12 w-12 items-center justify-center rounded-full border border-[#fff4d4]/80 bg-[#f5d987]/90 text-[#795526] shadow-[0_0_28px_rgba(255,218,127,0.75)] ${nearBell && canRingBell ? 'animate-pulse scale-110' : ''}`}>
          <BellRing className="h-6 w-6" />
        </span>
      </button>

      <div
        className="absolute z-20"
        style={{
          left: `${companion.x}%`,
          top: `${companion.y}%`,
          zIndex: Math.round(companion.y * 2) + 2,
          transform: `translate(-50%, -74%) scale(${companionScale}) scaleX(${facing})`,
        }}
      >
        <img
          src={ASSETS.cutPebblefin}
          alt="Floating fish familiar companion"
          draggable={false}
          className="w-[clamp(72px,9vw,126px)] animate-float-soft drop-shadow-[0_12px_8px_rgba(24,43,32,0.26)]"
        />
      </div>

      <div
        className="absolute z-20"
        style={{
          left: `${player.x}%`,
          top: `${player.y}%`,
          zIndex: Math.round(player.y * 2) + 3,
          transform: `translate(-50%, -82%) scale(${playerScale}) scaleX(${facing})`,
        }}
      >
        <img
          src={ASSETS.cutLinden}
          alt="The player character"
          draggable={false}
          className={`w-[clamp(118px,14vw,204px)] drop-shadow-[0_14px_8px_rgba(24,43,32,0.28)] ${moving ? 'animate-walk-bob' : 'animate-breathe'}`}
        />
        <span className="absolute -bottom-2 left-1/2 h-3 w-[52%] -translate-x-1/2 rounded-full bg-[#1e3428]/25 blur-[3px]" />
      </div>

      {targetRef.current && !conversation && (
        <div
          className="pointer-events-none absolute z-20 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#fff2b6] shadow-[0_0_18px_rgba(255,225,133,0.85)]"
          style={{ left: `${targetRef.current.x}%`, top: `${targetRef.current.y}%` }}
        >
          <span className="absolute inset-1 rounded-full bg-[#fff5c9]/55" />
        </div>
      )}

      {(nearKeeper && !progress.elderMaraMet) || (nearBell && canRingBell) ? (
        <button
          type="button"
          onClick={interact}
          className="absolute bottom-28 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#fff0c7]/70 bg-[#223b30]/90 px-5 py-2.5 text-sm font-semibold text-[#fff7e3] shadow-xl backdrop-blur-sm transition hover:bg-[#345442]"
        >
          Press E · {nearKeeper && !progress.elderMaraMet ? 'Speak with the keeper' : 'Ring the old bell'}
        </button>
      ) : null}

      <div className="absolute bottom-4 left-4 z-30 flex items-end gap-3 sm:bottom-6 sm:left-6">
        <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/35 bg-[#20372e]/60 p-2 shadow-lg backdrop-blur-sm sm:p-2.5">
          <span />
          <button type="button" onPointerDown={(e) => { e.preventDefault(); setMoveKey('ArrowUp', true); }} onPointerUp={() => setMoveKey('ArrowUp', false)} onPointerLeave={() => setMoveKey('ArrowUp', false)} onPointerCancel={() => setMoveKey('ArrowUp', false)} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/25 sm:h-10 sm:w-10" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
          <span />
          <button type="button" onPointerDown={(e) => { e.preventDefault(); setMoveKey('ArrowLeft', true); }} onPointerUp={() => setMoveKey('ArrowLeft', false)} onPointerLeave={() => setMoveKey('ArrowLeft', false)} onPointerCancel={() => setMoveKey('ArrowLeft', false)} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/25 sm:h-10 sm:w-10" aria-label="Move left"><ArrowLeft className="h-4 w-4" /></button>
          <button type="button" onPointerDown={(e) => { e.preventDefault(); setMoveKey('ArrowDown', true); }} onPointerUp={() => setMoveKey('ArrowDown', false)} onPointerLeave={() => setMoveKey('ArrowDown', false)} onPointerCancel={() => setMoveKey('ArrowDown', false)} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/25 sm:h-10 sm:w-10" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
          <button type="button" onPointerDown={(e) => { e.preventDefault(); setMoveKey('ArrowRight', true); }} onPointerUp={() => setMoveKey('ArrowRight', false)} onPointerLeave={() => setMoveKey('ArrowRight', false)} onPointerCancel={() => setMoveKey('ArrowRight', false)} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/25 sm:h-10 sm:w-10" aria-label="Move right"><ArrowRight className="h-4 w-4" /></button>
        </div>
        <button
          type="button"
          onPointerDown={(event) => { event.preventDefault(); setMoveKey('Shift', true); }}
          onPointerUp={() => setMoveKey('Shift', false)}
          onPointerLeave={() => setMoveKey('Shift', false)}
          onPointerCancel={() => setMoveKey('Shift', false)}
          className="flex h-10 items-center justify-center rounded-xl border border-white/35 bg-[#20372e]/65 px-3 text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm active:bg-[#4d684e] sm:h-11"
          aria-label="Hold to run"
        >
          Hold to Run
        </button>
        <div className="hidden rounded-xl border border-white/25 bg-[#20372e]/55 px-3 py-2 text-[11px] leading-relaxed text-white/85 shadow backdrop-blur-sm md:block">
          <div>WASD / Arrows · Move</div>
          <div>Shift / Hold Run · Sprint</div>
          <div>Click / tap · Walk to point</div>
          <div>E · Interact</div>
        </div>
      </div>

      <div className="absolute bottom-5 right-5 z-30 hidden items-center gap-2 rounded-full border border-white/30 bg-[#20372e]/55 px-3 py-2 text-[10px] font-medium text-white/85 shadow backdrop-blur-sm sm:flex">
        <Sparkles className="h-3.5 w-3.5 text-[#ffe5a1]" />
        Painted exploration prototype
      </div>

      {conversation && (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-[#12271f]/38 p-4 pb-6 sm:items-center sm:p-8">
          <section className="relative flex w-full max-w-2xl items-center gap-4 rounded-2xl border border-[#f1dbad]/65 bg-[#f8f0dc] p-4 text-[#3a3023] shadow-[0_22px_65px_rgba(12,24,17,0.42)] sm:gap-5 sm:p-6">
            {conversation === 'keeper' ? (
              <img src={ASSETS.portraitElder} alt="" className="hidden h-28 w-28 shrink-0 rounded-xl object-cover sm:block" />
            ) : (
              <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-xl bg-[#e8d8b7] text-[#89652d] sm:flex">
                <BellRing className="h-12 w-12" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8d7041]">
                {conversation === 'keeper' ? 'The Valley Keeper' : 'A Note Across the Valley'}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold sm:text-2xl">
                {conversation === 'keeper'
                  ? 'The path leads to the old bell.'
                  : conversation === 'bell'
                  ? 'The bell rings clear.'
                  : 'The valley remembers.'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5a4d3a]">
                {conversation === 'keeper'
                  ? 'A warm smile, a gentle point toward the distant tower. The next part of the journey lies along the rising path.'
                  : conversation === 'bell'
                  ? 'A bright note rolls across the river and rooftops. Sunlight catches in the valley, and the air feels new again.'
                  : 'The bell has answered. You can keep wandering, or return to the map whenever you are ready.'}
              </p>
              <button
                type="button"
                onClick={() => setConversation(null)}
                className="mt-4 rounded-lg bg-[#314e3d] px-5 py-2 text-sm font-semibold text-[#fff8e8] transition hover:bg-[#42664e]"
              >
                Continue
              </button>
            </div>
            <button type="button" onClick={() => setConversation(null)} className="absolute right-3 top-3 rounded-full p-1 text-[#76654d] hover:bg-[#e6d8bd]" aria-label="Close dialogue">
              <X className="h-4 w-4" />
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
