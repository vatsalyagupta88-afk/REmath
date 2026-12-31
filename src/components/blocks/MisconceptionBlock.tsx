import React, { useState } from 'react';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import type { TopicContent } from '../../types/curriculum';
import { WidgetHost } from '../WidgetHost';
import { MathFormula } from '../ui/MathFormula';

interface MisconceptionBlockProps {
  content: TopicContent;
}

export const MisconceptionBlock: React.FC<MisconceptionBlockProps> = ({ content }) => {
  const [openProofId, setOpenProofId] = useState<string | null>(null);

  return (
    <section id="block-4" className="misconception-card p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-warning)]/35 bg-[var(--color-warning-soft)] text-[var(--color-warning)]">
          <AlertTriangle className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">
          Common Traps
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {content.misconceptions.map((trap) => {
          const isOpen = openProofId === trap.id;
          return (
            <div
              key={trap.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5 max-w-[65ch]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                    <span className="text-[var(--color-warning)]" aria-hidden="true">⚠</span>
                    {trap.title}
                  </div>
                  <div className="inline-flex w-fit items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-sm">
                    <MathFormula tex={trap.wrongExampleTex} />
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {trap.whyItBreaks}
                  </p>
                  <p className="text-xs font-medium text-[var(--ink-primary)]">
                    Fix: <span className="font-normal text-[var(--ink-secondary)]">{trap.fixCue}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenProofId(isOpen ? null : trap.id)}
                  className={`hit-target inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    isOpen
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--color-accent)]'
                  }`}
                >
                  {isOpen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {isOpen ? 'Hide Proof' : 'Visual Proof'}
                </button>
              </div>

              {isOpen && (
                <div className="mt-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 flex flex-col gap-3">
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">
                    {trap.proofCaption}
                  </div>
                  <WidgetHost
                    widgetId={trap.proofWidgetId}
                    mode="sandbox"
                    payload={trap.proofPayload}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
