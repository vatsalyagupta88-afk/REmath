import React, { useEffect, useRef, useState } from 'react';
import { evaluate } from 'mathjs';
import { Check, RotateCcw, ArrowRight, BookOpen, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { gsap, motionDuration } from '../../lib/gsapSetup';
import { getSkillNode } from '../../data/skillGraph';
import { answersEqual } from '../../engine/mathEngine';
import type { ExplainBeat, FormulaSheetData, PlayableNodeId } from '../../types/curriculum';
import { WidgetHost } from '../WidgetHost';
import { MathFormula } from '../ui/MathFormula';
import { Highlight } from '../ui/Highlight';
import { StatusBadge } from '../ui/StatusBadge';

type Stage = 'predict' | 'act' | 'explore' | 'reveal' | 'check';

interface BeatState {
  predictValue: string;
  predictSubmitted: boolean;
  actDone: boolean;
  actAnswer: string | null;
  exploreDone: boolean;
  checkPicked: number | null;
}

const emptyState = (): BeatState => ({
  predictValue: '',
  predictSubmitted: false,
  actDone: false,
  actAnswer: null,
  exploreDone: false,
  checkPicked: null,
});

function stagesFor(beat: ExplainBeat): Stage[] {
  const s: Stage[] = [];
  if (beat.predict) s.push('predict');
  if (beat.act) s.push('act');
  if (beat.explore) s.push('explore');
  s.push('reveal');
  if (beat.check) s.push('check');
  return s;
}

function isStageDone(stage: Stage, beat: ExplainBeat, st: BeatState): boolean {
  switch (stage) {
    case 'predict':
      return st.predictSubmitted;
    case 'act':
      return st.actDone;
    case 'explore':
      return st.exploreDone;
    case 'reveal':
      return true;
    case 'check':
      return st.checkPicked !== null && Boolean(beat.check?.options[st.checkPicked]?.correct);
  }
}

function visibleStages(beat: ExplainBeat, st: BeatState): Stage[] {
  const out: Stage[] = [];
  for (const stage of stagesFor(beat)) {
    out.push(stage);
    if (!isStageDone(stage, beat, st)) break;
  }
  return out;
}

function isBeatComplete(beat: ExplainBeat, st: BeatState): boolean {
  return stagesFor(beat).every((stage) => isStageDone(stage, beat, st));
}

const ExploreStage: React.FC<{
  explore: NonNullable<ExplainBeat['explore']>;
  done: boolean;
  onDone: () => void;
}> = ({ explore, done, onDone }) => {
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(explore.vars.map((v) => [v.name, v.init]))
  );
  const [tries, setTries] = useState(0);

  const calc = (expr: string): number => {
    try {
      const v = evaluate(expr, { ...values });
      return typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : NaN;
    } catch {
      return NaN;
    }
  };
  const fill = (tpl: string) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

  const a = calc(explore.exprA);
  const b = calc(explore.exprB);
  const equal = Number.isFinite(a) && a === b;

  useEffect(() => {
    if (equal && !done) onDone();
  }, [equal, done, onDone]);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-[var(--ink-secondary)]">{explore.instruction}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {explore.vars.map((v) => (
          <label key={v.name} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2 flex flex-col gap-1.5">
            <span className="flex justify-between text-xs">
              <span className="font-semibold text-[var(--ink-secondary)] math-num">{v.name}</span>
              <span className="font-bold text-[var(--color-accent)] math-num">{values[v.name]}</span>
            </span>
            <input
              type="range"
              min={v.min}
              max={v.max}
              value={values[v.name]}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, [v.name]: Number(e.target.value) }));
                setTries((t) => t + 1);
              }}
              className="timeline-scrubber"
              aria-label={`Value of ${v.name}`}
            />
          </label>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {[
          { label: fill(explore.displayA), val: a },
          { label: fill(explore.displayB), val: b },
        ].map((row, i) => (
          <div
            key={i}
            className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between math-num text-sm transition-colors ${
              equal
                ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
            }`}
          >
            <span className="text-[var(--ink-secondary)]">{row.label}</span>
            <strong className={equal ? 'text-[var(--color-success)]' : 'text-[var(--ink-primary)]'}>= {row.val}</strong>
          </div>
        ))}
      </div>
      {done ? (
        <div className="text-sm font-medium text-[var(--color-success)]">✓ {explore.successMessage}</div>
      ) : (
        tries > 5 && (
          <div className="text-xs text-[var(--ink-muted)]">Hint: try boundary values (0 or 1) to see where both sides agree.</div>
        )
      )}
    </div>
  );
};

interface ExplainFlowProps {
  beats: ExplainBeat[];
  formulaSheet?: FormulaSheetData;
  completed: boolean;
  onComplete: () => void;
  onOpenNode?: (nodeId: PlayableNodeId) => void;
}

export const ExplainFlow: React.FC<ExplainFlowProps> = ({
  beats,
  formulaSheet,
  completed,
  onComplete,
  onOpenNode,
}) => {
  const [idx, setIdx] = useState(0);
  const [states, setStates] = useState<BeatState[]>(() => beats.map(emptyState));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [openDeeperIdx, setOpenDeeperIdx] = useState<number | null>(0);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reportedRef = useRef(false);

  useEffect(() => {
    setIdx(0);
    setStates(beats.map(emptyState));
    setSheetOpen(false);
    setOpenDeeperIdx(0);
    reportedRef.current = false;
  }, [beats]);

  const finished = idx >= beats.length;
  const beat = finished ? null : beats[idx];
  const st = finished ? null : states[idx];
  const shown = beat && st ? visibleStages(beat, st) : [];
  const beatDone = beat && st ? isBeatComplete(beat, st) : false;

  const update = (patch: Partial<BeatState>) => {
    setStates((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  useEffect(() => {
    if (finished && !reportedRef.current) {
      reportedRef.current = true;
      setSheetOpen(true);
      if (!completed) onComplete();
    }
  }, [finished, completed, onComplete]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const stagesEls = el.querySelectorAll('.beat-stage');
      const last = stagesEls[stagesEls.length - 1];
      if (last) {
        gsap.fromTo(last, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: motionDuration(0.32), ease: 'power3.out' });
      }
    }, el);
    return () => ctx.revert();
  }, [idx, shown.length]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { x: 14, opacity: 0 }, { x: 0, opacity: 1, duration: motionDuration(0.34), ease: 'power3.out' });
    }, el);
    return () => ctx.revert();
  }, [idx]);

  const restart = () => {
    setStates(beats.map(emptyState));
    setIdx(0);
  };

  const renderStage = (stage: Stage) => {
    if (!beat || !st) return null;

    if (stage === 'predict' && beat.predict) {
      const p = beat.predict;
      const correct = st.predictSubmitted && answersEqual(st.predictValue, p.answer);
      const trap = st.predictSubmitted && !correct
        ? p.traps?.find((t) => answersEqual(st.predictValue, t.value))
        : undefined;
      return (
        <div key="predict" className="beat-stage flex flex-col gap-2.5">
          <div className="text-sm font-medium text-[var(--ink-primary)]">{p.question}</div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (st.predictValue.trim()) update({ predictSubmitted: true });
            }}
            className="flex items-center gap-2"
          >
            {p.placeholder && <span className="math-num text-sm text-[var(--ink-muted)]">{p.placeholder}</span>}
            <input
              type="text"
              value={st.predictValue}
              disabled={st.predictSubmitted}
              onChange={(e) => update({ predictValue: e.target.value })}
              placeholder="Your guess"
              className="hit-target w-36 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 math-num text-base disabled:opacity-70"
            />
            {!st.predictSubmitted && <Highlight variant="button" type="submit">Lock in</Highlight>}
          </form>
          {st.predictSubmitted && (
            <div
              className={`rounded-lg px-3.5 py-2.5 text-sm ${
                correct
                  ? 'border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium'
                  : trap
                  ? 'border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--ink-primary)]'
                  : 'border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
              }`}
            >
              {correct ? '✓ Locked in. Here’s why it works.' : trap ? `⚠ ${trap.message}` : 'Noted — let’s compare it with the exact step.'}
            </div>
          )}
        </div>
      );
    }

    if (stage === 'act' && beat.act) {
      const a = beat.act;
      const outcome = st.actAnswer !== null
        ? a.outcomes?.find((o) => answersEqual(st.actAnswer ?? '', o.value))
        : undefined;
      return (
        <div key={`act-${beat.id}`} className="beat-stage flex flex-col gap-2.5">
          <div className="text-sm text-[var(--ink-secondary)]">{a.instruction}</div>
          <WidgetHost
            widgetId={a.widgetId}
            mode="sandbox"
            payload={a.payload}
            onResult={(res) => {
              if (res.passed) update({ actDone: true, actAnswer: res.userAnswer ?? null });
            }}
          />
          {!st.actDone && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => update({ actDone: true })}
                className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline cursor-pointer"
              >
                Continue →
              </button>
            </div>
          )}
          {outcome && (
            <div
              className={`rounded-lg px-3.5 py-2.5 text-sm ${
                outcome.tone === 'warning'
                  ? 'border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--ink-primary)]'
                  : 'border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)]'
              }`}
            >
              {outcome.tone === 'warning' ? '⚠ ' : '✓ '}
              {outcome.message}
            </div>
          )}
        </div>
      );
    }

    if (stage === 'explore' && beat.explore) {
      return (
        <div key={`explore-${beat.id}`} className="beat-stage">
          <ExploreStage
            explore={beat.explore}
            done={st.exploreDone}
            onDone={() => update({ exploreDone: true })}
          />
        </div>
      );
    }

    if (stage === 'reveal') {
      return (
        <div key="reveal" className="beat-stage rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col gap-2">
          <p className="text-sm text-[var(--ink-primary)] leading-relaxed">{beat.reveal.text}</p>
          {beat.reveal.tex && (
            <MathFormula tex={beat.reveal.tex} display className="text-lg text-[var(--ink-primary)]" />
          )}
        </div>
      );
    }

    if (stage === 'check' && beat.check) {
      const c = beat.check;
      const picked = st.checkPicked !== null ? c.options[st.checkPicked] : null;
      return (
        <div key="check" className="beat-stage flex flex-col gap-2.5">
          <div className="text-sm font-medium text-[var(--ink-primary)]">{c.question}</div>
          <div className="flex flex-col gap-2">
            {c.options.map((opt, i) => {
              const chosen = st.checkPicked === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => update({ checkPicked: i })}
                  className={`hit-target rounded-xl border px-3.5 py-2.5 text-left text-sm cursor-pointer transition-colors ${
                    chosen && opt.correct
                      ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--ink-primary)]'
                      : chosen
                      ? 'border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--color-accent)]'
                  }`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
          {picked && (
            <div className={`text-sm ${picked.correct ? 'text-[var(--color-success)] font-medium' : 'text-[var(--ink-secondary)]'}`}>
              {picked.correct ? '✓ ' : '⚠ '}
              {picked.feedback}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const showSheet = Boolean(formulaSheet) && (finished || sheetOpen);

  return (
    <section id="block-3" className="editorial-card p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">Why It Works</h2>
        <div className="flex items-center gap-2">
          {formulaSheet && !finished && (
            <button
              type="button"
              onClick={() => setSheetOpen((v) => !v)}
              className={`hit-target inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                sheetOpen
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Formula Sheet</span>
            </button>
          )}
          {completed && <StatusBadge status="mastered" label="Shortcuts unlocked" />}
          <span className="math-num text-xs text-[var(--ink-muted)]">
            {Math.min(idx + 1, beats.length)} / {beats.length}
          </span>
        </div>
      </div>

      {/* Progress segments */}
      <div className="flex gap-1" aria-hidden="true">
        {beats.map((b, i) => (
          <span
            key={b.id}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i < idx || finished
                ? 'bg-[var(--color-success)]'
                : i === idx
                ? 'bg-[var(--color-accent)]'
                : 'bg-[var(--border-hairline)]'
            }`}
          />
        ))}
      </div>

      {/* Recap of finished beats */}
      {idx > 0 && (
        <div className="flex flex-col gap-1.5">
          {beats.slice(0, Math.min(idx, beats.length)).map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setIdx(i)}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-left cursor-pointer hover:border-[var(--border-strong)]"
            >
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                <Check className="h-3.5 w-3.5 text-[var(--color-success)]" />
                {b.title}
              </span>
              {b.reveal.tex && <MathFormula tex={b.reveal.tex} className="text-xs text-[var(--ink-muted)]" />}
            </button>
          ))}
        </div>
      )}

      {!finished && beat && (
        <div ref={cardRef} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-semibold text-[var(--ink-primary)]">{beat.title}</h3>
            <p className="prose-measure text-[var(--ink-secondary)]">{beat.say}</p>
            {beat.sayTex && <MathFormula tex={beat.sayTex} display />}
          </div>

          {shown.map(renderStage)}

          {beatDone && (
            <div className="beat-stage flex justify-end">
              <Highlight variant="button" onClick={() => setIdx((i) => i + 1)}>
                <span>{idx === beats.length - 1 ? 'Finish & Open Formula Sheet' : 'Next'}</span>
                <ArrowRight className="h-4 w-4" />
              </Highlight>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="rounded-xl border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[var(--color-success)]">
            ✓ Walkthrough complete — Formula Sheet & Shortcuts are unlocked below.
          </span>
          <button
            type="button"
            onClick={restart}
            className="hit-target inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay
          </button>
        </div>
      )}

      {/* Formula Sheet & Go Deeper Summary (Option 5 combined at the end of Option 1) */}
      {showSheet && formulaSheet && (
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
              <BookOpen className="h-4 w-4 text-[var(--color-accent)]" />
              <span>Formula Sheet &amp; Go Deeper</span>
            </div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Quick Reference
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {formulaSheet.formulas.map((f, i) => (
              <div
                key={i}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3.5 flex flex-col gap-1.5"
              >
                <div className="text-xs font-semibold text-[var(--ink-secondary)]">{f.label}</div>
                <MathFormula tex={f.tex} className="text-sm font-bold text-[var(--ink-primary)]" />
                {f.note && <div className="text-xs text-[var(--ink-muted)] leading-snug">{f.note}</div>}
              </div>
            ))}
          </div>

          {formulaSheet.goDeeper.length > 0 && (
            <div className="flex flex-col gap-2 pt-1 border-t border-[var(--border-hairline)]">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Go Deeper
              </div>
              {formulaSheet.goDeeper.map((item, i) => {
                const expanded = openDeeperIdx === i;
                return (
                  <div
                    key={i}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDeeperIdx(expanded ? null : i)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--ink-primary)] cursor-pointer hover:bg-[var(--surface-subtle)]/50"
                    >
                      <span>{item.title}</span>
                      {expanded ? <ChevronUp className="h-3.5 w-3.5 text-[var(--ink-muted)]" /> : <ChevronDown className="h-3.5 w-3.5 text-[var(--ink-muted)]" />}
                    </button>
                    {expanded && (
                      <div className="px-3.5 pb-3.5 pt-1 text-xs text-[var(--ink-secondary)] leading-relaxed flex flex-col gap-2 border-t border-[var(--border-hairline)]">
                        <p>{item.body}</p>
                        {item.tex && <MathFormula tex={item.tex} display className="text-sm text-[var(--ink-primary)]" />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {formulaSheet.relatedNodeIds && formulaSheet.relatedNodeIds.length > 0 && onOpenNode && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-hairline)]">
              <span className="text-xs font-medium text-[var(--ink-muted)]">Related:</span>
              {formulaSheet.relatedNodeIds.map((rid) => (
                <button
                  key={rid}
                  type="button"
                  onClick={() => onOpenNode(rid)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] cursor-pointer transition-colors"
                >
                  <span>{getSkillNode(rid).shortTitle}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
