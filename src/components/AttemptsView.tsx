import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Layers,
  Trash2,
  X,
  AlertTriangle,
  History,
} from 'lucide-react';
import { gsap, motionDuration } from '../lib/gsapSetup';
import { getSkillNode } from '../data/skillGraph';
import { computeAttemptStats } from '../engine/progressStore';
import type { AttemptRecord, NodeId, NodeProgress, PlayableNodeId } from '../types/curriculum';
import { MathFormula } from './ui/MathFormula';
import { Highlight } from './ui/Highlight';

interface AttemptsViewProps {
  attempts: AttemptRecord[];
  progress: Record<NodeId, NodeProgress>;
  onOpenNode: (nodeId: PlayableNodeId) => void;
  onOpenTopics: () => void;
  onClearAttempts: () => void;
}

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export const AttemptsView: React.FC<AttemptsViewProps> = ({
  attempts,
  progress,
  onOpenNode,
  onOpenTopics,
  onClearAttempts,
}) => {
  const [selectedConcept, setSelectedConcept] = useState<'all' | PlayableNodeId>('all');
  const [selectedKind, setSelectedKind] = useState<'all' | 'speed-check' | 'drill'>('all');
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const stats = useMemo(() => computeAttemptStats(attempts), [attempts]);

  const filteredAttempts = useMemo(() => {
    return attempts.filter((a) => {
      if (selectedConcept !== 'all' && a.nodeId !== selectedConcept) return false;
      if (selectedKind !== 'all' && a.kind !== selectedKind) return false;
      return true;
    });
  }, [attempts, selectedConcept, selectedKind]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.children,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: motionDuration(0.32),
          stagger: 0.04,
          ease: 'power3.out',
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  if (attempts.length === 0) {
    return (
      <div ref={wrapRef} className="mx-auto max-w-4xl px-4 py-10 sm:px-6 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Attempts & Timing
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Every Quick Check and Practice answer is compiled here with average time per question and per concept.
          </p>
        </div>

        <div className="editorial-card p-8 sm:p-10 flex flex-col items-center text-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
            <History className="h-6 w-6" />
          </span>
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">No attempts recorded yet</h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Run a Quick Check or solve a practice question in any topic to start tracking your speed and accuracy.
            </p>
          </div>
          <Highlight variant="button" onClick={onOpenTopics}>
            <span>Browse Topics</span>
            <ArrowRight className="h-4 w-4" />
          </Highlight>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="mx-auto max-w-5xl px-4 py-8 sm:px-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Attempts & Timing
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Compiled speed and accuracy across all Quick Checks and Practice drills.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearAttempts}
          className="hit-target inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--color-error)] hover:border-[var(--color-error)]/40 cursor-pointer transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear History
        </button>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" aria-label="Timing and accuracy summary">
        <div className="editorial-card p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[var(--ink-muted)]">Total Attempts</span>
          <span className="math-num text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            {stats.totalAttempts}
          </span>
          <span className="text-xs text-[var(--ink-secondary)] math-num">
            {stats.byConcept.length} {stats.byConcept.length === 1 ? 'concept' : 'concepts'} practiced
          </span>
        </div>

        <div className="editorial-card p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[var(--ink-muted)]">Accuracy</span>
          <span
            className={`math-num text-2xl sm:text-3xl font-bold ${
              stats.accuracyPct >= 80
                ? 'text-[var(--color-success)]'
                : stats.accuracyPct >= 50
                ? 'text-[var(--color-warning)]'
                : 'text-[var(--color-error)]'
            }`}
          >
            {stats.accuracyPct}%
          </span>
          <span className="text-xs text-[var(--ink-secondary)] math-num">
            {stats.correctCount} / {stats.totalAttempts} correct
          </span>
        </div>

        <div className="editorial-card p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[var(--ink-muted)] flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Avg Time / Question
          </span>
          <span className="math-num text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            {formatSeconds(stats.avgTimePerQuestionMs)}
          </span>
          <span className="text-xs text-[var(--ink-secondary)]">Across all answers</span>
        </div>

        <div className="editorial-card p-4 sm:p-5 flex flex-col gap-1">
          <span className="text-xs font-medium text-[var(--ink-muted)] flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> Avg Time / Concept
          </span>
          <span className="math-num text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            {formatSeconds(stats.avgTimePerConceptMs)}
          </span>
          <span className="text-xs text-[var(--ink-secondary)]">Mean of concept averages</span>
        </div>
      </section>

      {/* Per-Concept Breakdown */}
      <section className="editorial-card p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Average Time by Concept
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Click a concept to filter history below
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {stats.byConcept.map((c) => {
            const node = getSkillNode(c.nodeId);
            const mastered = progress[c.nodeId]?.mastered;
            const active = selectedConcept === c.nodeId;
            return (
              <div
                key={c.nodeId}
                className={`rounded-xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                  active
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:border-[var(--border-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedConcept(active ? 'all' : c.nodeId)}
                  className="flex-1 text-left flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--ink-primary)]">
                      {node.shortTitle}
                    </span>
                    {mastered && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--color-success-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-success)]">
                        <Check className="h-3 w-3" /> Mastered
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-secondary)] math-num">
                    <span>
                      Avg: <strong className="text-[var(--ink-primary)]">{formatSeconds(c.avgTimeMs)}</strong>
                    </span>
                    <span>
                      {c.correct}/{c.attempts} ({c.accuracyPct}%)
                    </span>
                    <span className="text-[var(--ink-muted)]">{formatRelativeTime(c.lastAttemptAt)}</span>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold math-num ${
                      c.accuracyPct >= 80
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : c.accuracyPct >= 50
                        ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                        : 'bg-[var(--color-error-soft)] text-[var(--color-error)]'
                    }`}
                  >
                    {c.accuracyPct >= 80 ? (
                      <Check className="h-3 w-3" />
                    ) : c.accuracyPct >= 50 ? (
                      <AlertTriangle className="h-3 w-3" />
                    ) : (
                      <X className="h-3 w-3" />
                    )}
                    {c.accuracyPct}%
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenNode(c.nodeId)}
                    className="hit-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer"
                    title={`Open ${node.shortTitle}`}
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Attempt History Log */}
      <section className="editorial-card p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            All Attempts <span className="math-num text-xs font-normal text-[var(--ink-muted)]">({filteredAttempts.length})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedConcept}
              onChange={(e) => setSelectedConcept(e.target.value as 'all' | PlayableNodeId)}
              aria-label="Filter attempts by concept"
              className="hit-target rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]"
            >
              <option value="all">All concepts</option>
              {stats.byConcept.map((c) => (
                <option key={c.nodeId} value={c.nodeId}>
                  {getSkillNode(c.nodeId).shortTitle} ({c.attempts})
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'speed-check', label: 'Quick Check' },
                  { id: 'drill', label: 'Practice' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedKind(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    selectedKind === tab.id
                      ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] overflow-hidden">
          {filteredAttempts.map((a) => {
            const node = getSkillNode(a.nodeId);
            return (
              <div
                key={a.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-card)]/60 hover:bg-[var(--surface-card)] transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span
                    className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      a.correct
                        ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : 'border-[var(--color-error)]/40 bg-[var(--color-error-soft)] text-[var(--color-error)]'
                    }`}
                    aria-label={a.correct ? 'Correct' : 'Incorrect'}
                  >
                    {a.correct ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                  </span>

                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenNode(a.nodeId)}
                        className="font-semibold text-[var(--ink-primary)] hover:text-[var(--color-accent)] cursor-pointer"
                      >
                        {node.shortTitle}
                      </button>
                      <span className="rounded bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                        {a.kind === 'speed-check' ? 'Quick Check' : 'Practice'}
                      </span>
                      <span className="text-[var(--ink-muted)]">{formatRelativeTime(a.timestamp)}</span>
                    </div>

                    <div className="text-sm text-[var(--ink-primary)] flex flex-wrap items-center gap-2">
                      {a.katex ? (
                        <MathFormula tex={a.katex} className="font-semibold" />
                      ) : (
                        <span className="truncate">{a.prompt}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs math-num shrink-0">
                  <div className="flex flex-col items-end">
                    <span className="text-[var(--ink-secondary)]">
                      You: <strong className={a.correct ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}>{a.userAnswer}</strong>
                    </span>
                    {!a.correct && (
                      <span className="text-[var(--ink-muted)]">
                        Expected: <strong className="text-[var(--ink-primary)]">{a.expectedAnswer}</strong>
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-1 font-semibold text-[var(--ink-primary)]">
                    <Clock className="h-3 w-3 text-[var(--ink-muted)]" />
                    {formatSeconds(a.elapsedMs)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
