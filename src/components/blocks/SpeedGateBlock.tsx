import React, { useEffect, useState } from 'react';
import { ArrowDown, ChevronRight, Play, Timer, Check, X } from 'lucide-react';
import { getDependents, getImmediateLowerNode, getPrerequisites, getSkillNode } from '../../data/skillGraph';
import { answersEqual, generateSpeedGateSet } from '../../engine/mathEngine';
import { SPEED_GATE_TARGET_MS } from '../../engine/progressStore';
import type {
  AttemptRecord,
  DrillQuestion,
  LearnerState,
  NodeId,
  NodeProgress,
  PlayableNodeId,
} from '../../types/curriculum';
import { MathFormula } from '../ui/MathFormula';
import { StatusBadge } from '../ui/StatusBadge';
import { Highlight } from '../ui/Highlight';

interface SpeedGateBlockProps {
  nodeId: PlayableNodeId;
  progress: Record<NodeId, NodeProgress>;
  conceptAvgMs: number | null;
  onOpenNode: (nodeId: PlayableNodeId) => void;
  onDropOneLevel: () => void;
  onOpenDiagnostic: () => void;
  onRecordAttempt: (record: Omit<AttemptRecord, 'id' | 'timestamp'>) => void;
  onGateComplete: (result: { score: number; elapsedMs: number; assignedState: LearnerState }) => void;
}

