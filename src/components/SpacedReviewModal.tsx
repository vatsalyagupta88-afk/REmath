import React, { useMemo, useState } from 'react';
import { X, RefreshCw, Check } from 'lucide-react';
import { getSkillNode, isPlayableNode } from '../data/skillGraph';
import { answersEqual, generateSpacedTwistQuestion } from '../engine/mathEngine';
import type { NodeId, PlayableNodeId } from '../types/curriculum';
import { MathFormula } from './ui/MathFormula';
import { Highlight } from './ui/Highlight';
import { StatusBadge } from './ui/StatusBadge';

interface SpacedReviewModalProps {
  dueNodeIds: NodeId[];
  masteredNodeIds: NodeId[];
  onClose: () => void;
  onCompleteReview: (nodeId: PlayableNodeId) => void;
  onSimulateDue: () => void;
}

export const SpacedReviewModal: React.FC<SpacedReviewModalProps> = ({
  dueNodeIds,
  masteredNodeIds,
  onClose,
  onCompleteReview,
  onSimulateDue,
}) => {
  const activeNodeId = useMemo<PlayableNodeId | null>(() => {
    const firstDue = dueNodeIds.find(isPlayableNode);
    return firstDue ?? null;
  }, [dueNodeIds]);

  const [seed, setSeed] = useState(0);
  const question = useMemo(() => {
    if (!activeNodeId) return null;
    void seed;
    return generateSpacedTwistQuestion(activeNodeId);
  }, [activeNodeId, seed]);

  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question || !activeNodeId) return;
    if (answersEqual(answer, question.expectedAnswer)) {
      setFeedback('correct');
      onCompleteReview(activeNodeId);
    } else {
      setFeedback('wrong');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink-primary)]/40 p-4"
      onClick={onClose}
    >
      <div
        className="editorial-card max-w-lg w-full p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Spaced Return With a Twist
            </div>
            <h2 className="text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
              {activeNodeId ? getSkillNode(activeNodeId).title : 'No Reviews Due Yet'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hit-target rounded-lg border border-[var(--border-hairline)] p-2 text-[var(--ink-secondary)] cursor-pointer"
            aria-label="Close review modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!activeNodeId || !question ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Every mastered node gets stamped in <code>localStorage</code> and returns after 1, 3, 7, and 14 days as a transformed twist question—never the same static problem twice.
            </p>
            {masteredNodeIds.length > 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4">
                <span className="text-sm text-[var(--ink-primary)]">
                  {masteredNodeIds.length} mastered node{masteredNodeIds.length > 1 ? 's' : ''} scheduled ahead.
                </span>
                <button
                  type="button"
                  onClick={onSimulateDue}
                  className="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer"
                >
                  Simulate Due Now
                </button>
              </div>
            ) : (
              <StatusBadge status="ready" label="Master any topic to schedule reviews" />
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 text-center flex flex-col gap-2">
              <div className="text-sm text-[var(--ink-secondary)]">{question.prompt}</div>
              <MathFormula tex={question.katex} display className="text-2xl font-bold text-[var(--ink-primary)]" />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="text"
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  setFeedback('idle');
                }}
                placeholder="Type answer"
                className="hit-target flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 math-num text-base"
                autoFocus
              />
              <Highlight variant="button" type="submit">Check</Highlight>
            </div>

            {feedback === 'wrong' && (
              <div className="rounded-lg border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]">
                ⚠ {question.nudge1Cue}
              </div>
            )}

            {feedback === 'correct' && (
              <div className="rounded-lg border border-[var(--color-success)]/35 bg-[var(--color-success-soft)] px-3.5 py-2.5 text-sm text-[var(--color-success)] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-4 w-4" /> Interval extended! Next review pushed further out.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSeed((s) => s + 1);
                    setAnswer('');
                    setFeedback('idle');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold underline cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Another
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
