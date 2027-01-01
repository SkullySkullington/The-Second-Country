import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Heart, Sparkles, X } from 'lucide-react';
import { ASSETS } from '../game/data';
import { TUTORIAL_GUIDES, TutorialDiagramKind, TutorialId } from '../game/tutorials';
import { sound } from '../game/audio';
import { CornerFiligree } from './Icons';

interface PipGuideOverlayProps {
  tutorialId: TutorialId;
  onClose: () => void;
  onOpenCompanionGuide?: () => void;
}

export function SignTriangleDiagram({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-xl bg-[#f2e6ca] border border-[#9c7840]/45 ${
        compact ? 'p-3' : 'p-4'
      } flex flex-col items-center`}
    >
      <svg
        viewBox="0 0 260 176"
        className={compact ? 'w-full max-w-[235px] h-auto' : 'w-full max-w-[270px] h-auto'}
        role="img"
        aria-label="Sun beats Moon, Moon beats Star, Star beats Sun; Planet stands balanced"
      >
        <defs>
          <marker id="nnk-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#7a5624" />
          </marker>
        </defs>

        {/* Triangle connecting arrows */}
        <path
          d="M 148 44 Q 186 72 199 114"
          fill="none"
          stroke="#7a5624"
          strokeWidth="2.2"
          markerEnd="url(#nnk-arrow)"
        />
        <path
          d="M 176 144 Q 130 156 84 144"
          fill="none"
          stroke="#7a5624"
          strokeWidth="2.2"
          markerEnd="url(#nnk-arrow)"
        />
        <path
          d="M 61 114 Q 74 72 112 44"
          fill="none"
          stroke="#7a5624"
          strokeWidth="2.2"
          markerEnd="url(#nnk-arrow)"
        />

        {/* Sun Node */}
        <circle cx="130" cy="30" r="24" fill="#c85c27" stroke="#4d2612" strokeWidth="2.2" />
        <circle cx="130" cy="30" r="9" fill="#ffe49e" />
        <text x="130" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4f2912">
          SUN
        </text>

        {/* Moon Node */}
        <circle cx="212" cy="134" r="24" fill="#2f6c94" stroke="#163952" strokeWidth="2.2" />
        <path d="M216 123 A10 10 0 1 0 216 145 A8 8 0 1 1 216 123 Z" fill="#e6f4ff" />
        <text x="212" y="169" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1b435c">
          MOON
        </text>

        {/* Star Node */}
        <circle cx="48" cy="134" r="24" fill="#6e4e96" stroke="#36214f" strokeWidth="2.2" />
        <path
          d="M48 121 L51.4 130 L61 130.6 L53.6 136.8 L56 146 L48 140.8 L40 146 L42.4 136.8 L35 130.6 L44.6 130 Z"
          fill="#f4e6ff"
        />
        <text x="48" y="169" textAnchor="middle" fontSize="11" fontWeight="700" fill="#3f2a59">
          STAR
        </text>

        {/* Balanced Planet Node in center */}
        <circle cx="130" cy="108" r="19" fill="#2f8272" stroke="#18473e" strokeWidth="2" />
        <ellipse
          cx="130"
          cy="108"
          rx="25"
          ry="6"
          fill="none"
          stroke="#d8f5ec"
          strokeWidth="1.8"
          transform="rotate(-14 130 108)"
        />
        <text x="130" y="136" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d5449">
          PLANET (Even)
        </text>

        {/* Small relationship labels */}
        <text x="190" y="74" fontSize="9" fontWeight="600" fill="#6a481a">
          beats
        </text>
        <text x="130" y="163" textAnchor="middle" fontSize="9" fontWeight="600" fill="#6a481a">
          beats
        </text>
        <text x="52" y="74" fontSize="9" fontWeight="600" fill="#6a481a">
          beats
        </text>
      </svg>
      <div className="text-[11px] text-[#594832] mt-1 text-center leading-snug">
        Matching signs boost damage by <strong>+45%</strong> · Rare <strong>Double Signs</strong> hit harder.
      </div>
    </div>
  );
}

export function HeartFlowDiagram({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-xl bg-[#f2e6ca] border border-[#9c7840]/45 ${
        compact ? 'p-3' : 'p-4'
      } space-y-2.5`}
    >
      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a5d22] text-center">
        How the Heart Locket Works
      </div>
      <div className="grid grid-cols-3 gap-2 text-center items-start">
        <div className="flex flex-col items-center">
          <div className="w-9 h-9 rounded-full bg-[#b54531] text-[#fff6e6] flex items-center justify-center border border-[#612316] shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="font-display text-xs font-bold text-[#2b221a] mt-1">1. Spot the Hush</div>
          <p className="text-[10px] text-[#5d4c37] leading-tight mt-0.5">
            Find villagers missing Courage, Kindness, or Hope.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div className="w-9 h-9 rounded-full bg-[#2f6c94] text-[#eef8ff] flex items-center justify-center border border-[#1a3e57] shadow-sm">
            <Compass className="w-4 h-4" />
          </div>
          <div className="font-display text-xs font-bold text-[#2b221a] mt-1">2. Take Heart</div>
          <p className="text-[10px] text-[#5d4c37] leading-tight mt-0.5">
            Borrow spare warmth from a generous neighbor.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div className="w-9 h-9 rounded-full bg-[#2e5538] text-[#eefcf0] flex items-center justify-center border border-[#1a3621] shadow-sm">
            <Heart className="w-4 h-4" />
          </div>
          <div className="font-display text-xs font-bold text-[#2b221a] mt-1">3. Give Heart</div>
          <p className="text-[10px] text-[#5d4c37] leading-tight mt-0.5">
            Restore them—and wake new roads &amp; craft halls.
          </p>
        </div>
      </div>
    </div>
  );
}