export const SpeedGateBlock: React.FC<SpeedGateBlockProps> = ({
  nodeId,
  progress,
  conceptAvgMs,
  onOpenNode,
  onDropOneLevel,
  onOpenDiagnostic,
  onRecordAttempt,
  onGateComplete,
}) => {
  const node = getSkillNode(nodeId);
  const prereqs = getPrerequisites(nodeId);
  const dependents = getDependents(nodeId).slice(0, 2);
  const lowerNode = getImmediateLowerNode(nodeId);
  const nodeProgress = progress[nodeId];

  const [gateActive, setGateActive] = useState(false);
  const [questions, setQuestions] = useState<DrillQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [results, setResults] = useState<boolean[]>([]);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [finished, setFinished] = useState<{ score: number; elapsedMs: number; passedFast: boolean } | null>(null);

  useEffect(() => {
    setGateActive(false);
    setQuestions([]);
    setIdx(0);
    setInput('');
    setResults([]);
    setFinished(null);
    setElapsedMs(0);
  }, [nodeId]);

  useEffect(() => {
    if (!gateActive || finished) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(id);
  }, [gateActive, finished, startedAt]);

  const startGate = () => {
    setQuestions(generateSpeedGateSet(nodeId));
    setIdx(0);
    setInput('');
    setResults([]);
    setFinished(null);
    const now = Date.now();
    setStartedAt(now);
    setQuestionStartedAt(now);
    setElapsedMs(0);
    setGateActive(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const current = questions[idx];
    if (!current || !input.trim()) return;
    const now = Date.now();
    const ok = answersEqual(input, current.expectedAnswer);
    const qElapsedMs = Math.max(100, now - questionStartedAt);
    onRecordAttempt({
      nodeId,
      kind: 'speed-check',
      prompt: current.prompt,
      expression: current.expression,
      katex: current.katex,
      userAnswer: input.trim(),
      expectedAnswer: current.expectedAnswer,
      correct: ok,
      elapsedMs: qElapsedMs,
    });

    const nextResults = [...results, ok];
    setResults(nextResults);
    setInput('');

    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      setQuestionStartedAt(now);
    } else {
      const totalMs = now - startedAt;
      setElapsedMs(totalMs);
      const score = nextResults.filter(Boolean).length;
      const prereqsOk = prereqs.every((p) => progress[p.id]?.mastered);
      const assignedState: LearnerState =
        score === 3 && totalMs <= SPEED_GATE_TARGET_MS
          ? 'fast'
          : !prereqsOk || score <= 1
          ? 'zero'
          : 'rusty';
      setFinished({ score, elapsedMs: totalMs, passedFast: assignedState === 'fast' });
      setGateActive(false);
      onGateComplete({ score, elapsedMs: totalMs, assignedState });
    }
  };

  const secondsDisplay = (elapsedMs / 1000).toFixed(1);
  const conceptAvgDisplay = conceptAvgMs !== null ? `${(conceptAvgMs / 1000).toFixed(1)}s` : null;

  return (
    <section id="block-1" className="editorial-card p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Quick Check
          </h2>
          {conceptAvgDisplay && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-0.5 text-xs text-[var(--ink-secondary)] math-num">
              <Timer className="h-3 w-3 text-[var(--ink-muted)]" />
              Concept avg: <strong className="text-[var(--ink-primary)]">{conceptAvgDisplay}</strong>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {nodeProgress.mastered && <StatusBadge status="mastered" label="Mastered" />}
        </div>
      </div>

      {/* Compact Prerequisite Trail */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {prereqs.map((p) => (
            <React.Fragment key={p.id}>
              <button
                type="button"
                onClick={() => onOpenNode(p.id)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 font-medium text-[var(--ink-secondary)] hover:border-[var(--color-accent)] cursor-pointer"
              >
                {progress[p.id]?.mastered && <Check className="h-3 w-3 text-[var(--color-success)]" />}
                {p.shortTitle}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            </React.Fragment>
          ))}
          <span className="rounded-md border border-[var(--ink-primary)] bg-[var(--surface-card)] px-2.5 py-1 font-semibold text-[var(--ink-primary)]">
            {node.shortTitle}
          </span>
          {dependents.map((d) => (
            <React.Fragment key={d.id}>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              <button
                type="button"
                onClick={() => onOpenNode(d.id)}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                {d.shortTitle}
              </button>
            </React.Fragment>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {lowerNode && (
            <button
              type="button"
              onClick={onDropOneLevel}
              className="hit-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              Drop 1 Level
            </button>
          )}
          <button
            type="button"
            onClick={onOpenDiagnostic}
            className="hit-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            Diagnose
          </button>
        </div>
      </div>

      {!gateActive && !finished && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--ink-secondary)]">
            3 timed questions with a live stopwatch. Fast, accurate runs mark this topic mastered automatically.
          </p>
          <Highlight variant="button" onClick={startGate}>
            <Play className="h-4 w-4" />
            <span>Start Check</span>
          </Highlight>
        </div>
      )}

      {gateActive && questions[idx] && (
        <form onSubmit={handleSubmit} className="rounded-xl border-2 border-[var(--color-accent)]/35 bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {questions.map((q, i) => (
                <span
                  key={q.id}
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full math-num text-xs font-bold border ${
                    i < results.length
                      ? results[i]
                        ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'border-[var(--color-error)] bg-[var(--color-error-soft)] text-[var(--color-error)]'
                      : i === idx
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-muted)]'
                  }`}
                >
                  {i < results.length ? (results[i] ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />) : i + 1}
                </span>
              ))}
            </div>
            <div className="inline-flex items-center gap-1.5 math-num text-sm font-bold px-2.5 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)]">
              <Timer className="h-4 w-4 text-[var(--color-accent)]" />
              {secondsDisplay}s
            </div>
          </div>

          <div className="text-center flex flex-col gap-1.5 py-1">
            <div className="text-sm text-[var(--ink-secondary)]">{questions[idx].prompt}</div>
            {questions[idx].katex && (
              <MathFormula tex={questions[idx].katex} display className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]" />
            )}
          </div>

          <div className="flex items-center gap-2 max-w-sm mx-auto w-full">
            <input
              type="text"
              inputMode="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Answer"
              className="hit-target flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 math-num text-lg text-center"
              autoFocus
            />
            <Highlight variant="button" type="submit">Next</Highlight>
          </div>
        </form>
      )}

      {finished && (
        <div
          className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
            finished.passedFast
              ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)]'
              : 'border-[var(--border-strong)] bg-[var(--surface-subtle)]'
          }`}
        >
          <div className="flex flex-col gap-1">
            <div className="text-sm font-semibold text-[var(--ink-primary)] math-num">
              {finished.passedFast ? '✓ Fast-track cleared!' : 'Check complete'} · {finished.score}/3 in {(finished.elapsedMs / 1000).toFixed(1)}s
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-secondary)] math-num">
              <span>
                Avg / question: <strong className="text-[var(--ink-primary)]">{(finished.elapsedMs / 3 / 1000).toFixed(1)}s</strong>
              </span>
              {conceptAvgDisplay && (
                <span>
                  Concept avg: <strong className="text-[var(--ink-primary)]">{conceptAvgDisplay}</strong>
                </span>
              )}
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
              {finished.passedFast
                ? 'Marked mastered. Jump straight to traps, shortcuts, or challenge problems.'
                : nodeProgress.learnerState === 'zero'
                ? 'Guided interactive path active below.'
                : 'Try the quick intuition puzzle below before reviewing the rule.'}
            </div>
          </div>
          <button
            type="button"
            onClick={startGate}
            className="hit-target rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer hover:border-[var(--color-accent)]"
          >
            Retake
          </button>
        </div>
      )}
    </section>
  );
};
