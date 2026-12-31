import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { getSkillNode } from '../../data/skillGraph';
import type { PlayableNodeId, TopicContent } from '../../types/curriculum';
import type { WidgetTimelineAPI } from '../../widgets/types';
import { WidgetHost } from '../WidgetHost';
import { MathFormula } from '../ui/MathFormula';
import { StatusBadge } from '../ui/StatusBadge';

interface DerivationBlockProps {
  nodeId: PlayableNodeId;
  content: TopicContent;
  derivationCompleted: boolean;
  onCompleteDerivation: () => void;
}

export const DerivationBlock: React.FC<DerivationBlockProps> = ({
  nodeId,
  content,
  derivationCompleted,
  onCompleteDerivation,
}) => {
  const node = getSkillNode(nodeId);
  const steps = content.derivationSteps;
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const timelineRef = useRef<WidgetTimelineAPI | null>(null);

  useEffect(() => {
    setActiveStep(0);
    setProgress(0);
  }, [nodeId]);

  const applyProgress = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    setProgress(clamped);
    timelineRef.current?.setProgress(clamped);
    const matchedIdx =
      clamped < 0.4 ? 0 : clamped < 0.8 ? Math.min(1, steps.length - 1) : steps.length - 1;
    setActiveStep(matchedIdx);
    if (clamped >= 0.95 && !derivationCompleted) {
      onCompleteDerivation();
    }
  };

  const handleTapStep = (index: number) => {
    setActiveStep(index);
    const targetP = steps[index].progress;
    applyProgress(targetP);
    if (index === steps.length - 1 && !derivationCompleted) {
      onCompleteDerivation();
    }
  };

  return (
    <section id="block-3" className="editorial-card p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">
          Why It Works
        </h2>
        {derivationCompleted ? (
          <StatusBadge status="mastered" label="Shortcuts unlocked" />
        ) : (
          <span className="text-xs text-[var(--ink-muted)]">Step 3 unlocks shortcuts</span>
        )}
      </div>

      <WidgetHost
        widgetId={node.widgetId}
        mode="derivation"
        payload={content.derivationPayload}
        onTimelineReady={(api) => {
          timelineRef.current = api;
          api.setProgress(progress);
        }}
      />

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <span>Scrub derivation</span>
          <span className="math-num font-semibold text-[var(--color-accent)]">{Math.round(progress * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(progress * 100)}
          onChange={(e) => applyProgress(Number(e.target.value) / 100)}
          className="timeline-scrubber"
          aria-label="Scrub derivation animation timeline"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {steps.map((step, i) => {
          const active = i === activeStep;
          const reached = i <= activeStep || derivationCompleted;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => handleTapStep(i)}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer flex flex-col gap-2 ${
                active
                  ? 'border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)]/55'
                  : reached
                  ? 'border-[var(--color-success)]/35 bg-[var(--surface-card)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]/60 hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="math-num text-xs font-bold text-[var(--ink-muted)]">
                  0{i + 1}
                </span>
                {reached && !active && <Check className="h-3.5 w-3.5 text-[var(--color-success)]" />}
              </div>
              <div className="text-sm font-semibold text-[var(--ink-primary)] leading-snug">
                {step.title}
              </div>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{step.body}</p>
              <div className="pt-1 mt-auto">
                <MathFormula tex={step.tex} className="text-sm font-semibold text-[var(--ink-primary)]" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
