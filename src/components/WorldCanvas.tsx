import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, X, Volume2, VolumeX } from 'lucide-react';
import { sound } from '../game/audio';
import { OakhavenProgress } from '../game/types';
import {
  ActorState,
  CameraState,
  createActor,
  stepActor,
  stepCompanion,
  updateCamera,
  nearestInteractable,
  isNpcNear,
  MoveInput,
  Vec2,
  Facing,
  CAMERA_MIN_ZOOM,
  CAMERA_MAX_ZOOM,
  Viewport,
} from '../game/world/worldEngine';
import {
  HEARTHVALE_AREA,
  buildHearthvaleColliders,
} from '../game/world/oakhavenLevel';
import {
  PX_PER_UNIT,
  makeGroundTexture,
  paintGround,
  paintPaths,
  paintWater,
  drawTree,
  drawProp,
  drawBuilding,
  drawCharacter,
  drawCompanionCreature,
  seededRandom,
} from '../game/world/worldPaint';

interface WorldCanvasProps {
  progress: OakhavenProgress;
  onUpdateProgress: (patch: Partial<OakhavenProgress>) => void;
  onClose: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
}

type Dialogue =
  | { kind: 'npc'; npcId: string; name: string; lineIndex: number }
  | { kind: 'bell' }
  | { kind: 'signpost' }
  | { kind: 'well' }
  | { kind: 'flowers' }
  | { kind: 'complete' }
  | null;

const NPC_COLORS: Record<string, { coat: string; trim: string; hair: string; skin: string }> = {
  elder: { coat: '#7a6a8e', trim: '#d9c8a8', hair: '#e8e2d4', skin: '#e8c19e' },
  merchant: { coat: '#b8763e', trim: '#f0e0b0', hair: '#6e4a2c', skin: '#e2b28e' },
  child: { coat: '#4e8ca8', trim: '#f0d890', hair: '#c88a3e', skin: '#f0c8a2' },
  farmer: { coat: '#6a8a4e', trim: '#d8c8a0', hair: '#4a3a28', skin: '#d8b088' },
  guard: { coat: '#8a4a3e', trim: '#d8d0c0', hair: '#3a2e24', skin: '#c8a078' },
  herbalist: { coat: '#5e8a72', trim: '#f0e8c8', hair: '#8a6a3e', skin: '#e8c8a8' },
};

const PLAYER_COLORS = { coat: '#3e6ea8', trim: '#e8c874', hair: '#8a5a2e', skin: '#f0c8a2' };

