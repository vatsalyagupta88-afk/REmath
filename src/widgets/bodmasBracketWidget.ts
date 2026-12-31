import { gsap, Draggable, Flip, motionDuration } from '../lib/gsapSetup';
import { safeEvaluate, normalizeMathExpression } from '../engine/mathEngine';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface Token {
  id: string;
  kind: 'num' | 'op' | 'lparen' | 'rparen';
  value: string;
  display: string;
  fresh?: boolean;
}

interface BodmasPayload {
  expression?: string;
  target?: number;
  mode?: 'collapse' | 'parenthesize';
  allowAnyOrder?: boolean;
}

const BIANSHI_EXPRESSIONS = [
  '48 / 6 * 2 - 4',
  '36 - 2 * (7 - 3)',
  '18 - 5 + 4 * 2',
  '60 / 5 * (8 - 5)',
];

let uid = 1;
function makeToken(kind: Token['kind'], value: string, fresh = false): Token {
  uid += 1;
  const display =
    value === '*' ? '×' : value === '/' ? '÷' : value === '-' ? '−' : value;
  return { id: `tok-${uid}`, kind, value, display, fresh };
}

function tokenizeExpression(expr: string): Token[] {
  const norm = normalizeMathExpression(expr).replace(/\s+/g, '');
  const tokens: Token[] = [];
  let i = 0;
  while (i < norm.length) {
    const ch = norm[i];
    if (ch === '(') {
      tokens.push(makeToken('lparen', '('));
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push(makeToken('rparen', ')'));
      i += 1;
      continue;
    }
    if (
      ch === '+' ||
      ch === '*' ||
      ch === '/' ||
      (ch === '-' && tokens.length > 0 && (tokens[tokens.length - 1].kind === 'num' || tokens[tokens.length - 1].kind === 'rparen'))
    ) {
      tokens.push(makeToken('op', ch));
      i += 1;
      continue;
    }
    let numStr = '';
    if (ch === '-') {
      numStr += '-';
      i += 1;
    }
    while (i < norm.length && /[\d.]/.test(norm[i])) {
      numStr += norm[i];
      i += 1;
    }
    if (numStr) {
      tokens.push(makeToken('num', numStr));
    } else {
      i += 1;
    }
  }
  return tokens;
}

function opPrecedence(op: string): number {
  if (op === '*' || op === '/') return 2;
  return 1;
}

function findNextValidOpIndex(tokens: Token[]): number {
  const depths: number[] = [];
  let d = 0;
  for (const t of tokens) {
    if (t.kind === 'lparen') {
      d += 1;
      depths.push(d);
    } else if (t.kind === 'rparen') {
      depths.push(d);
      d = Math.max(0, d - 1);
    } else {
      depths.push(d);
    }
  }

  let bestIdx = -1;
  let bestDepth = -1;
  let bestPrec = -1;

  for (let i = 1; i < tokens.length - 1; i++) {
    const t = tokens[i];
    if (t.kind !== 'op') continue;
    if (tokens[i - 1].kind !== 'num' || tokens[i + 1].kind !== 'num') continue;
    const depth = depths[i];
    const prec = opPrecedence(t.value);
    if (depth > bestDepth || (depth === bestDepth && prec > bestPrec)) {
      bestDepth = depth;
      bestPrec = prec;
      bestIdx = i;
    }
  }

  return bestIdx;
}

function detectWrongOpSignature(tokens: Token[], chosenIdx: number): string {
  const validIdx = findNextValidOpIndex(tokens);
  if (validIdx === -1) return 'bracket_clutter_error';
  const chosenOp = tokens[chosenIdx]?.value;
  const validOp = tokens[validIdx]?.value;
  if ((chosenOp === '-' || chosenOp === '+') && (validOp === '*' || validOp === '/')) {
    return 'left_to_right_trap';
  }
  if (chosenOp === '*' && validOp === '/' && chosenIdx > validIdx) {
    return 'div_mul_order_trap';
  }
  if (chosenOp === '+' && validOp === '-' && chosenIdx > validIdx) {
    return 'grouped_sub_add';
  }
  return 'bracket_clutter_error';
}

function formatTokensToString(tokens: Token[]): string {
  return tokens.map((t) => (t.kind === 'op' ? ` ${t.display} ` : t.display)).join('');
}

