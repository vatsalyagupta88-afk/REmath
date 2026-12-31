import React, { useEffect, useState } from 'react';
import { getSkillNode } from '../../data/skillGraph';
import { answersEqual } from '../../engine/mathEngine';
import type { LearnerState, PlayableNodeId, TopicContent } from '../../types/curriculum';
import { WidgetHost } from '../WidgetHost';
import { MathFormula } from '../ui/MathFormula';
import { Highlight } from '../ui/Highlight';

interface SandboxBlockProps {
  nodeId: PlayableNodeId;
  content: TopicContent;
  learnerState: LearnerState | null;
}

export const SandboxBlock: React.FC<SandboxBlockProps> = ({ nodeId, content, learnerState }) => {
  const node = getSkillNode(nodeId);
  const presets = node.sandboxPresets ?? [];
  const [presetIdx, setPresetIdx] = useState(0);
  const [rustyInput, setRustyInput] = useState('');
  const [rustySubmitted, setRustySubmitted] = useState(false);

  useEffect(() => {
    setPresetIdx(0);
    setRustyInput('');
    setRustySubmitted(false);
  }, [nodeId]);

  const activePayload = presets[presetIdx]?.payload ?? content.tryFirstPuzzle.widgetPayload;
  const rustyCorrect = rustySubmitted && answersEqual(rustyInput, content.tryFirstPuzzle.expectedAnswer);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="block-2" className="editorial-card p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">
          Explore Visually
        </h2>

        {presets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {presets.map((preset, i) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPresetIdx(i)}
                className={`hit-target rounded-lg px-3 py-1 math-num text-xs font-semibold border cursor-pointer transition-colors ${
                  i === presetIdx
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {learnerState === 'fast' && (
        <div className="rounded-xl border border-[var(--color-success)]/35 bg-[var(--color-success-soft)] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[var(--ink-primary)]">
            {content.fastTrackSummary}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => jumpTo('block-4')} className="rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold cursor-pointer">
              Traps
            </button>
            <button type="button" onClick={() => jumpTo('block-5')} className="rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold cursor-pointer">
              Challenge Drills
            </button>
            <button type="button" onClick={() => jumpTo('block-6')} className="rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-semibold cursor-pointer">
              Verify
            </button>
          </div>
        </div>
      )}

      {learnerState === 'zero' && (
        <p className="text-sm text-[var(--ink-secondary)]">{content.zeroWarmupNote}</p>
      )}

      {learnerState === 'rusty' && (
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm text-[var(--ink-secondary)]">{content.tryFirstPuzzle.prompt}</div>
              <MathFormula tex={content.tryFirstPuzzle.expressionTex} className="text-lg font-bold text-[var(--ink-primary)] mt-1" />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (rustyInput.trim()) setRustySubmitted(true);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={rustyInput}
                onChange={(e) => {
                  setRustyInput(e.target.value);
                  setRustySubmitted(false);
                }}
                placeholder={content.tryFirstPuzzle.placeholder}
                className="hit-target w-32 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 math-num text-sm"
              />
              <Highlight variant="button" type="submit">Test</Highlight>
            </form>
          </div>

          {rustySubmitted && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className={`rounded-lg border p-3 text-xs ${
                rustyCorrect
                  ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)]'
                  : 'border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)]'
              }`}>
                <div className="font-semibold text-[var(--ink-primary)]">
                  Your answer: <span className="math-num">{rustyInput}</span>
                </div>
                <p className="mt-1 text-[var(--ink-secondary)]">
                  {rustyCorrect
                    ? '✓ Sharp instinct.'
                    : rustyInput.trim() === content.tryFirstPuzzle.commonTrapValue
                    ? `⚠ ${content.tryFirstPuzzle.commonTrapNote}`
                    : 'Compare with the visual insight on the right.'}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 text-xs">
                <div className="font-semibold text-[var(--color-success)]">
                  ✓ Exact result: <span className="math-num">{content.tryFirstPuzzle.expectedAnswer}</span>
                </div>
                <p className="mt-1 text-[var(--ink-secondary)]">{content.tryFirstPuzzle.correctInsight}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <WidgetHost widgetId={node.widgetId} mode="sandbox" payload={activePayload} />
    </section>
  );
};