export function WorldCanvas({
  progress,
  onUpdateProgress,
  onClose,
  muted,
  onToggleMute,
}: WorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef(new Set<string>());
  const moveTargetRef = useRef<Vec2 | null>(null);
  const playerRef = useRef<ActorState>(createActor(HEARTHVALE_AREA.playerStart.x, HEARTHVALE_AREA.playerStart.z));
  const companionRef = useRef<ActorState>(
    createActor(HEARTHVALE_AREA.companionStart.x, HEARTHVALE_AREA.companionStart.z)
  );
  const cameraRef = useRef<CameraState>({ x: HEARTHVALE_AREA.playerStart.x, z: HEARTHVALE_AREA.playerStart.z });
  const zoomRef = useRef(1.05);
  const dialogueRef = useRef<Dialogue>(null);
  const progressRef = useRef(progress);
  const camHideRef = useRef(false);

  const [dialogue, setDialogue] = useState<Dialogue>(null);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [showObjective, setShowObjective] = useState(true);
  const [zoomUi, setZoomUi] = useState(1.05);
  const [showControls, setShowControls] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setShowControls(false), 9000);
    return () => window.clearTimeout(t);
  }, []);

  const colliders = useMemo(buildHearthvaleColliders, []);
  progressRef.current = progress;

  const objective = useMemo(() => {
    if (progress.oldBellRung) {
      return { title: 'A morning returned', detail: 'The valley has heard its bell again.' };
    }
    if (progress.elderMaraMet) {
      return { title: 'Ring the old bell', detail: 'Cross the bridge and climb to the tower.' };
    }
    return { title: 'Find Elder Mara', detail: 'Follow the lane into the village.' };
  }, [progress.elderMaraMet, progress.oldBellRung]);

  const openDialogue = useCallback((d: Dialogue) => {
    dialogueRef.current = d;
    setDialogue(d);
    moveTargetRef.current = null;
    keysRef.current.clear();
  }, []);

  const closeDialogue = useCallback(() => {
    dialogueRef.current = null;
    setDialogue(null);
  }, []);

  const interact = useCallback(() => {
    if (dialogueRef.current) {
      const d = dialogueRef.current;
      if (d.kind === 'npc') {
        const npc = HEARTHVALE_AREA.npcs.find((n) => n.id === d.npcId);
        if (!npc) return closeDialogue();
        if (d.lineIndex + 1 < npc.lines.length) {
          const next = { ...d, lineIndex: d.lineIndex + 1 };
          dialogueRef.current = next;
          setDialogue(next);
          if (!progressRef.current.elderMaraMet && d.npcId === 'elder_mara') {
            onUpdateProgress({ elderMaraMet: true });
          }
        } else {
          if (d.npcId === 'elder_mara' && !progressRef.current.elderMaraMet) {
            onUpdateProgress({ elderMaraMet: true });
          }
          closeDialogue();
        }
        return;
      }
      closeDialogue();
      return;
    }

    const player = playerRef.current;
    // NPC conversation
    for (const npc of HEARTHVALE_AREA.npcs) {
      if (isNpcNear(player, npc)) {
        sound.playClick();
        openDialogue({ kind: 'npc', npcId: npc.id, name: npc.name, lineIndex: 0 });
        if (npc.id === 'elder_mara' && npc.lines.length === 1) {
          onUpdateProgress({ elderMaraMet: true });
        }
        return;
      }
    }
    // Interactables
    const near = nearestInteractable(player, HEARTHVALE_AREA.interactables);
    if (!near) return;
    if (near === 'bell') {
      if (progressRef.current.elderMaraMet && !progressRef.current.oldBellRung) {
        sound.playVictory();
        onUpdateProgress({ oldBellRung: true });
        openDialogue({ kind: 'bell' });
      } else if (progressRef.current.oldBellRung) {
        openDialogue({ kind: 'complete' });
      } else {
        openDialogue({ kind: 'signpost' });
      }
      return;
    }
    if (near === 'flowerpatch') {
      sound.playHeal();
      onUpdateProgress({ foundMoonpetals: true });
      openDialogue({ kind: 'flowers' });
      return;
    }
    if (near === 'signpost') {
      sound.playPageTurn();
      onUpdateProgress({ readSignpost: true });
      openDialogue({ kind: 'signpost' });
      return;
    }
    if (near === 'well') {
      sound.playGlorm(true);
      onUpdateProgress({ madeWellWish: true });
      openDialogue({ kind: 'well' });
    }
  }, [openDialogue, closeDialogue, onUpdateProgress]);

  // Input
  useEffect(() => {
    const moveKeys = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (moveKeys.includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        moveTargetRef.current = null;
      } else if (k === 'shift') {
        keysRef.current.add('shift');
      } else if (k === 'e' || k === 'enter') {
        e.preventDefault();
        interact();
      } else if (k === 'escape') {
        if (dialogueRef.current) closeDialogue();
        else onClose();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => keysRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [interact, closeDialogue, onClose]);

  // Main loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const groundPattern = ctx.createPattern(makeGroundTexture(HEARTHVALE_AREA), 'repeat');

    let raf = 0;
    let last = performance.now();
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = wrap.clientWidth * dpr;
      canvas.height = wrap.clientHeight * dpr;
      canvas.style.width = `${wrap.clientWidth}px`;
      canvas.style.height = `${wrap.clientHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = canvas.width / dpr;
      const vh = canvas.height / dpr;
      const viewport: Viewport = { width: vw / PX_PER_UNIT / zoomRef.current, height: vh / PX_PER_UNIT / zoomRef.current };

      const activeDialogue = dialogueRef.current;
      const keys = keysRef.current;
      const input: MoveInput = {
        up: !activeDialogue && (keys.has('w') || keys.has('arrowup')),
        down: !activeDialogue && (keys.has('s') || keys.has('arrowdown')),
        left: !activeDialogue && (keys.has('a') || keys.has('arrowleft')),
        right: !activeDialogue && (keys.has('d') || keys.has('arrowright')),
        running: keys.has('shift'),
        moveTarget: activeDialogue ? null : moveTargetRef.current,
      };

      playerRef.current = stepActor(playerRef.current, input, colliders, HEARTHVALE_AREA.bounds, dt);
      if (input.moveTarget) {
        const remaining = Math.hypot(
          input.moveTarget.x - playerRef.current.x,
          input.moveTarget.z - playerRef.current.z
        );
        if (remaining < 0.3) moveTargetRef.current = null;
      }
      companionRef.current = stepCompanion(companionRef.current, playerRef.current, colliders, HEARTHVALE_AREA.bounds, dt);
      cameraRef.current = updateCamera(
        cameraRef.current,
        playerRef.current,
        viewport,
        HEARTHVALE_AREA.bounds,
        zoomRef.current,
        dt
      );

      // render
      ctx.save();
      ctx.scale(dpr, dpr);
      paintGround(ctx, HEARTHVALE_AREA, groundPattern!, cameraRef.current.x, cameraRef.current.z, vw, vh, zoomRef.current, HEARTHVALE_AREA.bounds);
      paintPaths(ctx, HEARTHVALE_AREA, cameraRef.current.x, cameraRef.current.z, vw, vh, zoomRef.current);
      paintWater(ctx, HEARTHVALE_AREA, cameraRef.current.x, cameraRef.current.z, vw, vh, zoomRef.current, now);

      const toScreen = (wx: number, wz: number): [number, number] => [
        (wx - cameraRef.current.x) * PX_PER_UNIT * zoomRef.current + vw / 2,
        (wz - cameraRef.current.z) * PX_PER_UNIT * zoomRef.current + vh / 2,
      ];

      type RenderItem = { z: number; draw: () => void };
      const items: RenderItem[] = [];

      // bridge (flat, under actors)
      const bridgeScreen = toScreen(14, -2);
      items.push({
        z: -2.05,
        draw: () => {
          ctx.save();
          ctx.fillStyle = '#8a6a44';
          ctx.fillRect(bridgeScreen[0] - 1.9 * PX_PER_UNIT, bridgeScreen[1] - 0.5 * PX_PER_UNIT, 3.8 * PX_PER_UNIT, 1.6 * PX_PER_UNIT);
          ctx.fillStyle = '#a8845a';
          for (let i = 0; i < 5; i += 1) {
            ctx.fillRect(bridgeScreen[0] - 1.8 * PX_PER_UNIT + i * 0.72 * PX_PER_UNIT, bridgeScreen[1] - 0.4 * PX_PER_UNIT, 0.6 * PX_PER_UNIT, 1.4 * PX_PER_UNIT);
          }
          // rails
          ctx.fillStyle = '#6b4a2f';
          ctx.fillRect(bridgeScreen[0] - 1.9 * PX_PER_UNIT, bridgeScreen[1] - 0.62 * PX_PER_UNIT, 3.8 * PX_PER_UNIT, 0.14 * PX_PER_UNIT);
          ctx.fillRect(bridgeScreen[0] - 1.9 * PX_PER_UNIT, bridgeScreen[1] + 1.0 * PX_PER_UNIT, 3.8 * PX_PER_UNIT, 0.14 * PX_PER_UNIT);
          ctx.restore();
        },
      });

      for (const p of HEARTHVALE_AREA.props) {
        const [sx, sy] = toScreen(p.x, p.z);
        const sc = (p.scale ?? 1) * zoomRef.current;
        items.push({
          z: p.z,
          draw: () => {
            if (p.kind === 'tree' || p.kind === 'pine') {
              drawTree(ctx, sx, sy, sc, p.kind === 'pine', Math.round(p.x * 31 + p.z * 17));
            } else {
              drawProp(ctx, p.kind, sx, sy, sc, Math.round(p.x * 31 + p.z * 17), HEARTHVALE_AREA.ground.accent);
            }
          },
        });
      }

      for (const b of HEARTHVALE_AREA.buildings) {
        const [sx, sy] = toScreen(b.x, b.z);
        items.push({
          z: b.z,
          draw: () =>
            drawBuilding(ctx, b.kind, sx, sy, b.width * PX_PER_UNIT * zoomRef.current, b.height * PX_PER_UNIT * zoomRef.current, {
              palette: b.palette,
              time: now,
            }),
        });
      }

      for (const it of HEARTHVALE_AREA.interactables) {
        const [sx, sy] = toScreen(it.x, it.z);
        if (it.kind === 'bell') {
          items.push({
            z: it.z,
            draw: () => {
              const rung = progressRef.current.oldBellRung;
              // bell swings gently after being rung
              const swing = rung ? Math.sin(now * 0.003) * 0.12 : 0;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(swing);
              ctx.fillStyle = '#c69b45';
              ctx.beginPath();
              ctx.moveTo(-10, -14);
              ctx.quadraticCurveTo(-12, 6, -14, 12);
              ctx.lineTo(14, 12);
              ctx.quadraticCurveTo(12, 6, 10, -14);
              ctx.quadraticCurveTo(10, -20, 0, -20);
              ctx.quadraticCurveTo(-10, -20, -10, -14);
              ctx.fill();
              ctx.fillStyle = '#a87d33';
              ctx.fillRect(-16, 12, 32, 5);
              ctx.restore();
            },
          });
        } else if (it.kind === 'signpost') {
          items.push({
            z: it.z,
            draw: () => {
              drawProp(ctx, 'lamp', sx, sy, 0.001, 1, []);
              ctx.fillStyle = '#8a6a44';
              ctx.fillRect(sx - 2, sy - 26, 4, 26);
              ctx.fillStyle = '#c8a878';
              ctx.save();
              ctx.translate(sx, sy - 26);
              ctx.rotate(-0.06);
              ctx.fillRect(-16, -8, 32, 13);
              ctx.restore();
              ctx.strokeStyle = '#7a5c38';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(sx - 10, sy - 30);
              ctx.lineTo(sx + 8, sy - 30);
              ctx.moveTo(sx - 10, sy - 26);
              ctx.lineTo(sx + 4, sy - 26);
              ctx.stroke();
            },
          });
        } else if (it.kind === 'flowerpatch') {
          items.push({
            z: it.z - 0.1,
            draw: () => {
              const found = progressRef.current.foundMoonpetals;
              for (let i = 0; i < 9; i += 1) {
                const rand = seededRandom(i * 7 + 3);
                const fx = sx + (rand() - 0.5) * 40;
                const fy = sy + (rand() - 0.5) * 22;
                ctx.fillStyle = found ? '#d8e4f0' : '#f0e8f8';
                for (let p = 0; p < 5; p += 1) {
                  const ang = (p / 5) * Math.PI * 2 + now * 0.0004;
                  ctx.beginPath();
                  ctx.ellipse(fx + Math.cos(ang) * 4, fy + Math.sin(ang) * 4 - 6, 3, 3, 0, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.fillStyle = '#e8c84c';
                ctx.beginPath();
                ctx.ellipse(fx, fy - 6, 2.4, 2.4, 0, 0, Math.PI * 2);
                ctx.fill();
              }
            },
          });
        }
        // well drawn as prop below
      }

      // the well prop is drawn from the props list via id lookup
      const wellProp = HEARTHVALE_AREA.props.find((p) => p.kind === 'well');

      // NPCs
      for (const npc of HEARTHVALE_AREA.npcs) {
        const [sx, sy] = toScreen(npc.x, npc.z);
        const colors = NPC_COLORS[npc.palette];
        items.push({
          z: npc.z,
          draw: () => {
            drawCharacter(ctx, {
              x: sx,
              y: sy,
              facing: npc.facing,
              animPhase: now * 0.001,
              moving: false,
              running: false,
              scale: zoomRef.current * 1.02,
              coat: colors.coat,
              trim: colors.trim,
              hair: colors.hair,
              skin: colors.skin,
            });
          },
        });
      }

      // companion + player
      const comp = companionRef.current;
      const [cx, cy] = toScreen(comp.x, comp.z);
      items.push({
        z: comp.z,
        draw: () =>
          drawCompanionCreature(ctx, cx, cy, comp.facing, comp.animPhase, comp.speed > 0.1, zoomRef.current * 1.15),
      });
      const pl = playerRef.current;
      const [px, py] = toScreen(pl.x, pl.z);
      items.push({
        z: pl.z,
        draw: () =>
          drawCharacter(ctx, {
            x: px,
            y: py,
            facing: pl.facing,
            animPhase: pl.animPhase,
            moving: pl.speed > 0.1,
            running: pl.running,
            scale: zoomRef.current * 1.05,
            coat: PLAYER_COLORS.coat,
            trim: PLAYER_COLORS.trim,
            hair: PLAYER_COLORS.hair,
            skin: PLAYER_COLORS.skin,
          }),
      });

      items.sort((a, b) => a.z - b.z);
      for (const item of items) item.draw();

      // interaction prompt bubble above the nearest target
      void wellProp;

      ctx.restore();

      // update prompt state at low frequency
      if (!camHideRef.current) {
        window.requestAnimationFrame(() => {
          const nearNpc = HEARTHVALE_AREA.npcs.find((n) => isNpcNear(playerRef.current, n));
          const nearIt = nearestInteractable(playerRef.current, HEARTHVALE_AREA.interactables);
          const label = nearNpc
            ? `Talk to ${nearNpc.name}`
            : nearIt
            ? HEARTHVALE_AREA.interactables.find((i) => i.id === nearIt)?.label ?? null
            : null;
          setPrompt((prev) => (prev !== label ? label : prev));
        });
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [colliders]);

  // Pointer / click-to-move
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dialogueRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left - rect.width / 2) / (PX_PER_UNIT * zoomRef.current)) + cameraRef.current.x;
    const wz = ((e.clientY - rect.top - rect.height / 2) / (PX_PER_UNIT * zoomRef.current)) + cameraRef.current.z;
    moveTargetRef.current = { x: wx, z: wz };
  };

  // Virtual joystick state for mobile
  const [joyActive, setJoyActive] = useState(false);
  const joyRef = useRef<{ id: number; cx: number; cy: number } | null>(null);
  const [joyVec, setJoyVec] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleJoyStart = (e: React.PointerEvent) => {
    e.preventDefault();
    setJoyActive(true);
    joyRef.current = { id: e.pointerId, cx: e.clientX, cy: e.clientY };
  };
  const handleJoyMove = (e: React.PointerEvent) => {
    if (!joyRef.current || joyRef.current.id !== e.pointerId) return;
    const dx = e.clientX - joyRef.current.cx;
    const dy = e.clientY - joyRef.current.cy;
    const len = Math.hypot(dx, dy);
    const max = 42;
    const v = len > max ? { x: (dx / len) * max, y: (dy / len) * max } : { x: dx, y: dy };
    setJoyVec(v);
    keysRef.current.delete('w');
    keysRef.current.delete('a');
    keysRef.current.delete('s');
    keysRef.current.delete('d');
    if (v.y < -12) keysRef.current.add('w');
    if (v.y > 12) keysRef.current.add('s');
    if (v.x < -12) keysRef.current.add('a');
    if (v.x > 12) keysRef.current.add('d');
  };
  const handleJoyEnd = () => {
    setJoyActive(false);
    setJoyVec({ x: 0, y: 0 });
    ['w', 'a', 's', 'd'].forEach((k) => keysRef.current.delete(k));
    joyRef.current = null;
  };

  const setSprint = (on: boolean) => {
    if (on) keysRef.current.add('shift');
    else keysRef.current.delete('shift');
  };

  const dialogueData = (() => {
    if (!dialogue) return null;
    if (dialogue.kind === 'npc') {
      const npc = HEARTHVALE_AREA.npcs.find((n) => n.id === dialogue.npcId);
      return npc ? { speaker: npc.name, text: npc.lines[dialogue.lineIndex].text } : null;
    }
    if (dialogue.kind === 'bell') {
      return {
        speaker: 'The Old Bell',
        text: 'The bell wakes with a deep golden tone that rolls across the valley. Somewhere below, voices lift in wonder — the mist begins to thin.',
      };
    }
    if (dialogue.kind === 'signpost') {
      return {
        speaker: 'Weathered Signpost',
        text: '"Hearthvale — east to the Old Bell Tower." Someone has scratched beneath it: "the bees miss the moonpetals."',
      };
    }
    if (dialogue.kind === 'well') {
      return {
        speaker: 'Village Well',
        text: 'You drop a petal into the dark water. Far below, a soft glimmer answers — a small glorm of luck.',
      };
    }
    if (dialogue.kind === 'flowers') {
      return {
        speaker: 'Moonpetal Patch',
        text: 'You gather a handful of moonpetals. The bees hum happily around your sleeves.',
      };
    }
    if (dialogue.kind === 'complete') {
      return {
        speaker: 'The Old Bell',
        text: 'The bell hums softly, still ringing with the morning. The valley feels awake and glad.',
      };
    }
    return null;
  })();

  const camHide = dialogueData !== null;
  camHideRef.current = camHide;

  const currentNpcLineCount = (() => {
    if (dialogue?.kind !== 'npc') return { index: 0, total: 0 };
    const npc = HEARTHVALE_AREA.npcs.find((n) => n.id === dialogue.npcId);
    return { index: dialogue.lineIndex, total: npc ? npc.lines.length : 0 };
  })();

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden select-none bg-[#7db05e]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        onPointerDown={handlePointerDown}
        aria-label="Hearthvale Lane, a painted valley village"
      />

      {/* Objective card */}
      <div className="absolute left-3 top-3 z-20 max-w-[70vw] sm:left-5 sm:top-5">
        <div className="rounded-2xl border border-white/40 bg-[#20372e]/78 px-4 py-3 shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f1dca6]">
            <Compass className="h-3.5 w-3.5" />
            {HEARTHVALE_AREA.name}
          </div>
          <div className="mt-0.5 font-display text-base font-semibold text-[#fff9e9] sm:text-lg">
            {objective.title}
          </div>
          <div className="text-[11px] text-[#f6f0df]/75">{objective.detail}</div>
        </div>
      </div>

      {/* Top-right controls */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-2 sm:right-5 sm:top-5">
        {onToggleMute && (
          <button
            onClick={onToggleMute}
            className="rounded-full border border-white/35 bg-[#20372e]/78 p-2 text-[#fff9e9] shadow transition hover:bg-[#2c4a3c]"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        )}
        <button
          onClick={onClose}
          className="rounded-full border border-white/35 bg-[#20372e]/78 p-2 text-[#fff9e9] shadow transition hover:bg-[#2c4a3c]"
          aria-label="Return to the map"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Zoom controls */}
      <div className="absolute right-3 top-14 z-20 flex flex-col gap-1 sm:right-5 sm:top-16">
        <button
          onClick={() => {
            zoomRef.current = Math.min(CAMERA_MAX_ZOOM, zoomRef.current + 0.15);
            setZoomUi(zoomRef.current);
          }}
          className="rounded-lg border border-white/35 bg-[#20372e]/78 px-2 py-1 text-xs text-[#fff9e9] shadow hover:bg-[#2c4a3c]"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          onClick={() => {
            zoomRef.current = Math.max(CAMERA_MIN_ZOOM, zoomRef.current - 0.15);
            setZoomUi(zoomRef.current);
          }}
          className="rounded-lg border border-white/35 bg-[#20372e]/78 px-2 py-1 text-xs text-[#fff9e9] shadow hover:bg-[#2c4a3c]"
          aria-label="Zoom out"
        >
          −
        </button>
      </div>

      {/* Interaction prompt */}
      {prompt && !dialogue && (
        <div className="pointer-events-none absolute bottom-24 left-1/2 z-20 -translate-x-1/2 sm:bottom-16">
          <div className="rounded-full border border-white/40 bg-[#1e3230]/85 px-4 py-1.5 text-xs font-medium text-[#fff9e9] shadow">
            <span className="mr-1.5 rounded bg-[#f1dca6] px-1.5 py-0.5 font-bold text-[#20372e]">E</span>
            {prompt}
          </div>
        </div>
      )}

      {/* Exit zone hint */}
      {HEARTHVALE_AREA.exitZone && Math.hypot(playerRef.current.x - HEARTHVALE_AREA.exitZone.x, playerRef.current.z - HEARTHVALE_AREA.exitZone.z) < 2 && (
        <button
          onClick={onClose}
          className="absolute bottom-36 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#2e5538] px-4 py-2 text-xs font-semibold text-[#faf6ec] shadow"
        >
          Return to the World Map
        </button>
      )}

      {/* Mobile joystick */}
      <div className="absolute bottom-6 left-5 z-20 sm:left-8">
        <div
          onPointerDown={handleJoyStart}
          onPointerMove={handleJoyMove}
          onPointerUp={handleJoyEnd}
          onPointerCancel={handleJoyEnd}
          className={`relative h-24 w-24 touch-none rounded-full border-2 border-white/40 bg-[#20372e]/50 backdrop-blur-sm transition ${joyActive ? 'scale-105' : ''}`}
          aria-label="Movement controls"
        >
          <div
            className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff9e9]/85 shadow"
            style={{ transform: `translate(calc(-50% + ${joyVec.x}px), calc(-50% + ${joyVec.y}px))` }}
          />
        </div>
      </div>

      {/* Sprint + interact buttons for mobile */}
      <div className="absolute bottom-8 right-5 z-20 flex flex-col items-end gap-3 sm:right-8">
        <button
          onPointerDown={() => setSprint(true)}
          onPointerUp={() => setSprint(false)}
          onPointerLeave={() => setSprint(false)}
          className="h-14 w-14 touch-none rounded-full border-2 border-white/40 bg-[#20372e]/60 text-xs font-bold text-[#fff9e9] backdrop-blur-sm"
          aria-label="Sprint"
        >
          RUN
        </button>
        <button
          onClick={interact}
          className="h-16 w-16 rounded-full border-2 border-[#f1dca6]/70 bg-[#b8842e]/85 text-sm font-bold text-white shadow"
          aria-label="Interact"
        >
          E
        </button>
      </div>

      {/* Controls hint (fades after a few seconds) */}
      {showControls && !dialogueData && (
        <div className="pointer-events-none absolute bottom-6 right-5 z-10 hidden rounded-xl border border-white/30 bg-[#1e3230]/70 px-4 py-3 text-[11px] leading-relaxed text-[#fff9e9]/90 shadow backdrop-blur-sm sm:right-8 sm:block">
          <div><b>WASD / Arrows</b> move · <b>Shift</b> run</div>
          <div><b>Click</b> to walk there · <b>E</b> interact</div>
          <div>Your familiar follows you — visit Elder Mara by the well.</div>
        </div>
      )}

      {/* Dialogue box */}
      {dialogueData && (
        <div className="absolute inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-4 sm:px-6 sm:pb-6">
          <div className="w-full max-w-xl rounded-2xl border border-[#e5d5ab]/50 bg-[#fdf6e4]/96 p-4 shadow-2xl sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a97828]">
                  {dialogueData.speaker}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#2b221a]">{dialogueData.text}</p>
                {dialogue?.kind === 'npc' && currentNpcLineCount.total > 1 && (
                  <div className="mt-1.5 text-[10px] text-[#7b6343]">
                    {currentNpcLineCount.index + 1} / {currentNpcLineCount.total}
                  </div>
                )}
              </div>
              <button
                onClick={() => (dialogue?.kind === 'npc' ? interact() : closeDialogue())}
                className="shrink-0 rounded-lg bg-[#2e5538] px-3 py-1.5 text-xs font-semibold text-[#faf6ec] transition hover:bg-[#3a6b47]"
              >
                {dialogue?.kind === 'npc' && currentNpcLineCount.index + 1 < currentNpcLineCount.total
                  ? 'Next'
                  : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