/**
 * Persistent-DOM 60fps BODMAS Priority Bracket Builder.
 * Tiles live as persistent DOM nodes in tileMap so GSAP Flip glides siblings seamlessly
 * when any sub-expression collapses into its evaluated tile.
 */
export class BodmasBracketWidget implements MathWidgetPlugin {
  id = 'bodmas-bracket-builder';

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private draggables: Draggable[] = [];
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];
  private onStatusChange?: WidgetMountConfig['onStatusChange'];

  private mode: WidgetMode = 'sandbox';
  private expression = '10 - 2 * 3';
  private tokens: Token[] = [];
  private history: string[] = [];
  private bianshiIdx = 0;
  private parenthesizeTarget: number | null = null;
  private parenSpan: [number, number] | null = null;
  private derivTl: gsap.core.Timeline | null = null;
  private solved = false;
  private animating = false;
  private allowAnyOrder = false;

  // Persistent DOM references for fluid 60fps motion
  private tileMap = new Map<string, HTMLButtonElement>();
  private tileRowEl: HTMLElement | null = null;
  private haloEl: HTMLElement | null = null;
  private handleEl: HTMLElement | null = null;
  private quickPairsEl: HTMLElement | null = null;
  private statusEl: HTMLElement | null = null;
  private traceEl: HTMLElement | null = null;
  private hoveredOpIdx = -1;

  onResult(callback: (result: WidgetResult) => void): void {
    this.resultCallback = callback;
  }

  mount(container: HTMLElement, config: WidgetMountConfig): () => void {
    this.container = container;
    this.onTimelineReady = config.onTimelineReady;
    this.onStatusChange = config.onStatusChange;
    this.mode = config.mode;
    this.applyPayload(config.payload);
    this.buildStage();

    return () => {
      this.cleanup();
      this.tileMap.clear();
      if (this.container) this.container.innerHTML = '';
      this.container = null;
    };
  }

  setVariant(mode: WidgetMode, payload?: unknown): void {
    this.mode = mode;
    if (mode === 'bianshi' && !payload) {
      this.expression = BIANSHI_EXPRESSIONS[this.bianshiIdx % BIANSHI_EXPRESSIONS.length];
      this.bianshiIdx += 1;
      this.parenthesizeTarget = null;
    } else {
      this.applyPayload(payload);
    }
    this.buildStage();
  }

  playNudge(level: 1 | 2): void {
    if (!this.container || this.mode === 'derivation') return;
    const validIdx = findNextValidOpIndex(this.tokens);
    if (validIdx === -1) return;
    const triplet = [this.tokens[validIdx - 1], this.tokens[validIdx], this.tokens[validIdx + 1]]
      .map((t) => (t ? this.tileMap.get(t.id) : null))
      .filter((el): el is HTMLButtonElement => Boolean(el));

    if (!this.ctx || triplet.length === 0) return;
    this.ctx.add(() => {
      if (level === 1) {
        gsap.fromTo(
          triplet,
          { y: 0, scale: 1 },
          {
            y: -6,
            scale: 1.06,
            duration: motionDuration(0.24),
            stagger: 0.03,
            yoyo: true,
            repeat: 3,
            ease: 'sine.inOut',
          }
        );
        this.positionHaloAroundTriplet(validIdx, 'accent');
      } else {
        this.positionHaloAroundTriplet(validIdx, 'warning');
        this.setStatus(
          `⚠ Highest priority right now: ${this.tokens[validIdx - 1].display} ${this.tokens[validIdx].display} ${this.tokens[validIdx + 1].display}`,
          'warning'
        );
      }
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as BodmasPayload;
    this.allowAnyOrder = Boolean(p.allowAnyOrder);
    if (this.mode === 'boss' && p.mode === 'parenthesize') {
      this.expression = p.expression ?? '18 - 6 / 2 + 1';
      this.parenthesizeTarget = typeof p.target === 'number' ? p.target : 7;
      this.parenSpan = null;
    } else if (p.expression) {
      this.expression = p.expression;
      this.parenthesizeTarget = null;
    } else if (this.mode === 'derivation') {
      this.expression = '10 - 2 * 3';
      this.parenthesizeTarget = null;
    } else {
      this.expression = this.expression || '10 - 2 * 3';
      this.parenthesizeTarget = null;
    }
    this.tokens = tokenizeExpression(this.expression);
    this.history = [formatTokensToString(this.tokens)];
    this.solved = false;
    this.animating = false;
    this.hoveredOpIdx = -1;
  }

  private cleanup(): void {
    this.draggables.forEach((d) => d.kill());
    this.draggables = [];
    this.derivTl?.kill();
    this.derivTl = null;
    this.ctx?.revert();
    this.ctx = null;
  }

  private createTileElement(t: Token): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.tokenId = t.id;
    btn.textContent = t.display;
    this.styleTileElement(btn, t);
    btn.addEventListener('click', () => {
      const idx = this.tokens.findIndex((tok) => tok.id === t.id);
      if (idx !== -1 && this.tokens[idx].kind === 'op') {
        this.handleAttemptOp(idx);
      } else if (idx !== -1 && this.tokens[idx].kind === 'num') {
        // Clicking a number next to a single valid operator or adjacent operator checks sensibly
        const leftOp = idx - 1 >= 1 && this.tokens[idx - 1].kind === 'op' ? idx - 1 : -1;
        const rightOp = idx + 1 < this.tokens.length - 1 && this.tokens[idx + 1].kind === 'op' ? idx + 1 : -1;
        const valid = findNextValidOpIndex(this.tokens);
        if (leftOp === valid) this.handleAttemptOp(leftOp);
        else if (rightOp === valid) this.handleAttemptOp(rightOp);
        else if (rightOp !== -1) this.handleAttemptOp(rightOp);
        else if (leftOp !== -1) this.handleAttemptOp(leftOp);
      }
    });
    return btn;
  }

  private styleTileElement(btn: HTMLButtonElement, t: Token): void {
    let cls =
      'bodmas-tile math-num inline-flex items-center justify-center rounded-xl border font-bold select-none will-change-transform ';
    if (t.kind === 'lparen' || t.kind === 'rparen') {
      cls += 'px-2 h-12 min-w-[28px] text-xl border-transparent text-[var(--ink-muted)] bg-transparent';
    } else if (t.kind === 'op') {
      cls +=
        'hit-target px-3.5 h-12 text-xl cursor-pointer border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:border-[var(--color-accent)] transition-colors';
    } else if (t.fresh) {
      cls +=
        'hit-target px-4 h-12 text-xl cursor-pointer border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)] shadow-sm';
    } else {
      cls +=
        'hit-target px-4 h-12 text-xl cursor-pointer border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-sm';
    }
    btn.className = cls;
  }

  private positionHaloAroundTriplet(opIdx: number, tone: 'accent' | 'warning' | 'hide'): void {
    if (!this.haloEl || !this.tileRowEl || tone === 'hide' || opIdx < 1 || opIdx >= this.tokens.length - 1) {
      if (this.haloEl) {
        gsap.to(this.haloEl, { opacity: 0, scale: 0.96, duration: motionDuration(0.16), overwrite: 'auto' });
      }
      return;
    }
    const leftEl = this.tileMap.get(this.tokens[opIdx - 1].id);
    const rightEl = this.tileMap.get(this.tokens[opIdx + 1].id);
    const stageEl = this.tileRowEl.parentElement;
    if (!leftEl || !rightEl || !stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const lRect = leftEl.getBoundingClientRect();
    const rRect = rightEl.getBoundingClientRect();

    const x = lRect.left - stageRect.left - 6;
    const y = Math.min(lRect.top, rRect.top) - stageRect.top - 6;
    const w = rRect.right - lRect.left + 12;
    const h = Math.max(lRect.height, rRect.height) + 12;

    this.haloEl.style.borderColor =
      tone === 'warning' ? 'var(--color-warning)' : 'var(--color-accent)';
    this.haloEl.style.backgroundColor =
      tone === 'warning' ? 'rgba(217, 119, 6, 0.08)' : 'rgba(37, 99, 235, 0.07)';

    gsap.to(this.haloEl, {
      x,
      y,
      width: w,
      height: h,
      opacity: 1,
      scale: 1,
      duration: motionDuration(0.18),
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  private updateHoverLift(nextOpIdx: number): void {
    if (this.hoveredOpIdx === nextOpIdx) return;
    this.hoveredOpIdx = nextOpIdx;

    this.tokens.forEach((t, idx) => {
      const el = this.tileMap.get(t.id);
      if (!el) return;
      const inTriplet = nextOpIdx !== -1 && (idx === nextOpIdx - 1 || idx === nextOpIdx || idx === nextOpIdx + 1);
      gsap.to(el, {
        y: inTriplet ? -5 : 0,
        scale: inTriplet ? 1.05 : 1,
        duration: motionDuration(0.18),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });

    if (nextOpIdx !== -1) {
      this.positionHaloAroundTriplet(nextOpIdx, 'accent');
    } else {
      this.positionHaloAroundTriplet(-1, 'hide');
    }
  }

  private setStatus(msg: string, tone: 'neutral' | 'accent' | 'warning' | 'success'): void {
    this.onStatusChange?.(msg);
    if (!this.statusEl) return;
    const base = 'rounded-lg border px-3.5 py-2.5 text-sm leading-snug transition-colors ';
    if (tone === 'success') {
      this.statusEl.className =
        base + 'border-[var(--color-success)]/35 bg-[var(--color-success-soft)] text-[var(--color-success)] font-medium';
      this.statusEl.textContent = `✓ ${msg}`;
    } else if (tone === 'warning') {
      this.statusEl.className =
        base + 'border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--ink-primary)]';
      this.statusEl.textContent = msg.startsWith('⚠') ? msg : `⚠ ${msg}`;
    } else if (tone === 'accent') {
      this.statusEl.className =
        base + 'border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] text-[var(--color-accent)]';
      this.statusEl.textContent = msg;
    } else {
      this.statusEl.className =
        base + 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]';
      this.statusEl.textContent = msg;
    }
  }

  private syncQuickPairsAndTrace(): void {
    if (this.quickPairsEl) {
      if (this.solved) {
        this.quickPairsEl.innerHTML = '';
        if (this.handleEl) {
          gsap.to(this.handleEl, { opacity: 0, scale: 0.9, duration: motionDuration(0.2), pointerEvents: 'none' });
        }
      } else {
        const pairs: { opIdx: number; label: string }[] = [];
        for (let i = 1; i < this.tokens.length - 1; i++) {
          if (this.tokens[i].kind === 'op' && this.tokens[i - 1].kind === 'num' && this.tokens[i + 1].kind === 'num') {
            pairs.push({
              opIdx: i,
              label: `${this.tokens[i - 1].display} ${this.tokens[i].display} ${this.tokens[i + 1].display}`,
            });
          }
        }
        this.quickPairsEl.innerHTML = pairs
          .map(
            (vp) =>
              `<button type="button" data-pick-op="${vp.opIdx}" class="px-3 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs math-num font-medium text-[var(--ink-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] cursor-pointer transition-colors">${vp.label}</button>`
          )
          .join('');
        this.quickPairsEl.querySelectorAll('[data-pick-op]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.handleAttemptOp(Number(btn.getAttribute('data-pick-op')));
          });
        });
      }
    }

    if (this.traceEl) {
      this.traceEl.innerHTML =
        `<span class="text-xs font-medium text-[var(--ink-muted)] mr-1">Steps:</span>` +
        this.history
          .map((line, i) => {
            const isLast = i === this.history.length - 1;
            return `<span class="math-num text-sm px-2.5 py-1 rounded-md border ${
              isLast && this.solved
                ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)] font-bold'
                : isLast
                ? 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] font-semibold'
                : 'border-transparent text-[var(--ink-muted)]'
            }">${line}</span>`;
          })
          .join('<span class="text-[var(--ink-muted)] text-xs">=</span>');
    }
  }

  private handleAttemptOp(opIdx: number): void {
    if (!this.container || !this.tileRowEl || this.solved || this.animating) return;
    if (opIdx < 1 || opIdx >= this.tokens.length - 1) return;
    if (this.tokens[opIdx - 1].kind !== 'num' || this.tokens[opIdx + 1].kind !== 'num') return;

    const validIdx = findNextValidOpIndex(this.tokens);

    if (opIdx === validIdx || this.allowAnyOrder) {
      this.animating = true;
      this.updateHoverLift(-1);

      const leftTok = this.tokens[opIdx - 1];
      const opTok = this.tokens[opIdx];
      const rightTok = this.tokens[opIdx + 1];
      const prevPairLabel = `${leftTok.display} ${opTok.display} ${rightTok.display}`;

      const val = safeEvaluate(`(${leftTok.value}) ${opTok.value} (${rightTok.value})`);
      const replacement = makeToken('num', String(val), true);

      // Determine whether immediate enclosing parens around this triplet also collapse: ( 6 - 2 ) -> 4
      let removeStart = opIdx - 1;
      let removeEnd = opIdx + 1;
      if (
        removeStart - 1 >= 0 &&
        removeEnd + 1 < this.tokens.length &&
        this.tokens[removeStart - 1].kind === 'lparen' &&
        this.tokens[removeEnd + 1].kind === 'rparen'
      ) {
        removeStart -= 1;
        removeEnd += 1;
      }

      const removedTokens = this.tokens.slice(removeStart, removeEnd + 1);
      const removedEls = removedTokens
        .map((t) => this.tileMap.get(t.id))
        .filter((el): el is HTMLButtonElement => Boolean(el));

      // Clear fresh flag on older tokens
      for (const tok of this.tokens) {
        if (tok.fresh) {
          tok.fresh = false;
          const el = this.tileMap.get(tok.id);
          if (el) this.styleTileElement(el, tok);
        }
      }

      const survivingTokens = [
        ...this.tokens.slice(0, removeStart),
        ...this.tokens.slice(removeEnd + 1),
      ];
      const survivingEls = survivingTokens
        .map((t) => this.tileMap.get(t.id))
        .filter((el): el is HTMLButtonElement => Boolean(el));

      this.ctx?.add(() => {
        // Step 1: Converge the collapsing group smoothly inward (140ms)
        gsap.to(removedEls, {
          scale: 0.55,
          opacity: 0,
          duration: motionDuration(0.16),
          ease: 'power2.in',
          onComplete: () => {
            // Step 2: Capture Flip state on actual live surviving DOM nodes!
            const flipState = Flip.getState(survivingEls);

            // Mutate live DOM in place without wiping innerHTML
            const newTileEl = this.createTileElement(replacement);
            this.tileMap.set(replacement.id, newTileEl);

            const anchorBefore = removedEls[0];
            if (anchorBefore && anchorBefore.parentNode === this.tileRowEl) {
              this.tileRowEl!.insertBefore(newTileEl, anchorBefore);
            } else {
              this.tileRowEl!.appendChild(newTileEl);
            }

            for (const tok of removedTokens) {
              const el = this.tileMap.get(tok.id);
              el?.remove();
              this.tileMap.delete(tok.id);
            }

            this.tokens = [
              ...this.tokens.slice(0, removeStart),
              replacement,
              ...this.tokens.slice(removeEnd + 1),
            ];
            this.history.push(formatTokensToString(this.tokens));

            if (this.handleEl) {
              gsap.to(this.handleEl, { x: 0, y: 0, duration: motionDuration(0.34), ease: 'expo.out' });
            }

            // Step 3: Fluid 60fps Flip glide on surviving siblings + spring pop on the newly forged tile!
            Flip.from(flipState, {
              duration: motionDuration(0.38),
              ease: 'expo.out',
              simple: true,
            });

            gsap.fromTo(
              newTileEl,
              { scale: 0.45, opacity: 0, y: 6 },
              {
                scale: 1,
                opacity: 1,
                y: 0,
                duration: motionDuration(0.38),
                ease: 'back.out(1.85)',
                onComplete: () => {
                  this.animating = false;
                },
              }
            );

            if (this.tokens.length === 1) {
              this.solved = true;
              newTileEl.className =
                'bodmas-tile math-num hit-target px-5 h-12 text-xl inline-flex items-center justify-center rounded-xl border-2 border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)] font-bold shadow-sm';
              this.setStatus(`${prevPairLabel} → ${this.tokens[0].display}. Expression solved.`, 'success');
              this.syncQuickPairsAndTrace();
              this.resultCallback?.({ passed: true, userAnswer: this.tokens[0].value });
            } else {
              this.setStatus(`${prevPairLabel} → ${replacement.display}. Snap the next highest priority.`, 'accent');
              this.syncQuickPairsAndTrace();
            }
          },
        });
      });
    } else {
      // Smooth elastic rejection without destroying DOM
      this.updateHoverLift(-1);
      const sig = detectWrongOpSignature(this.tokens, opIdx);
      const badLeft = this.tokens[opIdx - 1]?.display ?? '';
      const badOp = this.tokens[opIdx]?.display ?? '';
      const badRight = this.tokens[opIdx + 1]?.display ?? '';
      const msg =
        sig === 'left_to_right_trap'
          ? `${badLeft} ${badOp} ${badRight} waits until higher-priority ×/÷ or ( ) collapse.`
          : sig === 'div_mul_order_trap'
          ? `÷ and × share equal priority — collapse the leftmost pair before ${badLeft} ${badOp} ${badRight}.`
          : sig === 'grouped_sub_add'
          ? `− and + share equal priority — go left-to-right before ${badLeft} ${badOp} ${badRight}.`
          : `Clear inner brackets first before ${badLeft} ${badOp} ${badRight}.`;

      this.setStatus(msg, 'warning');
      this.positionHaloAroundTriplet(opIdx, 'warning');

      const badTripletEls = [
        this.tileMap.get(this.tokens[opIdx - 1].id),
        this.tileMap.get(this.tokens[opIdx].id),
        this.tileMap.get(this.tokens[opIdx + 1].id),
      ].filter((el): el is HTMLButtonElement => Boolean(el));

      this.ctx?.add(() => {
        gsap.to(badTripletEls, {
          keyframes: [{ x: -7 }, { x: 7 }, { x: -5 }, { x: 4 }, { x: 0 }],
          duration: motionDuration(0.36),
          ease: 'power2.out',
        });
        if (this.handleEl) {
          gsap.to(this.handleEl, { x: 0, y: 0, duration: motionDuration(0.42), ease: 'elastic.out(1, 0.5)' });
        }
      });

      this.resultCallback?.({ passed: false, errorSignature: sig });
    }
  }

  private buildStage(): void {
    if (!this.container) return;
    this.cleanup();
    this.tileMap.clear();

    if (this.mode === 'derivation') {
      this.renderDerivation();
      return;
    }

    if (this.mode === 'boss' && this.parenthesizeTarget !== null) {
      this.renderParenthesizeBoss();
      return;
    }

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            Priority Collapse Stage
          </div>
          <div class="flex items-center gap-2">
            ${
              this.mode === 'bianshi'
                ? `<button type="button" data-action="next-bianshi" class="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer">Next Expression</button>`
                : ''
            }
            <button type="button" data-action="reset" class="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer">Reset</button>
          </div>
        </div>

        <div class="bodmas-stage relative rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 sm:p-7 min-h-[164px] flex flex-col items-center justify-center gap-5 overflow-hidden">
          <div class="bodmas-halo pointer-events-none absolute top-0 left-0 rounded-2xl border-2 opacity-0" style="width:0;height:0;"></div>
          <div class="bodmas-tile-row relative z-10 flex flex-wrap items-center justify-center gap-2"></div>

          <div class="flex flex-col items-center gap-2.5 w-full relative z-10">
            <div class="priority-frame-handle hit-target inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border-2 border-[var(--color-accent)] bg-[var(--surface-card)] text-[var(--color-accent)] text-sm font-semibold shadow-sm cursor-grab active:cursor-grabbing will-change-transform" style="touch-action: none;">
              <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="3" r="1.5"/><circle cx="11" cy="3" r="1.5"/>
                <circle cx="3" cy="8" r="1.5"/><circle cx="11" cy="8" r="1.5"/>
                <circle cx="3" cy="13" r="1.5"/><circle cx="11" cy="13" r="1.5"/>
              </svg>
              <span>[ Priority Frame ]</span>
            </div>
            <div class="bodmas-quick-pairs flex flex-wrap items-center justify-center gap-1.5"></div>
          </div>
        </div>

        <div class="bodmas-status rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--ink-secondary)]">
          ${this.allowAnyOrder ? 'Any order is allowed here. Snap whichever pair you like.' : 'Drag the blue frame onto the highest-priority operator (or tap it directly).'}
        </div>

        <div class="bodmas-trace flex flex-wrap items-center gap-1.5 pt-0.5"></div>
      </div>
    `;

    this.tileRowEl = this.container.querySelector('.bodmas-tile-row');
    this.haloEl = this.container.querySelector('.bodmas-halo');
    this.handleEl = this.container.querySelector('.priority-frame-handle');
    this.quickPairsEl = this.container.querySelector('.bodmas-quick-pairs');
    this.statusEl = this.container.querySelector('.bodmas-status');
    this.traceEl = this.container.querySelector('.bodmas-trace');

    for (const tok of this.tokens) {
      const btn = this.createTileElement(tok);
      this.tileMap.set(tok.id, btn);
      this.tileRowEl?.appendChild(btn);
    }

    this.syncQuickPairsAndTrace();

    this.ctx = gsap.context(() => {
      const tiles = Array.from(this.tileMap.values());
      gsap.fromTo(
        tiles,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: motionDuration(0.32), stagger: 0.03, ease: 'power3.out' }
      );

      if (this.handleEl) {
        const handle = this.handleEl;
        const self = this;
        const findNearestOp = () => {
          const hRect = handle.getBoundingClientRect();
          const hCx = hRect.left + hRect.width / 2;
          const hCy = hRect.top + hRect.height / 2;
          let bestIdx = -1;
          let bestDist = 78;
          self.tokens.forEach((tok, idx) => {
            if (tok.kind !== 'op') return;
            if (self.tokens[idx - 1]?.kind !== 'num' || self.tokens[idx + 1]?.kind !== 'num') return;
            const el = self.tileMap.get(tok.id);
            if (!el) return;
            const r = el.getBoundingClientRect();
            const dist = Math.hypot(hCx - (r.left + r.width / 2), hCy - (r.top + r.height / 2));
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = idx;
            }
          });
          return bestIdx;
        };

        const d = Draggable.create(handle, {
          type: 'x,y',
          bounds: this.container!,
          onPress() {
            gsap.to(handle, { scale: 1.05, duration: motionDuration(0.15), ease: 'power2.out' });
          },
          onDrag() {
            const nearest = findNearestOp();
            self.updateHoverLift(nearest);
          },
          onDragEnd() {
            gsap.to(handle, { scale: 1, duration: motionDuration(0.18) });
            const nearest = findNearestOp();
            if (nearest !== -1) {
              self.handleAttemptOp(nearest);
            } else {
              self.updateHoverLift(-1);
              gsap.to(handle, { x: 0, y: 0, duration: motionDuration(0.38), ease: 'expo.out' });
            }
          },
        });
        this.draggables.push(...d);
      }
    }, this.container);

    this.container.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
      this.tokens = tokenizeExpression(this.expression);
      this.history = [formatTokensToString(this.tokens)];
      this.solved = false;
      this.animating = false;
      this.buildStage();
    });

    this.container.querySelector('[data-action="next-bianshi"]')?.addEventListener('click', () => {
      this.setVariant('bianshi');
    });
  }

  private renderParenthesizeBoss(): void {
    if (!this.container) return;
    const nums = this.tokens
      .map((t, idx) => ({ t, idx }))
      .filter((x) => x.t.kind === 'num');

    let computedStr = formatTokensToString(this.tokens);
    let computedVal = safeEvaluate(this.expression);
    let matched = false;

    if (this.parenSpan) {
      const [l, r] = this.parenSpan;
      const built = this.tokens
        .map((t, idx) => {
          if (idx === l) return `(${t.value}`;
          if (idx === r) return `${t.value})`;
          return t.value;
        })
        .join(' ');
      computedVal = safeEvaluate(built);
      computedStr = built.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
      matched = Math.abs(computedVal - (this.parenthesizeTarget ?? 0)) < 1e-6;
    }

    const candidates: { l: number; r: number; label: string }[] = [];
    for (let i = 0; i < nums.length - 1; i++) {
      candidates.push({
        l: nums[i].idx,
        r: nums[i + 1].idx,
        label: `(${nums[i].t.display} ${this.tokens[nums[i].idx + 1]?.display ?? ''} ${nums[i + 1].t.display})`,
      });
    }

    this.container.innerHTML = `
      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">Place One Bracket Pair</span>
          <span class="math-num text-xs font-semibold px-2.5 py-1 rounded-full border ${
            matched
              ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)]'
              : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)]'
          }">${matched ? '✓ ' : ''}Target = ${this.parenthesizeTarget}</span>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col items-center gap-4">
          <div class="boss-expr-readout math-num text-2xl font-bold text-[var(--ink-primary)] tracking-tight">
            ${computedStr} <span class="text-[var(--ink-muted)] font-normal">=</span>
            <span class="${matched ? 'text-[var(--color-success)]' : 'text-[var(--color-accent)]'}">${computedVal}</span>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2">
            ${candidates
              .map((c) => {
                const active = this.parenSpan && this.parenSpan[0] === c.l && this.parenSpan[1] === c.r;
                return `<button type="button" data-span="${c.l},${c.r}" class="hit-target px-4 py-2 rounded-lg border text-sm font-semibold math-num cursor-pointer transition-colors ${
                  active
                    ? 'border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--color-accent)]'
                }">Wrap ${c.label}</button>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    this.ctx = gsap.context(() => {
      const readout = this.container?.querySelector('.boss-expr-readout');
      if (readout) {
        gsap.fromTo(readout, { scale: 0.96, opacity: 0.7 }, { scale: 1, opacity: 1, duration: motionDuration(0.26), ease: 'back.out(1.6)' });
      }
    }, this.container);

    this.container.querySelectorAll('[data-span]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [l, r] = (btn.getAttribute('data-span') ?? '0,0').split(',').map(Number);
        this.parenSpan = [l, r];
        this.renderParenthesizeBoss();
        const built = this.tokens
          .map((t, idx) => (idx === l ? `(${t.value}` : idx === r ? `${t.value})` : t.value))
          .join(' ');
        const val = safeEvaluate(built);
        const passed = Math.abs(val - (this.parenthesizeTarget ?? 0)) < 1e-6;
        this.resultCallback?.({ passed, userAnswer: String(val) });
      });
    });
  }

  private renderDerivation(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 flex flex-col items-center justify-center gap-5 min-h-[180px] overflow-hidden">
        <div class="flex items-center justify-center gap-2.5 math-num text-2xl font-bold text-[var(--ink-primary)]">
          <span class="deriv-ten px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)]">10</span>
          <span class="text-[var(--ink-secondary)]">−</span>
          <div class="deriv-group relative flex items-center justify-center px-4 py-2 rounded-xl border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)] min-w-[96px]">
            <span class="deriv-pair text-[var(--color-accent)]">2 × 3</span>
            <span class="deriv-expanded absolute opacity-0 scale-90 text-base font-semibold text-[var(--color-accent)] whitespace-nowrap">2 + 2 + 2</span>
            <span class="deriv-six absolute opacity-0 scale-75 text-[var(--color-accent)] font-bold">6</span>
          </div>
          <span class="deriv-eq opacity-0 text-[var(--ink-muted)]">=</span>
          <span class="deriv-four opacity-0 scale-75 px-3.5 py-2 rounded-lg border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)]">4</span>
        </div>

        <div class="deriv-caption text-xs font-medium text-[var(--ink-secondary)] text-center">
          2 × 3 is one bound group of three twos.
        </div>
      </div>
    `;

    this.ctx = gsap.context(() => {
      const group = this.container!.querySelector('.deriv-group')!;
      const pair = this.container!.querySelector('.deriv-pair')!;
      const exp = this.container!.querySelector('.deriv-expanded')!;
      const six = this.container!.querySelector('.deriv-six')!;
      const eq = this.container!.querySelector('.deriv-eq')!;
      const four = this.container!.querySelector('.deriv-four')!;
      const caption = this.container!.querySelector('.deriv-caption')!;

      const tl = gsap.timeline({ paused: true });
      tl.to(pair, { opacity: 0, scale: 0.85, duration: 0.2, ease: 'power2.in' }, 0.08)
        .to(group, { minWidth: 132, duration: 0.25, ease: 'power2.inOut' }, 0.1)
        .to(exp, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.5)' }, 0.22)
        .to(exp, { opacity: 0, scale: 0.8, duration: 0.2, ease: 'power2.in' }, 0.52)
        .to(group, { minWidth: 64, duration: 0.26, ease: 'expo.out' }, 0.56)
        .to(six, { opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(1.7)' }, 0.64)
        .to(eq, { opacity: 1, duration: 0.18 }, 0.8)
        .to(four, { opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(1.7)' }, 0.84);

      this.derivTl = tl;

      this.onTimelineReady?.({
        setProgress: (p: number) => {
          const clamped = Math.max(0, Math.min(1, p));
          tl.progress(clamped);
          if (clamped < 0.45) {
            caption.textContent = '2 × 3 unpacks as (2 + 2 + 2) — locked together inside one term.';
          } else if (clamped < 0.8) {
            caption.textContent = 'Collapse the bound product to 6 before touching 10.';
          } else {
            caption.textContent = 'Only subtraction remains: 10 − 6 = 4.';
          }
        },
        getProgress: () => tl.progress(),
        getDuration: () => tl.duration(),
      });
    }, this.container);
  }
}

export function createBodmasBracketWidget(): MathWidgetPlugin {
  return new BodmasBracketWidget();
}
