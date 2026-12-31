import { gsap, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface FractionPercentPayload {
  mode?: 'fractions' | 'percent';
  numA?: number;
  denA?: number;
  numB?: number;
  denB?: number;
  targetNum?: number;
  targetDen?: number;
  base?: number;
  pct1?: number;
  pct2?: number;
  targetFinal?: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

/**
 * Fluid 60fps Interactive Bar Slicer (Fractions) & Successive Multiplier Rail (Percentages & Ratios).
 */
export class FractionProportionWidget implements MathWidgetPlugin {
  id: string;

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];

  private mode: WidgetMode = 'sandbox';
  private flavor: 'fractions' | 'percent';

  // Fractions state
  private numA = 1;
  private denA = 2;
  private numB = 1;
  private denB = 3;
  private showCommonGrid = false;
  private targetNum: number | null = null;
  private targetDen: number | null = null;

  // Percent state
  private base = 100;
  private pct1 = 20;
  private pct2 = -20;
  private targetFinal: number | null = null;

  private derivTl: gsap.core.Timeline | null = null;

  // Persistent DOM nodes for smooth bar transitions
  private fillAEl: HTMLElement | null = null;
  private fillBEl: HTMLElement | null = null;
  private fillSumEl: HTMLElement | null = null;
  private ticksAEl: HTMLElement | null = null;
  private ticksBEl: HTMLElement | null = null;
  private lblAEl: HTMLElement | null = null;
  private lblBEl: HTMLElement | null = null;
  private lblSumEl: HTMLElement | null = null;

  constructor(id: string, defaultFlavor: 'fractions' | 'percent') {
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
      this.cleanup();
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
      const bars = this.container!.querySelectorAll('.fp-bar-fill');
      gsap.fromTo(
        bars,
        { opacity: 0.7 },
        { opacity: 1, duration: motionDuration(0.24), yoyo: true, repeat: 3 }
      );
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as FractionPercentPayload;
    if (p.mode) this.flavor = p.mode;
    this.numA = p.numA ?? 1;
    this.denA = p.denA ?? 2;
    this.numB = p.numB ?? 1;
    this.denB = p.denB ?? 3;
    this.targetNum = typeof p.targetNum === 'number' ? p.targetNum : null;
    this.targetDen = typeof p.targetDen === 'number' ? p.targetDen : null;

    this.base = p.base ?? 100;
    this.pct1 = p.pct1 ?? 20;
    this.pct2 = p.pct2 ?? -20;
    this.targetFinal = typeof p.targetFinal === 'number' ? p.targetFinal : null;
  }

  private cleanup(): void {
    this.derivTl?.kill();
    this.derivTl = null;
    this.ctx?.revert();
    this.ctx = null;
  }

  private buildStage(): void {
    if (!this.container) return;
    this.cleanup();

    if (this.flavor === 'percent') {
      this.buildPercentStage();
    } else {
      this.buildFractionStage();
    }
  }

  private syncFractionVisuals(animate = true): void {
    const dur = animate ? motionDuration(0.32) : 0;
    const common = lcm(this.denA, this.denB);
    const ratioA = Math.min(1, this.numA / this.denA);
    const ratioB = Math.min(1, this.numB / this.denB);
    const sumNumRaw = this.numA * (common / this.denA) + this.numB * (common / this.denB);
    const g = gcd(sumNumRaw, common);
    const simpNum = sumNumRaw / g;
    const simpDen = common / g;
    const sumRatio = Math.min(2, sumNumRaw / common);

    if (this.fillAEl) {
      gsap.to(this.fillAEl, { width: `${ratioA * 100}%`, duration: dur, ease: 'expo.out', overwrite: 'auto' });
    }
    if (this.fillBEl) {
      gsap.to(this.fillBEl, { width: `${ratioB * 100}%`, duration: dur, ease: 'expo.out', overwrite: 'auto' });
    }
    if (this.fillSumEl) {
      gsap.to(this.fillSumEl, { width: `${(sumRatio / 2) * 100}%`, duration: dur, ease: 'expo.out', overwrite: 'auto' });
    }

    const renderTicks = (count: number) =>
      Array.from({ length: Math.max(0, count - 1) })
        .map(
          (_, i) =>
            `<span class="absolute top-0 bottom-0 w-[1px] bg-[var(--ink-primary)]/20 pointer-events-none" style="left:${((i + 1) / count) * 100}%"></span>`
        )
        .join('');

    if (this.ticksAEl) this.ticksAEl.innerHTML = renderTicks(this.showCommonGrid ? common : this.denA);
    if (this.ticksBEl) this.ticksBEl.innerHTML = renderTicks(this.showCommonGrid ? common : this.denB);

    const eqA = this.showCommonGrid ? ` = ${this.numA * (common / this.denA)}/${common}` : '';
    const eqB = this.showCommonGrid ? ` = ${this.numB * (common / this.denB)}/${common}` : '';

    if (this.lblAEl) this.lblAEl.textContent = `${this.numA}/${this.denA}${eqA}`;
    if (this.lblBEl) this.lblBEl.textContent = `${this.numB}/${this.denB}${eqB}`;
    if (this.lblSumEl) {
      this.lblSumEl.textContent =
        simpDen === common
          ? `${this.numA}/${this.denA} + ${this.numB}/${this.denB} = ${sumNumRaw}/${common}`
          : `${sumNumRaw}/${common} = ${simpNum}/${simpDen}`;
    }

    if (this.mode === 'boss' && this.targetNum !== null && this.targetDen !== null) {
      if (simpNum * this.targetDen === this.targetNum * simpDen) {
        this.resultCallback?.({ passed: true, userAnswer: `${simpNum}/${simpDen}` });
      }
    }
  }

  private buildFractionStage(): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">Common-Slice Fraction Bars</span>
          <button type="button" data-toggle-lcd class="hit-target px-3 py-1.5 rounded-lg border border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-xs font-semibold text-[var(--color-accent)] cursor-pointer transition-colors">
            Overlay Common Grid
          </button>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div class="flex flex-col gap-1.5">
            <div class="flex justify-between text-xs font-semibold math-num">
              <span class="text-[var(--ink-secondary)]">Bar A</span>
              <span class="fp-lbl-a text-[var(--color-accent)]"></span>
            </div>
            <div class="relative h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] overflow-hidden">
              <div class="fp-bar-fill fp-fill-a h-full bg-[var(--color-accent)]/25 border-r-2 border-[var(--color-accent)]" style="width:0%"></div>
              <div class="fp-ticks-a absolute inset-0"></div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <div class="flex justify-between text-xs font-semibold math-num">
              <span class="text-[var(--ink-secondary)]">Bar B</span>
              <span class="fp-lbl-b text-[var(--ink-primary)]"></span>
            </div>
            <div class="relative h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] overflow-hidden">
              <div class="fp-bar-fill fp-fill-b h-full bg-[var(--ink-primary)]/15 border-r-2 border-[var(--ink-primary)]" style="width:0%"></div>
              <div class="fp-ticks-b absolute inset-0"></div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5 pt-2 border-t border-[var(--border-hairline)]">
            <div class="flex justify-between text-xs font-semibold math-num">
              <span class="text-[var(--ink-secondary)]">Combined (0 to 2 wholes)</span>
              <span class="fp-lbl-sum text-[var(--color-success)]"></span>
            </div>
            <div class="relative h-8 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] overflow-hidden">
              <div class="fp-bar-fill fp-fill-sum h-full bg-[var(--color-success)]/25 border-r-2 border-[var(--color-success)]" style="width:0%"></div>
              <span class="absolute top-0 bottom-0 left-1/2 w-[1.5px] bg-[var(--ink-primary)]/40" title="1 whole"></span>
            </div>
          </div>
        </div>

        ${
          this.mode !== 'derivation'
            ? `
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
              <span class="text-[var(--ink-secondary)] font-medium">A Numerator</span>
              <input type="range" data-f="numA" min="1" max="8" value="${this.numA}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
              <span class="text-[var(--ink-secondary)] font-medium">A Slices</span>
              <input type="range" data-f="denA" min="2" max="8" value="${this.denA}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
              <span class="text-[var(--ink-secondary)] font-medium">B Numerator</span>
              <input type="range" data-f="numB" min="1" max="8" value="${this.numB}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
              <span class="text-[var(--ink-secondary)] font-medium">B Slices</span>
              <input type="range" data-f="denB" min="2" max="8" value="${this.denB}" class="timeline-scrubber" />
            </label>
          </div>
        `
            : ''
        }
      </div>
    `;

    this.fillAEl = this.container.querySelector('.fp-fill-a');
    this.fillBEl = this.container.querySelector('.fp-fill-b');
    this.fillSumEl = this.container.querySelector('.fp-fill-sum');
    this.ticksAEl = this.container.querySelector('.fp-ticks-a');
    this.ticksBEl = this.container.querySelector('.fp-ticks-b');
    this.lblAEl = this.container.querySelector('.fp-lbl-a');
    this.lblBEl = this.container.querySelector('.fp-lbl-b');
    this.lblSumEl = this.container.querySelector('.fp-lbl-sum');

    this.ctx = gsap.context(() => {
      this.syncFractionVisuals(true);

      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.showCommonGrid = p >= 0.35;
            this.syncFractionVisuals(true);
          },
          getProgress: () => (this.showCommonGrid ? 1 : 0),
          getDuration: () => 1,
        });
      }
    }, this.container);

    const toggleBtn = this.container.querySelector('[data-toggle-lcd]');
    toggleBtn?.addEventListener('click', () => {
      this.showCommonGrid = !this.showCommonGrid;
      toggleBtn.textContent = this.showCommonGrid ? 'Hide Common Grid' : 'Overlay Common Grid';
      this.syncFractionVisuals(true);
    });

    this.container.querySelectorAll('[data-f]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const key = inp.getAttribute('data-f');
        const val = Number((e.target as HTMLInputElement).value);
        if (key === 'denA') {
          this.denA = val;
          this.numA = Math.min(this.numA, this.denA);
        } else if (key === 'numA') {
          this.numA = Math.min(val, this.denA);
        } else if (key === 'denB') {
          this.denB = val;
          this.numB = Math.min(this.numB, this.denB);
        } else if (key === 'numB') {
          this.numB = Math.min(val, this.denB);
        }
        this.syncFractionVisuals(true);
      });
    });
  }

  private buildPercentStage(): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          Linked Percentage Multiplier Bars
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 flex flex-col gap-4">
          <div class="flex flex-col gap-1">
            <div class="flex justify-between text-xs math-num font-semibold">
              <span class="text-[var(--ink-secondary)]">Original Base (100%)</span>
              <span class="pct-base-lbl text-[var(--ink-primary)]"></span>
            </div>
            <div class="h-7 w-full rounded-lg bg-[var(--surface-card)] border border-[var(--border-strong)] overflow-hidden">
              <div class="pct-bar-0 h-full bg-[var(--ink-muted)]/25" style="width:50%"></div>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <div class="flex justify-between text-xs math-num font-semibold">
              <span class="pct-step1-title text-[var(--color-accent)]"></span>
              <span class="pct-step1-lbl text-[var(--color-accent)]"></span>
            </div>
            <div class="h-7 w-full rounded-lg bg-[var(--surface-card)] border border-[var(--border-strong)] overflow-hidden">
              <div class="fp-bar-fill pct-bar-1 h-full bg-[var(--color-accent)]/30 border-r-2 border-[var(--color-accent)]" style="width:50%"></div>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <div class="flex justify-between text-xs math-num font-semibold">
              <span class="pct-step2-title text-[var(--color-success)]"></span>
              <span class="pct-step2-lbl text-[var(--color-success)]"></span>
            </div>
            <div class="h-7 w-full rounded-lg bg-[var(--surface-card)] border border-[var(--border-strong)] overflow-hidden">
              <div class="fp-bar-fill pct-bar-2 h-full bg-[var(--color-success)]/30 border-r-2 border-[var(--color-success)]" style="width:50%"></div>
            </div>
          </div>
        </div>

        ${
          this.mode !== 'derivation'
            ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1.5">
              <div class="flex justify-between font-semibold">
                <span class="text-[var(--ink-secondary)]">Step 1 Change</span>
                <span class="pct-s1-val math-num text-[var(--color-accent)]"></span>
              </div>
              <input type="range" data-pct="1" min="-50" max="60" step="5" value="${this.pct1}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1.5">
              <div class="flex justify-between font-semibold">
                <span class="text-[var(--ink-secondary)]">Step 2 Change (on new base)</span>
                <span class="pct-s2-val math-num text-[var(--ink-primary)]"></span>
              </div>
              <input type="range" data-pct="2" min="-50" max="60" step="5" value="${this.pct2}" class="timeline-scrubber" />
            </label>
          </div>
        `
            : ''
        }
      </div>
    `;

    const bar0 = this.container.querySelector('.pct-bar-0') as HTMLElement;
    const bar1 = this.container.querySelector('.pct-bar-1') as HTMLElement;
    const bar2 = this.container.querySelector('.pct-bar-2') as HTMLElement;
    const baseLbl = this.container.querySelector('.pct-base-lbl')!;
    const s1Title = this.container.querySelector('.pct-step1-title')!;
    const s1Lbl = this.container.querySelector('.pct-step1-lbl')!;
    const s2Title = this.container.querySelector('.pct-step2-title')!;
    const s2Lbl = this.container.querySelector('.pct-step2-lbl')!;
    const s1Val = this.container.querySelector('.pct-s1-val');
    const s2Val = this.container.querySelector('.pct-s2-val');

    const sync = () => {
      const after1 = Math.round(this.base * (1 + this.pct1 / 100) * 100) / 100;
      const after2 = Math.round(after1 * (1 + this.pct2 / 100) * 100) / 100;
      const netPct = Math.round(((after2 - this.base) / this.base) * 1000) / 10;
      const maxScale = this.base * 2;

      baseLbl.textContent = String(this.base);
      s1Title.textContent = `After ${this.pct1 >= 0 ? `+${this.pct1}%` : `−${Math.abs(this.pct1)}%`}`;
      s1Lbl.textContent = `${after1}`;
      s2Title.textContent = `Then ${this.pct2 >= 0 ? `+${this.pct2}%` : `−${Math.abs(this.pct2)}%`} (Net: ${netPct >= 0 ? `+${netPct}%` : `−${Math.abs(netPct)}%`})`;
      s2Lbl.textContent = `${after2}`;
      if (s1Val) s1Val.textContent = `${this.pct1 >= 0 ? '+' : '−'}${Math.abs(this.pct1)}%`;
      if (s2Val) s2Val.textContent = `${this.pct2 >= 0 ? '+' : '−'}${Math.abs(this.pct2)}%`;

      gsap.to(bar0, { width: `${Math.min(100, (this.base / maxScale) * 100)}%`, duration: motionDuration(0.3), ease: 'expo.out' });
      gsap.to(bar1, { width: `${Math.min(100, (after1 / maxScale) * 100)}%`, duration: motionDuration(0.3), ease: 'expo.out' });
      gsap.to(bar2, { width: `${Math.min(100, (after2 / maxScale) * 100)}%`, duration: motionDuration(0.3), ease: 'expo.out' });

      if (this.mode === 'boss' && this.targetFinal !== null && Math.abs(after2 - this.targetFinal) < 0.05) {
        this.resultCallback?.({ passed: true, userAnswer: String(after2) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.pct1 = Math.round(20 * Math.min(1, p * 2));
            this.pct2 = p > 0.5 ? Math.round(-20 * ((p - 0.5) * 2)) : 0;
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelectorAll('[data-pct]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const which = inp.getAttribute('data-pct');
        const v = Number((e.target as HTMLInputElement).value);
        if (which === '1') this.pct1 = v;
        else this.pct2 = v;
        sync();
      });
    });
  }
}

export function createFractionBarWidget(): MathWidgetPlugin {
  return new FractionProportionWidget('fraction-bar-slicer', 'fractions');
}

export function createRatioPercentWidget(): MathWidgetPlugin {
  return new FractionProportionWidget('ratio-percent-bar', 'percent');
}
