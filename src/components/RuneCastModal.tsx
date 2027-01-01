import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Sparkles, Wand2, X } from 'lucide-react';
import {
  matchRuneStroke,
  RUNE_TEMPLATES,
  RuneId,
  RuneMatchResult,
  RunePoint,
} from '../game/runeLogic';
import { sound } from '../game/audio';
import { CornerFiligree } from './Icons';

interface RuneCastModalProps {
  runeId: RuneId;
  title?: string;
  subtitle?: string;
  allowSwitchRunes?: RuneId[];
  onCastSuccess: (runeId: RuneId, result: RuneMatchResult) => void;
  onClose: () => void;
}

const CANVAS_SIZE = 320;

export function RuneCastModal({
  runeId: initialRuneId,
  title,
  subtitle,
  allowSwitchRunes,
  onCastSuccess,
  onClose,
}: RuneCastModalProps) {
  const [activeRuneId, setActiveRuneId] = useState<RuneId>(initialRuneId);
  const [showGuide, setShowGuide] = useState(true);
  const [matchResult, setMatchResult] = useState<RuneMatchResult | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<RunePoint[]>([]);
  const sparksRef = useRef<{ x: number; y: number; vx: number; vy: number; life: number }[]>([]);
  const completedRef = useRef(false);

  const tpl = RUNE_TEMPLATES[activeRuneId];

  // Clear strokes when switching runes
  const resetStroke = () => {
    pointsRef.current = [];
    sparksRef.current = [];
    completedRef.current = false;
    setMatchResult(null);
  };

  useEffect(() => {
    setActiveRuneId(initialRuneId);
    resetStroke();
  }, [initialRuneId]);

  // Animated parchment/chalk rune canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Subtle concentric Nazcaän compass rings
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 210, 128, 0.2)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, 134, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, 118, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Faint chalk template guide
      if (showGuide && tpl.points.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 224, 146, 0.34)';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([8, 10]);
        ctx.beginPath();
        tpl.points.forEach((p, idx) => {
          const px = (p.x / 100) * CANVAS_SIZE;
          const py = (p.y / 100) * CANVAS_SIZE;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Starting glowing dot cue
        const start = tpl.points[0];
        const sx = (start.x / 100) * CANVAS_SIZE;
        const sy = (start.y / 100) * CANVAS_SIZE;
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffe594';
        ctx.shadowColor = tpl.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Player's glowing stylus ink trace
      const pts = pointsRef.current;
      if (pts.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = tpl.color;
        ctx.shadowColor = tpl.color;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 9;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();

        // Bright white-gold core
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff9df';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.restore();
      }

      // Trailing golden wand sparks
      sparksRef.current = sparksRef.current.filter((s) => s.life > 0.02);
      for (const s of sparksRef.current) {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.032;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = '#fff2be';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.8 * s.life + 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [tpl, showGuide]);

  const toCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): RunePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const spawnSparks = (pt: RunePoint, count = 2) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 1.9;
      sparksRef.current.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.5,
        life: 0.75 + Math.random() * 0.35,
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (completedRef.current) return;
    sound.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toCanvasPoint(e);
    pointsRef.current = [pt];
    setMatchResult(null);
    setIsDrawing(true);
    spawnSparks(pt, 4);
    sound.playVoiceBlip(640);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || completedRef.current) return;
    const pt = toCanvasPoint(e);
    const prev = pointsRef.current[pointsRef.current.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 3) {
      pointsRef.current.push(pt);
      spawnSparks(pt, 2);
    }
  };

  const evaluateStroke = () => {
    const result = matchRuneStroke(pointsRef.current, activeRuneId);
    setMatchResult(result);
    if (result.passed) {
      completedRef.current = true;
      if (result.grade === 'BRILLIANT') {
        sound.playMiracle();
      } else {
        sound.playSpell(
          activeRuneId === 'fireball' || activeRuneId === 'mornstar'
            ? 'sun'
            : activeRuneId === 'frost_shard'
            ? 'moon'
            : activeRuneId === 'astra'
            ? 'star'
            : 'neutral'
        );
      }
      window.setTimeout(() => onCastSuccess(activeRuneId, result), 520);
    } else {
      sound.playClick();
    }
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    evaluateStroke();
  };

  const handleQuickCast = () => {
    sound.unlock();
    const res: RuneMatchResult = { score: 85, grade: 'CAST', passed: true };
    completedRef.current = true;
    setMatchResult(res);
    sound.playSpell('star');
    window.setTimeout(() => onCastSuccess(activeRuneId, res), 340);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#120d08]/84 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Trace ${tpl.name} Rune`}
    >
      <div className="relative w-full max-w-lg storybook-panel rounded-2xl p-5 md:p-6 flex flex-col items-center text-center">
        <CornerFiligree className="absolute top-2.5 left-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipX className="absolute top-2.5 right-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipY className="absolute bottom-2.5 left-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipX flipY className="absolute bottom-2.5 right-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />

        <button
          onClick={onClose}
          aria-label="Close rune drawer"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-[#ede1c6] hover:bg-[#e1d1af] border border-[#8a6a3b]/35 flex items-center justify-center text-[#2b221a]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c6421]">
          <Wand2 className="w-3.5 h-3.5" />
          <span>{title ?? 'Draw the Spell Rune'}</span>
        </div>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[#2b221a] mt-0.5">
          {tpl.name}
        </h2>
        <p className="text-xs text-[#594b3a] mt-1 max-w-sm">
          {subtitle ?? tpl.hint}
        </p>

        {/* Optional spell selector strip when drawing freely in battle */}
        {allowSwitchRunes && allowSwitchRunes.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            {allowSwitchRunes.map((rid) => {
              const r = RUNE_TEMPLATES[rid];
              const active = rid === activeRuneId;
              return (
                <button
                  key={rid}
                  onClick={() => {
                    sound.playClick();
                    setActiveRuneId(rid);
                    resetStroke();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    active
                      ? 'bg-[#2a1d12] text-[#ffe59e] border-[#d6a145]'
                      : 'bg-[#fffaf0] text-[#5c4c3a] border-[#8a6a3b]/30 hover:bg-[#efe3c8]'
                  }`}
                >
                  {r.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Interactive DS-style magic drawing slate */}
        <div className="relative mt-4 rounded-full p-2.5 bg-[#2d1f14] border-2 border-[#d4a148] shadow-[inset_0_0_30px_rgba(255,212,110,0.22),0_14px_30px_rgba(24,14,6,0.45)]">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-[260px] h-[260px] sm:w-[290px] sm:h-[290px] rounded-full touch-none cursor-crosshair block"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, #3a2a1d 0%, #241910 72%, #181009 100%)',
            }}
          />

          {/* Match result badge */}
          {matchResult && (
            <div
              className={`absolute inset-x-4 bottom-4 py-1.5 px-3 rounded-full text-xs font-bold shadow-lg border flex items-center justify-center gap-1.5 ${
                matchResult.grade === 'BRILLIANT'
                  ? 'bg-[#e6ad3a] text-[#241606] border-[#fff5cb]'
                  : matchResult.passed
                  ? 'bg-[#2e5538] text-[#f2fff5] border-[#8fd69e]'
                  : 'bg-[#6e2f28] text-[#fff0ee] border-[#e6988e]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {matchResult.passed
                ? `${matchResult.grade}! (${matchResult.score}% match)`
                : `Try again (${matchResult.score}%) — follow the golden guide!`}
            </div>
          )}
        </div>

        <p className="mt-2.5 text-[11px] text-[#6d5c46]">
          Drag with your <strong>mouse</strong> or <strong>finger</strong> in one smooth stroke starting at the glowing dot.
        </p>

        {/* Tactile control row */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => {
              sound.playClick();
              setShowGuide((g) => !g);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#fffaf0] hover:bg-[#efe4ca] border border-[#8a6a3b]/35 text-xs font-semibold text-[#2b221a] flex items-center gap-1.5"
          >
            {showGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showGuide ? 'Hide Guide' : 'Show Guide'}</span>
          </button>
          <button
            onClick={() => {
              sound.playClick();
              resetStroke();
            }}
            className="px-3 py-1.5 rounded-lg bg-[#fffaf0] hover:bg-[#efe4ca] border border-[#8a6a3b]/35 text-xs font-semibold text-[#2b221a] flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            onClick={handleQuickCast}
            className="px-3.5 py-1.5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#f8fff9] text-xs font-semibold flex items-center gap-1.5"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Quick Cast</span>
          </button>
        </div>
      </div>
    </div>
  );
}
