import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, RotateCcw, Stethoscope } from 'lucide-react';
import { getSkillNode } from '../data/skillGraph';
import {
  beginRepairStack,
  completeCurrentRepairRung,
  startDiagnosticSession,
  submitDiagnosticProbeAnswer,
} from '../engine/diagnosticEngine';
import { answersEqual } from '../engine/mathEngine';
import type { DiagnosticSession, PlayableNodeId } from '../types/curriculum';
import { WidgetHost } from './WidgetHost';
import { MathFormula } from './ui/MathFormula';
import { StatusBadge } from './ui/StatusBadge';
import { Highlight } from './ui/Highlight';

interface DiagnosticFlowProps {
  session: DiagnosticSession | null;
  onUpdateSession: (next: DiagnosticSession | null) => void;
  onOpenNode: (nodeId: PlayableNodeId) => void;
}

const DIAGNOSTIC_PRESETS: {
  label: string;
  origin: PlayableNodeId;
  expression: string;
  expected: string;
  sampleWrong?: string;
  note: string;
}[] = [
  {
    label: '24 − 3 × (6 − 2)',
    origin: 'bodmas',
    expression: '24 - 3 * (6 - 2)',
    expected: '12',
    note: 'Triggers Step A Intra-Node Noise Strip first',
  },
  {
    label: '10 − 2 × 3 = 24',
    origin: 'bodmas',
    expression: '10 - 2 * 3',
    expected: '4',
    sampleWrong: '24',
    note: 'Error signature: left-to-right trap → pinpoints Priority',
  },
  {
    label: '10 − 2 × 3 = 5',
    origin: 'bodmas',
    expression: '10 - 2 * 3',
    expected: '4',
    sampleWrong: '5',
    note: 'Error signature: 2×3 as 2+3 → drops to Multiplication',
  },
  {
    label: '10 − 3 + 2 = 5',
    origin: 'bodmas',
    expression: '10 - 3 + 2',
    expected: '9',
    sampleWrong: '5',
    note: 'Error signature: grouped 3+2 → drops to Number Line',
  },
  {
    label: '3 − 7 = 4',
    origin: 'number-line',
    expression: '3 - 7',
    expected: '-4',
    sampleWrong: '4',
    note: 'Error signature: flipped subtraction → Crossing Zero',
  },
];