function renderDiagram(kind?: TutorialDiagramKind) {
  if (kind === 'sign_triangle') return <SignTriangleDiagram compact />;
  if (kind === 'heart_flow') return <HeartFlowDiagram compact />;
  return null;
}

export function PipGuideOverlay({
  tutorialId,
  onClose,
  onOpenCompanionGuide,
}: PipGuideOverlayProps) {
  const guide = TUTORIAL_GUIDES[tutorialId];
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
  }, [tutorialId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        sound.playClick();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIdx((i) => Math.min(guide.steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (stepIdx < guide.steps.length - 1) {
          sound.playPageTurn();
          setStepIdx((i) => i + 1);
        } else {
          sound.playClick();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guide.steps.length, onClose, stepIdx]);

  const step = guide.steps[stepIdx] ?? guide.steps[0];
  const isLast = stepIdx >= guide.steps.length - 1;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#140e09]/78 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Pip's Field Guide: ${guide.title}`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl bg-[#3d2817] p-2.5 shadow-[0_28px_72px_rgba(0,0,0,0.72)] border-2 border-[#c8963e]/75 animate-page-in"
      >
        <div className="relative rounded-xl bg-[#f7efd9] text-[#2b221a] border border-[#b88b41]/60 overflow-hidden">
          <div className="absolute inset-0 paper-grain opacity-75 pointer-events-none" />
          <CornerFiligree className="absolute top-2 left-2 w-4 h-4 text-[#a87828]/70 pointer-events-none" />
          <CornerFiligree flipX className="absolute top-2 right-2 w-4 h-4 text-[#a87828]/70 pointer-events-none" />
          <CornerFiligree flipY className="absolute bottom-2 left-2 w-4 h-4 text-[#a87828]/70 pointer-events-none" />
          <CornerFiligree flipX flipY className="absolute bottom-2 right-2 w-4 h-4 text-[#a87828]/70 pointer-events-none" />

          {/* Header */}
          <div className="relative z-10 px-6 pt-5 pb-3 border-b border-[#8a6a3b]/25 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={ASSETS.portraitPip}
                alt="Pip, Lantern Steward"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border-2 border-[#b58739] shadow-sm shrink-0 bg-[#2a1d12]"
              />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8c6421]">
                  Pip&apos;s Field Guide · {guide.chapterTag}
                </div>
                <h2 className="font-display text-xl md:text-2xl font-bold text-[#2b221a] leading-tight">
                  {guide.title}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              aria-label="Close Field Guide"
              className="w-8 h-8 rounded-lg border border-[#8a6a3b]/35 bg-[#fffaf0] hover:bg-[#e8dab8] flex items-center justify-center text-[#3a2c1c] shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="relative z-10 px-6 py-4 space-y-4">
            <p className="text-xs italic text-[#5b4831] leading-relaxed border-l-2 border-[#c8963e] pl-3">
              &ldquo;{guide.pipIntro}&rdquo;
            </p>

            {/* Diagram shown on step 0 or when it fits cleanly */}
            {guide.diagram && guide.diagram !== 'none' && stepIdx === 0 && (
              <div>{renderDiagram(guide.diagram)}</div>
            )}

            {/* Active Step Card */}
            <div className="rounded-xl bg-[#fffaf0] border border-[#9e7a42]/40 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#8c6421] tabular-nums">
                <span>
                  Step {stepIdx + 1} of {guide.steps.length}
                </span>
                {step.controlHint && (
                  <span className="text-[#2e5538]">{step.controlHint}</span>
                )}
              </div>
              <h3 className="font-display text-lg font-bold text-[#2b221a] mt-1">
                {step.heading}
              </h3>
              <p className="text-sm text-[#4a3c2d] leading-relaxed mt-1">
                {step.body}
              </p>
            </div>

            {/* Quiet Pro Tip line */}
            <div className="text-[11px] text-[#5e4c36] flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#b8842e] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#2b221a]">Pip&apos;s Tip:</strong> {guide.proTip}
              </span>
            </div>
          </div>

          {/* Footer Navigation */}
          <div className="relative z-10 px-6 py-3.5 bg-[#efe3c6] border-t border-[#8a6a3b]/25 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-label="Step progress">
                {guide.steps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      sound.playPageTurn();
                      setStepIdx(i);
                    }}
                    aria-label={`Go to step ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === stepIdx
                        ? 'w-6 bg-[#b54531]'
                        : 'w-2 bg-[#9c7f53]/45 hover:bg-[#9c7f53]'
                    }`}
                  />
                ))}
              </div>
              {onOpenCompanionGuide && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playPageTurn();
                    onOpenCompanionGuide();
                  }}
                  className="text-[11px] font-semibold text-[#6e5226] hover:text-[#2b221a] underline underline-offset-2"
                >
                  All Guides in Book
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => {
                  sound.playPageTurn();
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                className="px-3 py-1.5 rounded-lg border border-[#8a6a3b]/35 bg-[#fffaf0] hover:bg-[#e7d8b5] disabled:opacity-40 text-xs font-semibold text-[#2b221a] inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Back
              </button>

              {isLast ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  className="px-5 py-1.5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#faf6ec] text-xs font-bold shadow-sm transition-colors"
                >
                  Got It!
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sound.playPageTurn();
                    setStepIdx((i) => Math.min(guide.steps.length - 1, i + 1));
                  }}
                  className="px-4 py-1.5 rounded-lg bg-[#b54531] hover:bg-[#c9533d] text-[#fff8ee] text-xs font-bold inline-flex items-center gap-1 shadow-sm transition-colors"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
