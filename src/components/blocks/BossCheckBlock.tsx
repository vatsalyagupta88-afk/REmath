import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, RotateCcw } from 'lucide-react';
import { gsap, Flip, motionDuration } from '../../lib/gsapSetup';
import { getSkillNode } from '../../data/skillGraph';
import type { PlayableNodeId, TopicContent } from '../../types/curriculum';
import { WidgetHost } from '../WidgetHost';
import { MathFormula } from '../ui/MathFormula';
import { StatusBadge } from '../ui/StatusBadge';
import { Highlight } from '../ui/Highlight';

type BossTab = 'debugBot' | 'parsons' | 'reverseSandbox';

interface BossCheckBlockProps {
  nodeId: PlayableNodeId;
  content: TopicContent;
  bossCompleted: boolean;
  onCompleteBoss: () => void;
}

export const BossCheckBlock: React.FC<BossCheckBlockProps> = ({
  nodeId,
  content,
  bossCompleted,
  onCompleteBoss,
}) => {
  const node = getSkillNode(nodeId);
  const [tab, setTab] = useState<BossTab>('debugBot');

  const bot = content.bossChallenges.debugBot;
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  const [pickedCounter, setPickedCounter] = useState<string | null>(null);

  const parsons = content.bossChallenges.parsons;
  const [pool, setPool] = useState(() => [...parsons.cards].reverse());
  const [ordered, setOrdered] = useState<typeof parsons.cards>([]);
  const [parsonsFeedback, setParsonsFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const parsonsContainerRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const [sandboxPassed, setSandboxPassed] = useState(false);

  useEffect(() => {
    setTab('debugBot');
    setPickedLine(null);
    setPickedCounter(null);
    setPool([...content.bossChallenges.parsons.cards].reverse());
    setOrdered([]);
    setParsonsFeedback('idle');
    setSandboxPassed(false);
  }, [nodeId, content]);

  useEffect(() => {
    if (!flipStateRef.current || !parsonsContainerRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;
    const targets = parsonsContainerRef.current.querySelectorAll('[data-flip-id]');
    Flip.from(state, {
      targets,
      duration: motionDuration(0.32),
      ease: 'expo.out',
    });
  }, [pool, ordered]);

  const captureParsonsFlip = () => {
    if (parsonsContainerRef.current) {
      flipStateRef.current = Flip.getState(parsonsContainerRef.current.querySelectorAll('[data-flip-id]'));
    }
  };

  const botLineCorrect = pickedLine === bot.brokenLineIndex;
  const botCounterObj = bot.counterexampleOptions.find((c) => c.id === pickedCounter);
  const botSolved = botLineCorrect && Boolean(botCounterObj?.isCorrect);

  useEffect(() => {
    if ((botSolved || parsonsFeedback === 'ok' || sandboxPassed) && !bossCompleted) {
      onCompleteBoss();
    }
  }, [botSolved, parsonsFeedback, sandboxPassed, bossCompleted, onCompleteBoss]);

  const moveCardToOrdered = (id: string) => {
    const card = pool.find((c) => c.id === id);
    if (!card) return;
    captureParsonsFlip();
    setPool((prev) => prev.filter((c) => c.id !== id));
    setOrdered((prev) => [...prev, card]);
    setParsonsFeedback('idle');
  };

  const removeCardFromOrdered = (id: string) => {
    const card = ordered.find((c) => c.id === id);
    if (!card) return;
    captureParsonsFlip();
    setOrdered((prev) => prev.filter((c) => c.id !== id));
    setPool((prev) => [...prev, card]);
    setParsonsFeedback('idle');
  };

  const swapOrdered = (i: number, j: number) => {
    if (j < 0 || j >= ordered.length) return;
    captureParsonsFlip();
    setOrdered((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    setParsonsFeedback('idle');
  };

  const checkParsons = () => {
    const ids = ordered.map((c) => c.id);
    const exact =
      ids.length === parsons.correctOrderIds.length &&
      ids.every((id, idx) => id === parsons.correctOrderIds[idx]);
    setParsonsFeedback(exact ? 'ok' : 'wrong');
    if (!exact && parsonsContainerRef.current) {
      gsap.fromTo(
        parsonsContainerRef.current,
        { x: -5 },
        { x: 0, duration: motionDuration(0.35), ease: 'elastic.out(1, 0.45)' }
      );
    }
  };

  const tabBtn = (id: BossTab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`hit-target rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer transition-colors ${
        tab === id
          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
          : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
      }`}
    >
      {label}
    </button>
  );

  return (
    <section id="block-6" className="editorial-card p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">
          Verify Mastery
        </h2>
        {bossCompleted ? (
          <StatusBadge status="mastered" label="Verified" />
        ) : (
          <StatusBadge status="ready" label="Clear any one" />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tabBtn('debugBot', `Debug ${bot.botName}`)}
        {tabBtn('parsons', 'Order Proof')}
        {tabBtn('reverseSandbox', 'Reverse Build')}
      </div>

      {tab === 'debugBot' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-[var(--ink-secondary)]">
              Tap the exact line where {bot.botName}’s logic broke:
            </span>
            <MathFormula tex={bot.problemTex} className="text-base font-bold text-[var(--ink-primary)]" />
          </div>

          <div className="flex flex-col gap-2">
            {bot.lines.map((line, i) => {
              const selected = pickedLine === i;
              const isBroken = i === bot.brokenLineIndex;
              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => setPickedLine(i)}
                  className={`hit-target rounded-xl border p-3.5 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                    selected && isBroken
                      ? 'border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)]'
                      : selected
                      ? 'border-[var(--color-error)]/40 bg-[var(--color-error-soft)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--color-accent)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="math-num text-xs font-bold text-[var(--ink-muted)] w-6">L{i + 1}</span>
                    <MathFormula tex={line.tex} className="text-sm sm:text-base font-semibold text-[var(--ink-primary)]" />
                  </div>
                </button>
              );
            })}
          </div>

          {pickedLine !== null && !botLineCorrect && (
            <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
              That line holds — check where the rule actually broke.
            </div>
          )}

          {botLineCorrect && (
            <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4">
              <div className="rounded-lg border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]">
                <strong className="text-[var(--color-warning)]">⚠ Caught: </strong>
                {bot.brokenReason}
              </div>
              <div className="text-sm font-medium text-[var(--ink-primary)]">{bot.counterexamplePrompt}</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {bot.counterexampleOptions.map((opt) => {
                  const chosen = pickedCounter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPickedCounter(opt.id)}
                      className={`rounded-xl border p-3 text-left cursor-pointer transition-colors flex flex-col gap-1.5 ${
                        chosen && opt.isCorrect
                          ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]'
                          : chosen
                          ? 'border-[var(--color-error)]/40 bg-[var(--color-error-soft)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--color-accent)]'
                      }`}
                    >
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">{opt.label}</span>
                      <MathFormula tex={opt.valueTex} className="text-xs text-[var(--ink-secondary)]" />
                    </button>
                  );
                })}
              </div>
              {botCounterObj && (
                <div className={`text-xs font-medium ${botCounterObj.isCorrect ? 'text-[var(--color-success)]' : 'text-[var(--ink-secondary)]'}`}>
                  {botCounterObj.isCorrect ? '✓ ' : ''}{botCounterObj.note}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'parsons' && (
        <div ref={parsonsContainerRef} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--ink-secondary)]">{parsons.prompt}</span>
            <button
              type="button"
              onClick={() => {
                captureParsonsFlip();
                setPool([...parsons.cards].reverse());
                setOrdered([]);
                setParsonsFeedback('idle');
              }}
              className="hit-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Cards
              </div>
              {pool.map((c) => (
                <button
                  key={c.id}
                  data-flip-id={`parsons-${c.id}`}
                  type="button"
                  onClick={() => moveCardToOrdered(c.id)}
                  className="hit-target rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 text-left hover:border-[var(--color-accent)] cursor-pointer flex flex-col gap-1"
                >
                  <MathFormula tex={c.tex} className="text-sm font-semibold text-[var(--ink-primary)]" />
                </button>
              ))}
              {pool.length === 0 && (
                <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-3 text-xs text-[var(--ink-muted)]">
                  Remember to leave out the 1 invalid trap card.
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Your Sequence
              </div>
              {ordered.map((c, i) => (
                <div
                  key={c.id}
                  data-flip-id={`parsons-${c.id}`}
                  className="rounded-xl border-2 border-[var(--color-accent)]/35 bg-[var(--surface-card)] p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="math-num text-xs font-bold text-[var(--color-accent)]">{i + 1}.</span>
                    <MathFormula tex={c.tex} className="text-sm font-semibold text-[var(--ink-primary)]" />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => swapOrdered(i, i - 1)}
                      disabled={i === 0}
                      className="rounded border border-[var(--border-hairline)] p-1.5 disabled:opacity-30 cursor-pointer"
                      aria-label="Move card up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => swapOrdered(i, i + 1)}
                      disabled={i === ordered.length - 1}
                      className="rounded border border-[var(--border-hairline)] p-1.5 disabled:opacity-30 cursor-pointer"
                      aria-label="Move card down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCardFromOrdered(c.id)}
                      className="rounded border border-[var(--border-hairline)] px-2 py-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--color-error)] cursor-pointer"
                    >
                      Out
                    </button>
                  </div>
                </div>
              ))}
              {ordered.length === 0 && (
                <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-4 text-xs text-[var(--ink-muted)] text-center">
                  Tap cards on the left to build the proof.
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              {parsonsFeedback === 'ok' && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-success)]">
                  <Check className="h-4 w-4" /> Valid proof! ({parsons.distractorReason})
                </span>
              )}
              {parsonsFeedback === 'wrong' && (
                <span className="text-sm text-[var(--color-warning)] font-medium">
                  ⚠ {ordered.some((c) => c.id === parsons.distractorId)
                    ? `Drop the flawed card: ${parsons.distractorReason}`
                    : 'Check the sequence of steps.'}
                </span>
              )}
            </div>
            <Highlight variant="button" onClick={checkParsons} disabled={ordered.length === 0}>
              Verify Order
            </Highlight>
          </div>
        </div>
      )}

      {tab === 'reverseSandbox' && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                {content.bossChallenges.reverseSandbox.prompt}
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                {content.bossChallenges.reverseSandbox.hint}
              </div>
            </div>
            <StatusBadge
              status={sandboxPassed ? 'mastered' : 'ready'}
              label={sandboxPassed ? 'Target reached!' : content.bossChallenges.reverseSandbox.targetLabel}
            />
          </div>

          <WidgetHost
            widgetId={node.widgetId}
            mode="boss"
            payload={content.bossChallenges.reverseSandbox.widgetPayload}
            onResult={(res) => {
              if (res.passed) setSandboxPassed(true);
            }}
          />
        </div>
      )}
    </section>
  );
};
