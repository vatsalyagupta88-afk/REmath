import { gsap, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface BalancePayload {
  mode?: 'average' | 'algebra';
  weights?: number[];
  fulcrum?: number;
  targetFulcrum?: number;
  leftX?: number;
  leftC?: number;
  rightX?: number;
  rightC?: number;
  xVal?: number;
}

/**
 * 60fps Rotational Spring Physics Seesaw (Averages) & Symmetric Pan Scale (Linear Algebra).
 */
export class BalanceScaleWidget implements MathWidgetPlugin {
  id: string;

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];

  private mode: WidgetMode = 'sandbox';
  private flavor: 'average' | 'algebra';

  // Averages state
  private weights: number[] = [46, 50, 58, 62];
  private fulcrum = 52;
  private targetFulcrum: number | null = null;

  // Algebra state
  private leftX = 3;
  private leftC = 2;
  private rightX = 1;
  private rightC = 10;
  private xVal = 4;

  constructor(id: string, defaultFlavor: 'average' | 'algebra') {
    this.id = id;
    this.flavor = defaultFlavor;
  }

  onResult(callback: (result: WidgetResult) => void): void {
    this.resultCallback = callback;
  }

  mount(container: HTMLElement, config: WidgetMountConfig): () => void {
    this.container = container;
    this.onTimelineReady = config.onTimelineReady;
    this.mode = config.mode;
    this.applyPayload(config.payload);
    this.buildStage();

    return () => {
      this.ctx?.revert();
      this.ctx = null;
      if (this.container) this.container.innerHTML = '';
      this.container = null;
    };
  }

  setVariant(mode: WidgetMode, payload?: unknown): void {
    this.mode = mode;
    this.applyPayload(payload);
    this.buildStage();
  }

  playNudge(): void {
    if (!this.ctx || !this.container) return;
    this.ctx.add(() => {
      const beam = this.container!.querySelector('.bal-beam');
      if (beam) {
        gsap.fromTo(beam, { scale: 1 }, { scale: 1.02, duration: motionDuration(0.2), yoyo: true, repeat: 3 });
      }
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as BalancePayload;
    if (p.mode) this.flavor = p.mode;
    this.weights = Array.isArray(p.weights) && p.weights.length > 0 ? [...p.weights] : [46, 50, 58, 62];
    const mean = this.weights.reduce((a, b) => a + b, 0) / this.weights.length;
    this.fulcrum = typeof p.fulcrum === 'number' ? p.fulcrum : Math.round(mean - 3);
    this.targetFulcrum = typeof p.targetFulcrum === 'number' ? p.targetFulcrum : null;

    this.leftX = p.leftX ?? 3;
    this.leftC = p.leftC ?? 2;
    this.rightX = p.rightX ?? 1;
    this.rightC = p.rightC ?? 10;
    this.xVal = p.xVal ?? 4;
  }

  private buildStage(): void {
    if (!this.container) return;
    this.ctx?.revert();
    this.ctx = null;

    if (this.flavor === 'average') {
      this.buildAverageSeesaw();
    } else {
      this.buildAlgebraScale();
    }
  }

  private buildAverageSeesaw(): void {
    if (!this.container) return;
    const minW = Math.min(...this.weights) - 6;
    const maxW = Math.max(...this.weights) + 6;
    const exactMean = Math.round((this.weights.reduce((a, b) => a + b, 0) / this.weights.length) * 100) / 100;

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          <span>Torque Balance Seesaw</span>
          <span class="avg-status math-num font-semibold"></span>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 sm:p-5 overflow-hidden">
          <svg viewBox="0 0 620 175" class="w-full h-auto block">
            <g class="bal-beam" style="transform-origin: 310px 108px;">
              <line x1="50" y1="108" x2="570" y2="108" stroke="var(--ink-primary)" stroke-width="4" stroke-linecap="round" />
              <g class="avg-weights-g"></g>
            </g>
            <polygon class="avg-fulcrum-tri" points="310,110 294,148 326,148" fill="var(--color-accent)" />
            <text class="avg-fulcrum-lbl math-num" x="310" y="166" text-anchor="middle" font-size="13" font-weight="700" fill="var(--color-accent)"></text>
          </svg>
        </div>

        ${
          this.mode !== 'derivation'
            ? `
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3.5 flex flex-col gap-2">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-[var(--ink-secondary)]">Slide Fulcrum Until Torque = 0</span>
              <span class="avg-dev-sum math-num font-bold"></span>
            </div>
            <input type="range" class="avg-slider timeline-scrubber" min="${minW}" max="${maxW}" step="0.5" value="${this.fulcrum}" />
          </div>
        `
            : ''
        }
      </div>
    `;

    const beam = this.container.querySelector('.bal-beam') as SVGGElement;
    const weightsG = this.container.querySelector('.avg-weights-g') as SVGGElement;
    const tri = this.container.querySelector('.avg-fulcrum-tri') as SVGPolygonElement;
    const fLbl = this.container.querySelector('.avg-fulcrum-lbl') as SVGTextElement;
    const statusEl = this.container.querySelector('.avg-status')!;
    const devSumEl = this.container.querySelector('.avg-dev-sum');

    const toX = (v: number) => 60 + ((v - minW) / Math.max(1, maxW - minW)) * 500;

    const sync = () => {
      const fx = toX(this.fulcrum);
      tri.setAttribute('points', `${fx},110 ${fx - 15},146 ${fx + 15},146`);
      fLbl.setAttribute('x', String(fx));
      fLbl.textContent = `Fulcrum = ${this.fulcrum}`;
      beam.style.transformOrigin = `${fx}px 108px`;

      weightsG.innerHTML = this.weights
        .map((w) => {
          const wx = toX(w);
          const dev = Math.round((w - this.fulcrum) * 10) / 10;
          const devStr = dev > 0 ? `+${dev}` : dev < 0 ? `−${Math.abs(dev)}` : '0';
          return `
            <g>
              <rect x="${wx - 18}" y="72" width="36" height="32" rx="6" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="2" />
              <text x="${wx}" y="92" text-anchor="middle" class="math-num" font-size="12" font-weight="700" fill="var(--ink-primary)">${w}</text>
              <text x="${wx}" y="63" text-anchor="middle" class="math-num" font-size="11" font-weight="600" fill="${
            dev === 0 ? 'var(--color-success)' : dev > 0 ? 'var(--color-accent)' : 'var(--ink-secondary)'
          }">${devStr}</text>
            </g>
          `;
        })
        .join('');

      const netTorque = Math.round(this.weights.reduce((acc, w) => acc + (w - this.fulcrum), 0) * 10) / 10;
      const angle = Math.max(-14, Math.min(14, netTorque * 0.45));
      const balanced = Math.abs(netTorque) < 0.05;

      gsap.to(beam, {
        rotation: angle,
        duration: motionDuration(0.55),
        ease: 'elastic.out(1, 0.6)',
        overwrite: 'auto',
      });

      statusEl.textContent = balanced ? `✓ Balanced! Mean = ${exactMean}` : `Tilted (${netTorque > 0 ? '+' : '−'}${Math.abs(netTorque)})`;
      statusEl.className = `avg-status math-num font-semibold ${balanced ? 'text-[var(--color-success)]' : 'text-[var(--ink-secondary)]'}`;
      if (devSumEl) {
        devSumEl.textContent = `Sum of deviations = ${netTorque > 0 ? `+${netTorque}` : netTorque < 0 ? `−${Math.abs(netTorque)}` : '0'}`;
      }

      if (balanced && (this.mode === 'boss' || this.targetFulcrum !== null)) {
        this.resultCallback?.({ passed: true, userAnswer: String(this.fulcrum) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        const startF = minW + 4;
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.fulcrum = Math.round((startF + (exactMean - startF) * p) * 2) / 2;
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelector('.avg-slider')?.addEventListener('input', (e) => {
      this.fulcrum = Number((e.target as HTMLInputElement).value);
      sync();
    });
  }

  private buildAlgebraScale(): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          <span>Symmetric Equation Balance</span>
          <span class="alg-eq math-num text-sm font-bold text-[var(--ink-primary)] normal-case"></span>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 overflow-hidden">
          <svg viewBox="0 0 600 180" class="w-full h-auto block">
            <g class="bal-beam" style="transform-origin: 300px 116px;">
              <line x1="110" y1="116" x2="490" y2="116" stroke="var(--ink-primary)" stroke-width="4" stroke-linecap="round" />
              <line x1="150" y1="104" x2="150" y2="116" stroke="var(--ink-primary)" stroke-width="3" />
              <line x1="450" y1="104" x2="450" y2="116" stroke="var(--ink-primary)" stroke-width="3" />
              <rect x="75" y="98" width="150" height="8" rx="4" fill="var(--border-strong)" />
              <rect x="375" y="98" width="150" height="8" rx="4" fill="var(--border-strong)" />
              <g class="alg-left-pan"></g>
              <g class="alg-right-pan"></g>
            </g>
            <polygon points="300,118 282,162 318,162" fill="var(--ink-primary)" />
          </svg>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-alg="sub-x" class="hit-target px-3.5 py-2 rounded-lg border border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-xs font-semibold text-[var(--color-accent)] cursor-pointer">Remove 1 x from both sides</button>
            <button type="button" data-alg="sub-1" class="hit-target px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer">Remove 1 unit from both sides</button>
            <button type="button" data-alg="div-x" class="hit-target px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer">Divide into equal x groups</button>
          </div>
          <span class="alg-status text-xs font-medium text-[var(--ink-secondary)]"></span>
        </div>
      </div>
    `;

    const beam = this.container.querySelector('.bal-beam') as SVGGElement;
    const leftG = this.container.querySelector('.alg-left-pan') as SVGGElement;
    const rightG = this.container.querySelector('.alg-right-pan') as SVGGElement;
    const eqEl = this.container.querySelector('.alg-eq')!;
    const statusEl = this.container.querySelector('.alg-status')!;

    const fmtSide = (xCount: number, cCount: number) => {
      const parts: string[] = [];
      if (xCount > 0) parts.push(xCount === 1 ? 'x' : `${xCount}x`);
      if (cCount > 0 || parts.length === 0) parts.push(String(cCount));
      return parts.join(' + ');
    };

    const drawPan = (cx: number, xCount: number, cCount: number) => {
      const items: string[] = [];
      for (let i = 0; i < Math.min(6, xCount); i++) {
        const bx = cx - 60 + i * 26;
        items.push(`
          <g>
            <rect x="${bx}" y="64" width="22" height="32" rx="5" fill="var(--color-accent)" />
            <text x="${bx + 11}" y="84" text-anchor="middle" class="math-num" font-size="12" font-weight="700" fill="#FFFFFF">x</text>
          </g>
        `);
      }
      if (cCount > 0) {
        const wx = cx + 24;
        items.push(`
          <g>
            <rect x="${wx}" y="70" width="38" height="26" rx="5" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="2" />
            <text x="${wx + 19}" y="87" text-anchor="middle" class="math-num" font-size="12" font-weight="700" fill="var(--ink-primary)">+${cCount}</text>
          </g>
        `);
      }
      return items.join('');
    };

    const sync = () => {
      leftG.innerHTML = drawPan(145, this.leftX, this.leftC);
      rightG.innerHTML = drawPan(445, this.rightX, this.rightC);
      eqEl.textContent = `${fmtSide(this.leftX, this.leftC)} = ${fmtSide(this.rightX, this.rightC)}`;

      const leftWeight = this.leftX * this.xVal + this.leftC;
      const rightWeight = this.rightX * this.xVal + this.rightC;
      const tilt = Math.max(-14, Math.min(14, (rightWeight - leftWeight) * 1.4));

      gsap.fromTo(
        beam,
        { rotation: tilt + (tilt === 0 ? 2.2 : 0) },
        { rotation: tilt, duration: motionDuration(0.5), ease: 'elastic.out(1, 0.55)' }
      );

      const isolated =
        (this.leftX === 1 && this.leftC === 0 && this.rightX === 0) ||
        (this.rightX === 1 && this.rightC === 0 && this.leftX === 0);

      if (isolated) {
        const ans = this.leftX === 1 ? this.rightC : this.leftC;
        statusEl.textContent = `✓ Isolated x = ${ans}`;
        statusEl.className = 'alg-status text-xs font-bold text-[var(--color-success)] math-num';
        this.resultCallback?.({ passed: true, userAnswer: String(ans) });
      } else {
        statusEl.textContent = 'Keep both pans equal until one x stands alone.';
        statusEl.className = 'alg-status text-xs font-medium text-[var(--ink-secondary)]';
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        const init = { lx: this.leftX, lc: this.leftC, rx: this.rightX, rc: this.rightC };
        this.onTimelineReady({
          setProgress: (p: number) => {
            if (p < 0.34) {
              this.leftX = init.lx;
              this.leftC = init.lc;
              this.rightX = init.rx;
              this.rightC = init.rc;
            } else if (p < 0.68) {
              const minX = Math.min(init.lx, init.rx);
              this.leftX = init.lx - minX;
              this.rightX = init.rx - minX;
              this.leftC = init.lc;
              this.rightC = init.rc;
            } else {
              this.leftX = 1;
              this.leftC = 0;
              this.rightX = 0;
              this.rightC = this.xVal;
            }
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelector('[data-alg="sub-x"]')?.addEventListener('click', () => {
      if (this.leftX > 0 && this.rightX > 0) {
        this.leftX -= 1;
        this.rightX -= 1;
        sync();
      }
    });

    this.container.querySelector('[data-alg="sub-1"]')?.addEventListener('click', () => {
      if (this.leftC > 0 && this.rightC > 0) {
        const step = Math.min(this.leftC, this.rightC);
        this.leftC -= step;
        this.rightC -= step;
        sync();
      }
    });

    this.container.querySelector('[data-alg="div-x"]')?.addEventListener('click', () => {
      if (this.leftX > 1 && this.leftC === 0 && this.rightX === 0 && this.rightC % this.leftX === 0) {
        this.rightC = this.rightC / this.leftX;
        this.leftX = 1;
        sync();
      } else if (this.rightX > 1 && this.rightC === 0 && this.leftX === 0 && this.leftC % this.rightX === 0) {
        this.leftC = this.leftC / this.rightX;
        this.rightX = 1;
        sync();
      }
    });
  }
}

export function createAveragesSeesawWidget(): MathWidgetPlugin {
  return new BalanceScaleWidget('averages-seesaw', 'average');
}

export function createBalanceAlgebraWidget(): MathWidgetPlugin {
  return new BalanceScaleWidget('balance-scale-algebra', 'algebra');
}
