import { useRef, useState } from 'react';
import { Flame, Sparkles, X } from 'lucide-react';
import { sound } from '../game/audio';
import { CornerFiligree } from './Icons';

interface CauldronStirModalProps {
  outputName: string;
  outputColor: string;
  ingredientLabels: string[];
  onComplete: () => void;
  onClose: () => void;
}

export function CauldronStirModal({
  outputName,
  outputColor,
  ingredientLabels,
  onComplete,
  onClose,
}: CauldronStirModalProps) {
  const [progress, setProgress] = useState(0); // 0..100
  const [spoonAngle, setSpoonAngle] = useState(0);
  const [done, setDone] = useState(false);

  const draggingRef = useRef(false);
  const lastAngleRef = useRef<number | null>(null);
  const lastPopRef = useRef(0);
  const doneRef = useRef(false);

  const finishBrew = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    setProgress(100);
    sound.playMiracle();
    window.setTimeout(() => onComplete(), 520);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (doneRef.current) return;
    sound.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    lastAngleRef.current = Math.atan2(e.clientY - cy, e.clientX - cx);
    setSpoonAngle(lastAngleRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || doneRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
    setSpoonAngle(angle);

    if (lastAngleRef.current !== null) {
      let delta = angle - lastAngleRef.current;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      const abs = Math.abs(delta);
      if (abs > 0.02 && abs < 1.2) {
        const now = performance.now();
        if (now - lastPopRef.current > 190) {
          lastPopRef.current = now;
          sound.playVoiceBlip(380 + (progress / 100) * 320);
        }
        setProgress((prev) => {
          const next = Math.min(100, prev + abs * 10.5);
          if (next >= 100) {
            window.setTimeout(finishBrew, 40);
          }
          return next;
        });
      }
    }
    lastAngleRef.current = angle;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    lastAngleRef.current = null;
  };

  const ringCircumference = 2 * Math.PI * 108;
  const strokeDashoffset = ringCircumference * (1 - progress / 100);

  return (
    <div
      className="fixed inset-0 z-[75] bg-[#120d08]/84 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Stir Alchemy Cauldron"
    >
      <div className="relative w-full max-w-md storybook-panel rounded-2xl p-6 flex flex-col items-center text-center">
        <CornerFiligree className="absolute top-2.5 left-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipX className="absolute top-2.5 right-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipY className="absolute bottom-2.5 left-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
        <CornerFiligree flipX flipY className="absolute bottom-2.5 right-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />

        <button
          onClick={onClose}
          aria-label="Close cauldron"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-[#ede1c6] hover:bg-[#e1d1af] border border-[#8a6a3b]/35 flex items-center justify-center text-[#2b221a]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c6421]">
          <Flame className="w-3.5 h-3.5" />
          <span>Genie of the Pot</span>
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2b221a] mt-0.5 leading-snug">
          Stir to Brew {outputName}
        </h2>
        <p className="text-xs text-[#594b3a] mt-1">
          Swirl your <strong>mouse</strong> or <strong>finger</strong> in circles inside the brass pot!
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          {ingredientLabels.map((lbl) => (
            <span
              key={lbl}
              className="px-2 py-0.5 rounded-md bg-[#efe3c6] border border-[#8a6a3b]/30 text-[11px] font-semibold text-[#473726]"
            >
              {lbl}
            </span>
          ))}
        </div>

        {/* Interactive circular brass cauldron pad */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mt-5 w-60 h-60 rounded-full touch-none cursor-grab active:cursor-grabbing flex items-center justify-center select-none"
          style={{
            background: 'radial-gradient(circle, #3d2817 0%, #24170c 72%, #170e07 100%)',
            boxShadow: 'inset 0 0 28px rgba(255,204,96,0.22), 0 12px 26px rgba(18,12,6,0.45)',
          }}
        >
          <svg viewBox="0 0 240 240" className="absolute inset-0 w-full h-full pointer-events-none">
            <circle cx="120" cy="120" r="108" fill="none" stroke="rgba(224,180,92,0.25)" strokeWidth="8" />
            <circle
              cx="120"
              cy="120"
              r="108"
              fill="none"
              stroke={done ? '#ffd866' : outputColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 120 120)"
            />
          </svg>

          {/* Swirling broth center */}
          <div
            className="w-40 h-40 rounded-full flex items-center justify-center transition-transform duration-150 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 42% 38%, #fff4cf 0%, ${outputColor} 45%, #2e1d10 92%)`,
              boxShadow: `0 0 ${16 + progress * 0.35}px ${outputColor}`,
              transform: `rotate(${(progress * 4.5).toFixed(1)}deg) scale(${done ? 1.06 : 1})`,
            }}
          >
            <div className="font-display text-2xl font-bold text-[#2b1a0c] bg-[#fff8e6]/88 px-3 py-1 rounded-full tabular-nums">
              {done ? 'Done!' : `${Math.round(progress)}%`}
            </div>
          </div>

          {/* Orbiting wooden ladle handle knob */}
          <div
            className="absolute w-7 h-7 rounded-full bg-[#f5e1b0] border-2 border-[#6e4722] shadow-lg pointer-events-none"
            style={{
              left: `${120 + Math.cos(spoonAngle) * 76}px`,
              top: `${120 + Math.sin(spoonAngle) * 76}px`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>

        <button
          onClick={finishBrew}
          className="mt-5 px-5 py-2 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#f7fff9] text-xs font-semibold flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{done ? 'Complete!' : 'Quick Brew'}</span>
        </button>
      </div>
    </div>
  );
}
