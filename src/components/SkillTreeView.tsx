import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Stethoscope } from 'lucide-react';
import { gsap, motionDuration } from '../lib/gsapSetup';
import { SKILL_NODES } from '../data/skillGraph';
import type { NodeId, NodeProgress, PlayableNodeId, SkillNode, TopicDomain } from '../types/curriculum';
import { MathFormula } from './ui/MathFormula';
import { StatusBadge } from './ui/StatusBadge';

interface SkillTreeViewProps {
  progress: Record<NodeId, NodeProgress>;
  dueReviewIds: NodeId[];
  onOpenNode: (nodeId: PlayableNodeId) => void;
  onStartDiagnosticLab: () => void;
}

type DomainFilter = 'all' | TopicDomain;

const DOMAIN_FILTERS: { id: DomainFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'algebra', label: 'Algebra' },
  { id: 'geometry', label: 'Geometry & Trig' },
  { id: 'data', label: 'Data & Probability' },
];

export const SkillTreeView: React.FC<SkillTreeViewProps> = ({
  progress,
  dueReviewIds,
  onOpenNode,
  onStartDiagnosticLab,
}) => {
  const [filter, setFilter] = useState<DomainFilter>('all');
  const rootRef = useRef<HTMLDivElement | null>(null);

  const visibleNodes = useMemo(
    () => (filter === 'all' ? SKILL_NODES : SKILL_NODES.filter((n) => n.domain === filter)),
    [filter]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.topic-card',
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: motionDuration(0.32),
          stagger: 0.02,
          ease: 'power3.out',
        }
      );
    }, el);
    return () => ctx.revert();
  }, [filter]);

  const renderStatus = (node: SkillNode) => {
    const p = progress[node.id];
    if (p?.flaggedRootWeakness) return <StatusBadge status="error" label="Gap" compact />;
    if (dueReviewIds.includes(node.id)) return <StatusBadge status="review" label="Review" compact />;
    if (p?.mastered) return <StatusBadge status="mastered" label="Done" compact />;
    return null;
  };

  return (
    <div ref={rootRef} className="mx-auto max-w-5xl px-4 py-10 sm:px-6 flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Start anywhere.
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            All {SKILL_NODES.length} topics are open — pass the 20s check to fast-track, or drop down anytime a step feels shaky.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartDiagnosticLab}
          className="hit-target inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
        >
          <Stethoscope className="h-3.5 w-3.5" />
          <span>Pinpoint a Gap</span>
        </button>
      </div>

      {/* Lightweight subject filter — no tiers, no locks */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DOMAIN_FILTERS.map((df) => {
          const active = filter === df.id;
          const count = df.id === 'all' ? SKILL_NODES.length : SKILL_NODES.filter((n) => n.domain === df.id).length;
          return (
            <button
              key={df.id}
              type="button"
              onClick={() => setFilter(df.id)}
              className={`hit-target rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-colors ${
                active
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {df.label} <span className="math-num opacity-70 ml-0.5">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleNodes.map((node) => {
          const p = progress[node.id];
          const badge = renderStatus(node);
          const borderCls = p?.flaggedRootWeakness
            ? 'border-[var(--color-error)]/45'
            : p?.mastered
            ? 'border-[var(--color-success)]/35'
            : 'border-[var(--border-hairline)] hover:border-[var(--color-accent)]';

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onOpenNode(node.id)}
              className={`topic-card group editorial-card flex flex-col justify-between gap-4 p-5 text-left border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md ${borderCls}`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold text-[var(--ink-primary)] group-hover:text-[var(--color-accent)] transition-colors">
                  {node.title}
                </h2>
                {badge ?? (
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] opacity-50 group-hover:opacity-100 group-hover:text-[var(--color-accent)] transition-all" />
                )}
              </div>

              <div className="rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] px-3 py-2.5 flex items-center justify-center min-h-[52px]">
                <MathFormula tex={node.previewTex} className="text-sm font-semibold text-[var(--ink-primary)]" />
              </div>

              <div className="text-xs text-[var(--ink-muted)] leading-snug">
                {node.tagline}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
