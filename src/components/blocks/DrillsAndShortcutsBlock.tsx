import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Check, ArrowRight, Upload, Stethoscope, Sparkles } from 'lucide-react';
import { gsap, motionDuration } from '../../lib/gsapSetup';
import { getOpenBankQuestionsForNode, loadOpenBankJson } from '../../data/openBankAdapter';
import { detectErrorSignature } from '../../engine/diagnosticEngine';
import { answersEqual, buildQuestion, generateIsomorphicTwin } from '../../engine/mathEngine';
import type {
  AttemptRecord,
  DrillLevel,
  DrillQuestion,
  LearnerState,
  PlayableNodeId,
  TopicContent,
} from '../../types/curriculum';
import { MathFormula } from '../ui/MathFormula';
import { Highlight } from '../ui/Highlight';
import { StatusBadge } from '../ui/StatusBadge';

interface DrillsAndShortcutsBlockProps {
  nodeId: PlayableNodeId;
  content: TopicContent;
  derivationCompleted: boolean;
  learnerState: LearnerState | null;
  onDrillSolved: () => void;
  onRecordAttempt: (record: Omit<AttemptRecord, 'id' | 'timestamp'>) => void;
  onLaunchDiagnostic: (payload: {
    originNodeId: PlayableNodeId;
    originalExpression: string;
    originalExpectedAnswer: string;
    wrongAnswer: string;
  }) => void;
}

