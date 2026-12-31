import { gsap, Draggable, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface MultiplicationPayload {
  rows?: number;
  cols?: number;
  splitCol?: number;
  targetRows?: number;
  targetCols?: number;
  targetArea?: number;
  requireSplit?: boolean;
}

/**
 * 60fps Persistent-DOM Multiplication Area Grid.
 * Pre-allocates the 8×14 tile matrix once on mount so live dragging and distributive splitting
 * animate pure GPU transforms (x, y, scale, opacity) with zero innerHTML teardown.
 */
export class MultiplicationAreaWidget implements MathWidgetPlugin {
  id = 'multiplication-area-grid';

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private draggables: Draggable[] = [];
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];
  private onStatusChange?: WidgetMountConfig['onStatusChange'];

  private mode: WidgetMode = 'sandbox';
  private rows = 6;
  private cols = 14;
  private splitCol = 10;
  private targetRows: number | null = null;
  private targetCols: number | null = null;
  private targetArea: number | null = null;
  private requireSplit = false;
  private readonly maxRows = 8;
  private readonly maxCols = 14;
  private readonly cellPx = 24;
  private readonly gapPx = 4;
  private readonly splitGapPx = 20;
  private derivTl: gsap.core.Timeline | null = null;

  // Persistent DOM elements
  private cells: HTMLElement[][] = [];
  private colHandleEl: HTMLElement | null = null;
  private rowHandleEl: HTMLElement | null = null;
  private splitLineEl: HTMLElement | null = null;
  private rowsValEl: HTMLElement | null = null;
  private colsValEl: HTMLElement | null = null;
  private splitValEl: HTMLElement | null = null;
  private splitRangeEl: HTMLInputElement | null = null;
  private breakdownEl: HTMLElement | null = null;
  private totalEl: HTMLElement | null = null;
  private goalEl: HTMLElement | null = null;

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
      this.cells = [];
      if (this.container) this.container.innerHTML = '';
      this.container = null;
    };
  }

  setVariant(mode: WidgetMode, payload?: unknown): void {
    this.mode = mode;
    if (mode === 'bianshi' && !payload) {
      const nextR = Math.min(this.maxRows, this.cols);
      const nextC = Math.min(this.maxCols, this.rows);
      this.rows = nextR;
      this.cols = nextC;
      this.splitCol = Math.min(this.splitCol, Math.max(0, this.cols - 1));
      this.syncVisualGrid(true);
      this.onStatusChange?.(`Transposed to ${this.rows} × ${this.cols} = ${this.rows * this.cols}.`);
      return;
    }
    this.applyPayload(payload);
    this.buildStage();
  }

  playNudge(level: 1 | 2): void {
    if (!this.ctx) return;
    this.ctx.add(() => {
      const targets = [this.colHandleEl, this.rowHandleEl].filter(Boolean);
      if (targets.length === 0) return;
      if (level === 1) {
        gsap.fromTo(
          targets,
          { scale: 1 },
          { scale: 1.14, duration: motionDuration(0.22), yoyo: true, repeat: 3, ease: 'sine.inOut' }
        );
      } else if (this.goalEl) {
        gsap.fromTo(
          this.goalEl,
          { x: -6 },
          { x: 0, duration: motionDuration(0.38), ease: 'elastic.out(1, 0.45)' }
        );
      }
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as MultiplicationPayload;
    this.rows = Math.max(1, Math.min(this.maxRows, p.rows ?? 6));
    this.cols = Math.max(1, Math.min(this.maxCols, p.cols ?? 14));
    this.splitCol = Math.max(0, Math.min(this.cols - 1, p.splitCol ?? 10));
    this.targetRows = typeof p.targetRows === 'number' ? p.targetRows : null;
    this.targetCols = typeof p.targetCols === 'number' ? p.targetCols : null;
    this.targetArea = typeof p.targetArea === 'number' ? p.targetArea : null;
    this.requireSplit = Boolean(p.requireSplit);
  }

  private cleanup(): void {
    this.draggables.forEach((d) => d.kill());
    this.draggables = [];
    this.derivTl?.kill();
    this.derivTl = null;
    this.ctx?.revert();
    this.ctx = null;
  }

  private cellCoord(r: number, c: number, split: number): { x: number; y: number } {
    const step = this.cellPx + this.gapPx;
    const extraX = split > 0 && split < this.cols && c >= split ? this.splitGapPx : 0;
    return {
      x: c * step + extraX,
      y: r * step,
    };
  }

  private syncVisualGrid(animate = true): void {
    const dur = animate ? motionDuration(0.28) : 0;
    const isSplit = this.splitCol > 0 && this.splitCol < this.cols;
    const step = this.cellPx + this.gapPx;

    for (let r = 0; r < this.maxRows; r++) {
      for (let c = 0; c < this.maxCols; c++) {
        const cell = this.cells[r]?.[c];
        if (!cell) continue;
        const active = r < this.rows && c < this.cols;
        const inLeftSplit = isSplit && c < this.splitCol;
        const { x, y } = this.cellCoord(r, c, this.splitCol);

        cell.style.backgroundColor = !active
          ? 'transparent'
          : inLeftSplit
          ? 'var(--color-accent-soft)'
          : 'var(--surface-card)';
        cell.style.borderColor = !active
          ? 'var(--border-hairline)'
          : inLeftSplit
          ? 'rgba(37, 99, 235, 0.45)'
          : 'var(--border-strong)';

        gsap.to(cell, {
          x,
          y,
          scale: active ? 1 : 0.78,
          opacity: active ? 1 : 0.16,
          duration: dur,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      }
    }

    const activeWidth = this.cols * step - this.gapPx + (isSplit ? this.splitGapPx : 0);
    const activeHeight = this.rows * step - this.gapPx;

    if (this.colHandleEl) {
      gsap.to(this.colHandleEl, {
        x: activeWidth + 12,
        y: Math.max(0, activeHeight / 2 - 26),
        duration: dur,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    }

    if (this.rowHandleEl) {
      gsap.to(this.rowHandleEl, {
        x: Math.max(0, activeWidth / 2 - 52),
        y: activeHeight + 12,
        duration: dur,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    }

    if (this.splitLineEl) {
      if (isSplit) {
        const lineX = this.splitCol * step - this.gapPx / 2 + this.splitGapPx / 2 - 1;
        gsap.to(this.splitLineEl, {
          x: lineX,
          height: activeHeight + 8,
          opacity: 1,
          duration: dur,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      } else {
        gsap.to(this.splitLineEl, { opacity: 0, duration: motionDuration(0.18), overwrite: 'auto' });
      }
    }

    const total = this.rows * this.cols;
    const leftCols = isSplit ? this.splitCol : this.cols;
    const rightCols = isSplit ? this.cols - this.splitCol : 0;
    const leftArea = this.rows * leftCols;
    const rightArea = this.rows * rightCols;

    if (this.rowsValEl) this.rowsValEl.textContent = String(this.rows);
    if (this.colsValEl) this.colsValEl.textContent = String(this.cols);
    if (this.splitRangeEl) {
      this.splitRangeEl.max = String(Math.max(1, this.cols - 1));
      this.splitRangeEl.value = String(isSplit ? this.splitCol : 0);
    }
    if (this.splitValEl) {
      this.splitValEl.textContent = isSplit ? `${leftCols} + ${rightCols}` : 'None';
    }
    if (this.breakdownEl) {
      this.breakdownEl.textContent = isSplit
        ? `(${this.rows} × ${leftCols}) + (${this.rows} × ${rightCols}) = ${leftArea} + ${rightArea}`
        : `${this.rows} × ${this.cols}`;
    }
    if (this.totalEl) {
      this.totalEl.textContent = `Area = ${total}`;
    }

    if (this.goalEl && this.mode === 'boss' && this.targetArea !== null) {
      const splitOk = !this.requireSplit || isSplit;
      const passed = total === this.targetArea && this.rows > 1 && this.cols > 1 && splitOk;
      if (passed) {
        this.goalEl.className =
          'rounded-lg border border-[var(--color-success)]/40 bg-[var(--color-success-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-success)]';
        this.goalEl.textContent = `✓ Exact match: ${this.rows} × ${this.cols} = ${total}${isSplit ? ` (${leftArea} + ${rightArea})` : ''}.`;
        this.resultCallback?.({ passed: true, userAnswer: String(total) });
      } else {
        this.goalEl.className =
          'rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--ink-secondary)]';
        this.goalEl.textContent = `Target area: ${this.targetArea} · Current: ${total}${
          this.requireSplit && !isSplit ? ' (slide Split Divider to partition into two chunks)' : ''
        }`;
      }
    } else if (this.targetRows !== null && this.targetCols !== null) {
      if (this.rows === this.targetRows && this.cols === this.targetCols) {
        this.resultCallback?.({ passed: true, userAnswer: String(total) });
      }
    }
  }

  private setDims(nextRows: number, nextCols: number, nextSplit: number): void {
    const r = Math.max(1, Math.min(this.maxRows, nextRows));
    const c = Math.max(1, Math.min(this.maxCols, nextCols));
    const s = Math.max(0, Math.min(c - 1, nextSplit));
    if (r === this.rows && c === this.cols && s === this.splitCol) return;
    this.rows = r;
    this.cols = c;
    this.splitCol = s;
    this.syncVisualGrid(true);
  }

  private buildStage(): void {
    if (!this.container) return;
    this.cleanup();
    this.cells = [];

    if (this.mode === 'derivation') {
      this.renderDerivation();
      return;
    }

    const step = this.cellPx + this.gapPx;
    const stageW = this.maxCols * step + this.splitGapPx + 66;
    const stageH = this.maxRows * step + 64;

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            Interactive Area Matrix
          </div>
          <div class="flex items-center gap-2">
            <button type="button" data-action="transpose" class="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer">Transpose 90°</button>
            <button type="button" data-action="split-ten" class="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--color-accent)] cursor-pointer">Toggle Split</button>
          </div>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 sm:p-5 overflow-x-auto">
          <div class="mul-canvas relative mx-auto" style="width:${stageW}px;height:${stageH}px;">
            <div class="mul-cells-layer absolute top-2 left-2"></div>
            <div class="mul-split-line pointer-events-none absolute top-1 left-2 w-[2px] rounded-full bg-[var(--color-accent)] opacity-0"></div>

            <button type="button" class="mul-col-handle hit-target absolute top-2 left-2 w-11 h-[52px] rounded-xl border-2 border-[var(--color-accent)] bg-[var(--surface-card)] text-[var(--color-accent)] flex items-center justify-center shadow-sm cursor-ew-resize will-change-transform" style="touch-action:none;" aria-label="Drag left or right to resize columns">
              <svg width="10" height="18" viewBox="0 0 10 18" fill="currentColor" aria-hidden="true">
                <circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/>
                <circle cx="2.5" cy="9" r="1.4"/><circle cx="7.5" cy="9" r="1.4"/>
                <circle cx="2.5" cy="15" r="1.4"/><circle cx="7.5" cy="15" r="1.4"/>
              </svg>
            </button>

            <button type="button" class="mul-row-handle hit-target absolute top-2 left-2 w-[104px] h-11 rounded-xl border-2 border-[var(--color-accent)] bg-[var(--surface-card)] text-[var(--color-accent)] flex items-center justify-center gap-2 shadow-sm cursor-ns-resize will-change-transform" style="touch-action:none;" aria-label="Drag up or down to resize rows">
              <svg width="18" height="10" viewBox="0 0 18 10" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="2.5" r="1.4"/><circle cx="9" cy="2.5" r="1.4"/><circle cx="15" cy="2.5" r="1.4"/>
                <circle cx="3" cy="7.5" r="1.4"/><circle cx="9" cy="7.5" r="1.4"/><circle cx="15" cy="7.5" r="1.4"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2 flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-[var(--ink-secondary)]">Rows</span>
            <div class="flex items-center gap-1.5">
              <button type="button" data-step="rows:-1" class="hit-target w-9 h-9 rounded-md border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-sm font-bold cursor-pointer">−</button>
              <span class="mul-rows-val math-num w-6 text-center text-sm font-bold">${this.rows}</span>
              <button type="button" data-step="rows:1" class="hit-target w-9 h-9 rounded-md border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-sm font-bold cursor-pointer">+</button>
            </div>
          </div>

          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2 flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-[var(--ink-secondary)]">Columns</span>
            <div class="flex items-center gap-1.5">
              <button type="button" data-step="cols:-1" class="hit-target w-9 h-9 rounded-md border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-sm font-bold cursor-pointer">−</button>
              <span class="mul-cols-val math-num w-6 text-center text-sm font-bold">${this.cols}</span>
              <button type="button" data-step="cols:1" class="hit-target w-9 h-9 rounded-md border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-sm font-bold cursor-pointer">+</button>
            </div>
          </div>

          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2 flex flex-col justify-center gap-1">
            <div class="flex items-center justify-between text-xs">
              <span class="font-medium text-[var(--ink-secondary)]">Split</span>
              <span class="mul-split-val math-num font-bold text-[var(--color-accent)]"></span>
            </div>
            <input type="range" class="mul-split-range timeline-scrubber" min="0" max="${Math.max(1, this.cols - 1)}" value="${this.splitCol}" aria-label="Split column" />
          </div>
        </div>

        <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span class="mul-breakdown math-num font-medium text-[var(--ink-secondary)]"></span>
          <span class="mul-total math-num text-base font-bold text-[var(--ink-primary)]"></span>
        </div>

        ${this.mode === 'boss' && this.targetArea !== null ? `<div class="mul-goal"></div>` : ''}
      </div>
    `;

    const layer = this.container.querySelector('.mul-cells-layer')!;
    for (let r = 0; r < this.maxRows; r++) {
      const rowArr: HTMLElement[] = [];
      for (let c = 0; c < this.maxCols; c++) {
        const div = document.createElement('div');
        div.className = 'absolute top-0 left-0 rounded-[5px] border will-change-transform cursor-pointer';
        div.style.width = `${this.cellPx}px`;
        div.style.height = `${this.cellPx}px`;
        div.addEventListener('click', () => {
          this.setDims(r + 1, c + 1, Math.min(this.splitCol, c));
        });
        layer.appendChild(div);
        rowArr.push(div);
      }
      this.cells.push(rowArr);
    }

    this.colHandleEl = this.container.querySelector('.mul-col-handle');
    this.rowHandleEl = this.container.querySelector('.mul-row-handle');
    this.splitLineEl = this.container.querySelector('.mul-split-line');
    this.rowsValEl = this.container.querySelector('.mul-rows-val');
    this.colsValEl = this.container.querySelector('.mul-cols-val');
    this.splitValEl = this.container.querySelector('.mul-split-val');
    this.splitRangeEl = this.container.querySelector('.mul-split-range');
    this.breakdownEl = this.container.querySelector('.mul-breakdown');
    this.totalEl = this.container.querySelector('.mul-total');
    this.goalEl = this.container.querySelector('.mul-goal');

    this.syncVisualGrid(false);

    this.ctx = gsap.context(() => {
      const self = this;
      if (this.colHandleEl) {
        const dCol = Draggable.create(this.colHandleEl, {
          type: 'x',
          onDrag() {
            const rawCols = Math.round((this.x - 12) / step);
            const nextC = Math.max(1, Math.min(self.maxCols, rawCols));
            if (nextC !== self.cols) {
              self.cols = nextC;
              if (self.splitCol >= self.cols) self.splitCol = Math.max(0, self.cols - 1);
              self.syncVisualGrid(true);
            }
          },
          onDragEnd() {
            self.syncVisualGrid(true);
          },
        });
        this.draggables.push(...dCol);
      }

      if (this.rowHandleEl) {
        const dRow = Draggable.create(this.rowHandleEl, {
          type: 'y',
          onDrag() {
            const rawRows = Math.round((this.y - 12) / step);
            const nextR = Math.max(1, Math.min(self.maxRows, rawRows));
            if (nextR !== self.rows) {
              self.rows = nextR;
              self.syncVisualGrid(true);
            }
          },
          onDragEnd() {
            self.syncVisualGrid(true);
          },
        });
        this.draggables.push(...dRow);
      }
    }, this.container);

    this.container.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dim, amtStr] = (btn.getAttribute('data-step') ?? '').split(':');
        const amt = Number(amtStr);
        if (dim === 'rows') this.setDims(this.rows + amt, this.cols, this.splitCol);
        if (dim === 'cols') this.setDims(this.rows, this.cols + amt, this.splitCol);
      });
    });

    this.splitRangeEl?.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.setDims(this.rows, this.cols, val);
    });

    this.container.querySelector('[data-action="split-ten"]')?.addEventListener('click', () => {
      if (this.splitCol > 0 && this.splitCol < this.cols) {
        this.setDims(this.rows, this.cols, 0);
      } else {
        const nextSplit = this.cols > 10 ? 10 : Math.max(1, Math.floor(this.cols / 2));
        this.setDims(this.rows, this.cols, nextSplit);
      }
    });

    this.container.querySelector('[data-action="transpose"]')?.addEventListener('click', () => {
      this.setVariant('bianshi');
    });
  }

  private renderDerivation(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 flex flex-col items-center gap-4 min-h-[190px] justify-center overflow-hidden">
        <div class="flex items-center justify-center">
          <div class="d-left flex flex-col items-center gap-1.5 will-change-transform">
            <div class="grid grid-cols-10 gap-[3px] p-2 rounded-lg border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)]">
              ${Array.from({ length: 60 }).map(() => `<span class="w-3.5 h-3.5 rounded-[2px] bg-[var(--color-accent)]/25 border border-[var(--color-accent)]/35"></span>`).join('')}
            </div>
            <span class="d-left-label opacity-0 math-num text-xs font-bold text-[var(--color-accent)]">6 × 10 = 60</span>
          </div>
          <span class="d-plus opacity-0 math-num text-lg font-bold text-[var(--ink-muted)] px-1">+</span>
          <div class="d-right flex flex-col items-center gap-1.5 will-change-transform">
            <div class="grid grid-cols-4 gap-[3px] p-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)]">
              ${Array.from({ length: 24 }).map(() => `<span class="w-3.5 h-3.5 rounded-[2px] bg-[var(--surface-subtle)] border border-[var(--border-strong)]"></span>`).join('')}
            </div>
            <span class="d-right-label opacity-0 math-num text-xs font-bold text-[var(--ink-primary)]">6 × 4 = 24</span>
          </div>
        </div>
        <div class="d-summary math-num text-xs font-medium text-[var(--ink-secondary)]">
          6 rows × 14 columns = one solid rectangle
        </div>
      </div>
    `;

    this.ctx = gsap.context(() => {
      const left = this.container!.querySelector('.d-left')!;
      const right = this.container!.querySelector('.d-right')!;
      const plus = this.container!.querySelector('.d-plus')!;
      const leftLbl = this.container!.querySelector('.d-left-label')!;
      const rightLbl = this.container!.querySelector('.d-right-label')!;
      const summary = this.container!.querySelector('.d-summary')!;

      const tl = gsap.timeline({ paused: true });
      tl.to(left, { x: -12, duration: 0.4, ease: 'power2.inOut' }, 0.2)
        .to(right, { x: 12, duration: 0.4, ease: 'power2.inOut' }, 0.2)
        .to(plus, { opacity: 1, duration: 0.22 }, 0.35)
        .to([leftLbl, rightLbl], { opacity: 1, y: -2, duration: 0.28 }, 0.65);

      this.derivTl = tl;
      this.onTimelineReady?.({
        setProgress: (p: number) => {
          const clamped = Math.max(0, Math.min(1, p));
          tl.progress(clamped);
          if (clamped < 0.33) {
            summary.textContent = '6 rows × 14 columns = one solid rectangle.';
          } else if (clamped < 0.68) {
            summary.textContent = 'Slice 14 into 10 + 4 — zero tiles added or lost.';
          } else {
            summary.textContent = 'Sum both sub-rectangles: 60 + 24 = 84.';
          }
        },
        getProgress: () => tl.progress(),
        getDuration: () => tl.duration(),
      });
    }, this.container);
  }
}

export function createMultiplicationAreaWidget(): MathWidgetPlugin {
  return new MultiplicationAreaWidget();
}