export const DiagnosticFlow: React.FC<DiagnosticFlowProps> = ({
  session,
  onUpdateSession,
  onOpenNode,
}) => {
  const [probeInput, setProbeInput] = useState('');
  const [repairInput, setRepairInput] = useState('');
  const [repairWrongMsg, setRepairWrongMsg] = useState<string | null>(null);

  const launchPreset = (p: (typeof DIAGNOSTIC_PRESETS)[number]) => {
    setProbeInput('');
    setRepairInput('');
    setRepairWrongMsg(null);
    onUpdateSession(
      startDiagnosticSession({
        originNodeId: p.origin,
        originalExpression: p.expression,
        originalExpectedAnswer: p.expected,
        wrongAnswer: p.sampleWrong,
      })
    );
  };

  const activeTrace = session?.descentTrace.find((t) => t.status === 'testing') ?? null;
  const activeRung = session?.repairStack[session.activeRungIndex] ?? null;

  const handleProbeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !probeInput.trim()) return;
    onUpdateSession(submitDiagnosticProbeAnswer(session, probeInput.trim()));
    setProbeInput('');
  };

  const handleRepairVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !activeRung || !repairInput.trim()) return;
    if (answersEqual(repairInput, activeRung.expectedAnswer)) {
      setRepairWrongMsg(null);
      setRepairInput('');
      onUpdateSession(completeCurrentRepairRung(session));
    } else {
      setRepairWrongMsg(
        `Not quite — use the visual widget above to verify ${activeRung.probeExpression.replace(/\*/g, '×').replace(/-/g, '−')}, then enter the exact result.`
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 flex flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-[var(--border-hairline)] pb-5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          <Stethoscope className="h-3.5 w-3.5" />
          Recursive Root-Cause Engine
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Drop down until you hit a green floor, then climb straight back up
        </h1>
        <p className="prose-measure text-sm text-[var(--ink-secondary)]">
          Pick a realistic mistake below—or trigger this automatically from any failed drill—to watch intra-node noise stripping, instant error-signature routing, the First Green Floor rule, and the climb-back repair stack.
        </p>
      </div>

      {/* Preset launcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DIAGNOSTIC_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => launchPreset(p)}
            className="editorial-card p-3.5 text-left hover:border-[var(--color-accent)] transition-colors cursor-pointer flex flex-col gap-1"
          >
            <div className="math-num text-sm font-bold text-[var(--ink-primary)]">{p.label}</div>
            <div className="text-xs text-[var(--ink-muted)]">{p.note}</div>
          </button>
        ))}
      </div>

      {!session && (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center text-sm text-[var(--ink-secondary)]">
          Select any scenario above to run the 4-step recursive diagnostic stack.
        </div>
      )}

      {session && (
        <div className="editorial-card p-5 sm:p-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div className="flex flex-col gap-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Original Problem ({getSkillNode(session.originNodeId).shortTitle})
              </div>
              <div className="flex items-center gap-3">
                <MathFormula tex={session.originalKatex} className="text-xl font-bold text-[var(--ink-primary)]" />
                {session.originalWrongAnswer && (
                  <StatusBadge status="error" label={`Entered ${session.originalWrongAnswer}`} compact />
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSession(null)}
              className="hit-target inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] cursor-pointer hover:text-[var(--ink-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear Session
            </button>
          </div>

          {/* Descent Ladder (Steps A, B, C) */}
          <div className="flex flex-col gap-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Diagnostic Descent Trace
            </div>
            {session.descentTrace.map((entry, idx) => {
              const isGreenFloor = session.greenFloorNodeId === entry.nodeId && entry.status === 'passed';
              const isRoot = session.rootWeaknessNodeId === entry.nodeId && session.stage !== 'resolved';
              return (
                <div
                  key={`${entry.nodeId}-${idx}`}
                  className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                    isGreenFloor
                      ? 'border-[var(--color-success)]/45 bg-[var(--color-success-soft)]'
                      : isRoot
                      ? 'border-[var(--color-error)]/40 bg-[var(--color-error-soft)]'
                      : entry.status === 'testing'
                      ? 'border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="math-num text-xs font-bold text-[var(--ink-muted)] w-5">
                      {idx === 0 ? 'A' : <ArrowDown className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[var(--ink-primary)]">
                        {getSkillNode(entry.nodeId).title}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
                        <MathFormula tex={entry.probeKatex} />
                        {entry.note && <span>· {entry.note}</span>}
                      </div>
                    </div>
                  </div>
                  <div>
                    {isGreenFloor ? (
                      <StatusBadge status="mastered" label="Green Floor" />
                    ) : isRoot ? (
                      <StatusBadge status="error" label="Exact Root Weakness" />
                    ) : entry.status === 'passed' ? (
                      <StatusBadge status="mastered" label="Passed" />
                    ) : entry.status === 'failed' ? (
                      <StatusBadge status="error" label={entry.userAnswer ? `Got ${entry.userAnswer}` : 'Failed'} />
                    ) : (
                      <Highlight variant="badge">Testing now</Highlight>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {session.signatureMessage && (
            <div className="rounded-xl border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] p-4 text-sm text-[var(--ink-primary)]">
              <strong className="text-[var(--color-warning)]">⚠ Diagnosis: </strong>
              {session.signatureMessage}
            </div>
          )}

          {/* Active Step A / Step C input */}
          {(session.stage === 'noise_strip' || session.stage === 'descending') && activeTrace && (
            <form onSubmit={handleProbeSubmit} className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-3">
              <div className="text-sm font-medium text-[var(--ink-primary)]">
                {session.stage === 'noise_strip'
                  ? 'Step A — Let’s test the stripped core inside the same topic first:'
                  : `Step C — Checking ${getSkillNode(activeTrace.nodeId).shortTitle}:`}
              </div>
              <MathFormula tex={activeTrace.probeKatex} display className="text-2xl font-bold" />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={probeInput}
                  onChange={(e) => setProbeInput(e.target.value)}
                  placeholder="Enter your answer"
                  className="hit-target flex-1 min-w-[160px] rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 math-num text-base"
                  autoFocus
                />
                <Highlight variant="button" type="submit">Submit Probe</Highlight>
                <button
                  type="button"
                  onClick={() => onUpdateSession(submitDiagnosticProbeAnswer(session, '?'))}
                  className="hit-target rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink-secondary)] cursor-pointer hover:text-[var(--ink-primary)]"
                >
                  Not sure — drop down
                </button>
              </div>
            </form>
          )}

          {/* Root Found -> Launch Repair Stack */}
          {session.stage === 'root_found' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-4">
              <div className="text-sm text-[var(--ink-secondary)]">
                Repair plan ready: <strong className="math-num text-[var(--ink-primary)]">{session.repairStack.length}</strong> rung{session.repairStack.length > 1 ? 's' : ''} back up to the original problem.
              </div>
              <Highlight variant="button" onClick={() => onUpdateSession(beginRepairStack(session))}>
                Launch Visual Repair
              </Highlight>
            </div>
          )}

          {/* Step D — Inline GSAP Repair + Climb-Back Stack */}
          {(session.stage === 'repairing' || session.stage === 'climbing') && activeRung && (
            <div className="flex flex-col gap-4 border-t border-[var(--border-hairline)] pt-5">
              <div className="flex flex-wrap items-center gap-2">
                {session.repairStack.map((r, i) => (
                  <span
                    key={`${r.nodeId}-${i}`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
                      r.completed
                        ? 'border-[var(--color-success)]/35 bg-[var(--color-success-soft)] text-[var(--color-success)]'
                        : i === session.activeRungIndex
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {r.completed ? <Check className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
                    {r.label}
                  </span>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    {activeRung.label}
                  </div>
                  <MathFormula tex={activeRung.probeKatex} className="text-lg font-bold" />
                </div>
                <WidgetHost
                  widgetId={getSkillNode(activeRung.nodeId).widgetId}
                  mode="sandbox"
                  payload={activeRung.widgetPayload}
                />
              </div>

              <form onSubmit={handleRepairVerify} className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={repairInput}
                  onChange={(e) => {
                    setRepairInput(e.target.value);
                    setRepairWrongMsg(null);
                  }}
                  placeholder={`Verify answer for ${activeRung.probeExpression.replace(/\*/g, '×').replace(/-/g, '−')}`}
                  className="hit-target flex-1 min-w-[200px] rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 math-num text-base"
                />
                <Highlight variant="button" type="submit">
                  {session.activeRungIndex + 1 === session.repairStack.length
                    ? 'Conquer Original Problem'
                    : 'Mark Repaired & Climb ↑'}
                </Highlight>
              </form>
              {repairWrongMsg && (
                <div className="rounded-lg border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] px-3.5 py-2 text-sm text-[var(--ink-primary)]">
                  ⚠ {repairWrongMsg}
                </div>
              )}
            </div>
          )}

          {/* Resolved Celebration */}
          {session.stage === 'resolved' && (
            <div className="rounded-xl border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-success)]">
                  <Check className="h-4 w-4" /> Full climb complete
                </div>
                <p className="text-sm text-[var(--ink-primary)]">
                  You repaired the root crack and conquered <strong className="math-num">{session.originalExpression.replace(/\*/g, '×').replace(/-/g, '−')} = {session.originalExpectedAnswer}</strong>.
                </p>
              </div>
              <Highlight variant="button" onClick={() => onOpenNode(session.originNodeId)}>
                Return to {getSkillNode(session.originNodeId).shortTitle}
              </Highlight>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