export const DrillsAndShortcutsBlock: React.FC<DrillsAndShortcutsBlockProps> = ({
  nodeId,
  content,
  derivationCompleted,
  learnerState,
  onDrillSolved,
  onRecordAttempt,
  onLaunchDiagnostic,
}) => {
  const shortcutsUnlocked = derivationCompleted || learnerState === 'fast';

  const [level, setLevel] = useState<DrillLevel>(learnerState === 'fast' ? 2 : 1);
  const [sourceMode, setSourceMode] = useState<'procedural' | 'openbank'>('procedural');
  const [bankRefresh, setBankRefresh] = useState(0);
  const [openIdx, setOpenIdx] = useState(0);
  const [question, setQuestion] = useState<DrillQuestion>(() =>
    buildQuestion(nodeId, learnerState === 'fast' ? 2 : 1)
  );
  const [isTwin, setIsTwin] = useState(false);

  const [input, setInput] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [solved, setSolved] = useState(false);
  const [lastWrongAnswer, setLastWrongAnswer] = useState('');
  const [lastElapsedMs, setLastElapsedMs] = useState<number | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const questionStartedAtRef = useRef<number>(Date.now());

  const openBankQuestions = useMemo(() => {
    void bankRefresh;
    return getOpenBankQuestionsForNode(nodeId);
  }, [nodeId, bankRefresh]);

  useEffect(() => {
    const startLvl: DrillLevel = learnerState === 'fast' ? 2 : learnerState === 'zero' ? 0 : 1;
    setLevel(startLvl);
    setSourceMode('procedural');
    setOpenIdx(0);
    setQuestion(buildQuestion(nodeId, startLvl));
    setIsTwin(false);
    setInput('');
    setWrongCount(0);
    setSolved(false);
    setLastWrongAnswer('');
  }, [nodeId, learnerState]);

  useEffect(() => {
    questionStartedAtRef.current = Date.now();
    setLastElapsedMs(null);
    const el = cardRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 8, opacity: 0.65 },
        { y: 0, opacity: 1, duration: motionDuration(0.26), ease: 'power3.out' }
      );
    }, el);
    return () => ctx.revert();
  }, [question.id]);

  const matchedSig = useMemo((): { message: string } | null => {
    if (!lastWrongAnswer || solved) return null;
    const trap = question.knownTraps[lastWrongAnswer.trim()];
    if (trap) return { message: trap.explanation };
    const sig = detectErrorSignature(question.expression, lastWrongAnswer, nodeId);
    if (sig) return { message: sig.message };
    return null;
  }, [lastWrongAnswer, question, nodeId, solved]);

  const loadNewProcedural = (nextLevel: DrillLevel) => {
    setSourceMode('procedural');
    setLevel(nextLevel);
    setQuestion(buildQuestion(nodeId, nextLevel, { excludeExpr: question.expression }));
    setIsTwin(false);
    setInput('');
    setWrongCount(0);
    setSolved(false);
    setLastWrongAnswer('');
  };

  const loadOpenBankItem = (index: number) => {
    if (openBankQuestions.length === 0) return;
    const wrapped = index % openBankQuestions.length;
    setSourceMode('openbank');
    setOpenIdx(wrapped);
    setQuestion(openBankQuestions[wrapped]);
    setIsTwin(false);
    setInput('');
    setWrongCount(0);
    setSolved(false);
    setLastWrongAnswer('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || solved) return;
    const now = Date.now();
    const elapsedMs = Math.max(100, now - questionStartedAtRef.current);
    const isCorrect = answersEqual(input, question.expectedAnswer);
    onRecordAttempt({
      nodeId,
      kind: 'drill',
      prompt: question.prompt,
      expression: question.expression,
      katex: question.katex,
      userAnswer: input.trim(),
      expectedAnswer: question.expectedAnswer,
      correct: isCorrect,
      elapsedMs,
    });
    if (isCorrect) {
      setLastElapsedMs(elapsedMs);
      setSolved(true);
      onDrillSolved();
    } else {
      questionStartedAtRef.current = now;
      setLastWrongAnswer(input.trim());
      setWrongCount((c) => c + 1);
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { x: -6 },
          { x: 0, duration: motionDuration(0.35), ease: 'elastic.out(1, 0.45)' }
        );
      }
    }
  };

  const handleTryFreshTwin = () => {
    setQuestion(generateIsomorphicTwin(question));
    setIsTwin(true);
    setInput('');
    setWrongCount(0);
    setSolved(false);
    setLastWrongAnswer('');
  };

  const handleImportJson = () => {
    const res = loadOpenBankJson(importText);
    setImportStatus(`Imported ${res.imported}, rejected ${res.rejected}.${res.errors.length ? ' ' + res.errors[0] : ''}`);
    if (res.imported > 0) {
      setBankRefresh((n) => n + 1);
      setImportText('');
    }
  };

  const levelLabels: Record<DrillLevel, string> = {
    0: 'Core',
    1: 'Standard',
    2: 'Challenge',
  };

  return (
    <section id="block-5" className="editorial-card p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Shortcuts & Practice
          </h2>
          {shortcutsUnlocked ? (
            <StatusBadge status="mastered" label="Shortcuts unlocked" />
          ) : (
            <StatusBadge status="locked" label="Finish Why It Works to unlock" />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {content.shortcuts.map((sc) =>
            shortcutsUnlocked ? (
              <div
                key={sc.id}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-4 flex flex-col gap-2"
              >
                <div className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--color-success)]" />
                  {sc.title}
                </div>
                <MathFormula tex={sc.ruleTex} className="text-sm font-semibold text-[var(--ink-primary)]" />
                <p className="text-xs text-[var(--ink-secondary)]">{sc.whenToUse}</p>
                <div className="text-xs text-[var(--ink-muted)] pt-1 border-t border-[var(--border-hairline)]">
                  e.g. <MathFormula tex={sc.exampleTex} />
                </div>
              </div>
            ) : (
              <div
                key={sc.id}
                className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-3 flex items-center justify-between gap-3 text-[var(--ink-muted)]"
              >
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>{sc.title}</span>
                </div>
                <span className="text-[11px] uppercase tracking-wider font-semibold">Locked</span>
              </div>
            )
          )}
        </div>
      </div>

      <div className="border-t border-[var(--border-hairline)] pt-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {([0, 1, 2] as DrillLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => loadNewProcedural(lvl)}
                className={`hit-target rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-colors ${sourceMode === 'procedural' && level === lvl
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
              >
                {levelLabels[lvl]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => loadOpenBankItem(openIdx)}
              className={`hit-target rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-colors ${sourceMode === 'openbank'
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
            >
              Aptitude Word Problems ({openBankQuestions.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="hit-target inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
        </div>

        {showImport && (
          <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-4 flex flex-col gap-2.5">
            <div className="text-xs text-[var(--ink-secondary)]">
              Import MIT (GSM8K) or CC-BY-4.0 (Illustrative Mathematics) JSON items:
            </div>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={3}
              placeholder='[{"id":"custom-1","source":"custom-open","license":"MIT","attribution":"...","nodeId":"bodmas","difficulty":1,"prompt":"...","expression":"12 - 2 * 4","answer":"4","steps":[{"tex":"2\\times4=8","note":"Multiply first"}]}]'
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] p-2.5 text-xs font-mono"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--ink-muted)]">{importStatus ?? ''}</span>
              <Highlight variant="button" onClick={handleImportJson}>Load</Highlight>
            </div>
          </div>
        )}

        <div
          ref={cardRef}
          className={`rounded-xl border p-5 flex flex-col gap-4 transition-colors ${
            wrongCount === 1
              ? 'border-[var(--color-accent)] pulse-accent bg-[var(--surface-canvas)]'
              : wrongCount === 2
              ? 'border-l-[3px] border-[var(--color-warning)] bg-[var(--surface-canvas)]'
              : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
            }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="text-base font-medium text-[var(--ink-primary)] prose-measure leading-relaxed">
              {question.prompt}
            </p>
            <div className="flex items-center gap-1.5">
              {isTwin && <Highlight variant="badge">Fresh Twin</Highlight>}
              {question.sourceAttribution && (
                <span className="text-[11px] font-medium text-[var(--ink-muted)] rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2 py-0.5">
                  {question.sourceAttribution}
                </span>
              )}
            </div>
          </div>

          {question.katex && (
            <div className="py-1 text-center">
              <MathFormula tex={question.katex} display className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-wrap items-center justify-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={solved}
              placeholder="Answer"
              className="hit-target w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 math-num text-lg text-center disabled:opacity-60"
            />
            {!solved ? (
              <Highlight variant="button" type="submit">Check</Highlight>
            ) : (
              <Highlight
                variant="button"
                onClick={() =>
                  sourceMode === 'openbank' ? loadOpenBankItem(openIdx + 1) : loadNewProcedural(level)
                }
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </Highlight>
            )}
          </form>

          {!solved && wrongCount === 1 && (
            <div className="rounded-lg border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-4 py-3 text-sm text-[var(--ink-primary)]">
              <strong className="text-[var(--color-accent)]">Hint 1: </strong>
              {question.nudge1Cue}
            </div>
          )}

          {!solved && wrongCount === 2 && (
            <div className="rounded-lg border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--ink-primary)]">
              <strong className="text-[var(--color-warning)]">⚠ Key step: </strong>
              {question.nudge2Breakpoint}
            </div>
          )}

          {!solved && wrongCount >= 3 && (
            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col gap-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Step-by-step → Now win a fresh twin
              </div>
              <div className="flex flex-col gap-2">
                {question.steps.map((s, i) => (
                  <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-sm">
                    <MathFormula tex={s.tex} className="font-semibold text-[var(--ink-primary)]" />
                    <span className="text-xs text-[var(--ink-secondary)]">{s.note}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <Highlight variant="button" onClick={handleTryFreshTwin}>
                  Try Fresh Twin →
                </Highlight>
              </div>
            </div>
          )}

          {!solved && wrongCount >= 1 && matchedSig && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] px-4 py-2.5 text-xs">
              <span className="text-[var(--ink-primary)]">
                <strong>Detected trap:</strong> {matchedSig.message}
              </span>
              <button
                type="button"
                onClick={() =>
                  onLaunchDiagnostic({
                    originNodeId: nodeId,
                    originalExpression: question.expression,
                    originalExpectedAnswer: question.expectedAnswer,
                    wrongAnswer: lastWrongAnswer,
                  })
                }
                className="hit-target inline-flex items-center gap-1.5 rounded-md border border-[var(--color-error)]/40 bg-[var(--surface-card)] px-2.5 py-1.5 font-semibold text-[var(--color-error)] cursor-pointer hover:bg-[var(--color-error)] hover:text-white transition-colors"
              >
                <Stethoscope className="h-3.5 w-3.5" />
                Trace Root Cause →
              </button>
            </div>
          )}

          {solved && (
            <div className="rounded-lg border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] px-4 py-2.5 text-sm font-medium text-[var(--color-success)] flex items-center justify-center gap-2 math-num">
              <Check className="h-4 w-4" />
              {isTwin ? 'Nailed the fresh twin.' : 'Correct.'}
              {lastElapsedMs !== null && ` · ${(lastElapsedMs / 1000).toFixed(1)}s`}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
