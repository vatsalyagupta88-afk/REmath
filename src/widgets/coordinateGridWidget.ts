import { gsap, Draggable, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface CoordPayload {
  mode?: 'points' | 'lines';
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  targetDist?: number;
  m1?: number;
  b1?: number;
  m2?: number;
  b2?: number;
  targetX?: number;
  targetY?: number;
}

/**
 * 60fps Persistent-SVG Coordinate Grid Widget.
 * - 'points' mode: Draggable A and B points with live right-triangle Δx/Δy legs, distance, and midpoint.
 * - 'lines' mode: Interactive slopes/intercepts for two linear equations with live intersection marker.
 */
export class CoordinateGridWidget implements MathWidgetPlugin {
  id = 'coordinate-grid';

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private draggables: Draggable[] = [];
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];

  private mode: WidgetMode = 'sandbox';
  private submode: 'points' | 'lines' = 'points';

  private x1 = -2;
  private y1 = -1;
  private x2 = 2;
  private y2 = 2;
  private targetDist: number | null = null;

  private m1 = 1;
  private b1 = 1;
  private m2 = -1;
  private b2 = 5;
  private targetX: number | null = null;
  private targetY: number | null = null;

  private readonly min = -6;
  private readonly max = 6;
  private readonly size = 340;
  private readonly pad = 28;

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
      const handles = this.container!.querySelectorAll('.cg-focus');
      gsap.fromTo(handles, { scale: 1 }, { scale: 1.25, transformOrigin: 'center', duration: motionDuration(0.22), yoyo: true, repeat: 3 });
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as CoordPayload;
    this.submode = p.mode ?? 'points';
    this.x1 = p.x1 ?? -2;
    this.y1 = p.y1 ?? -1;
    this.x2 = p.x2 ?? 2;
    this.y2 = p.y2 ?? 2;
    this.targetDist = typeof p.targetDist === 'number' ? p.targetDist : null;
    this.m1 = p.m1 ?? 1;
    this.b1 = p.b1 ?? 1;
    this.m2 = p.m2 ?? -1;
    this.b2 = p.b2 ?? 5;
    this.targetX = typeof p.targetX === 'number' ? p.targetX : null;
    this.targetY = typeof p.targetY === 'number' ? p.targetY : null;
  }

  private cleanup(): void {
    this.draggables.forEach((d) => d.kill());
    this.draggables = [];
    this.ctx?.revert();
    this.ctx = null;
  }

  private toSvgX(x: number): number {
    return this.pad + ((x - this.min) / (this.max - this.min)) * (this.size - this.pad * 2);
  }

  private toSvgY(y: number): number {
    return this.size - this.pad - ((y - this.min) / (this.max - this.min)) * (this.size - this.pad * 2);
  }

  private fromSvgX(sx: number): number {
    return this.min + ((sx - this.pad) / (this.size - this.pad * 2)) * (this.max - this.min);
  }

  private fromSvgY(sy: number): number {
    return this.min + ((this.size - this.pad - sy) / (this.size - this.pad * 2)) * (this.max - this.min);
  }

  private gridLinesHtml(): string {
    const lines: string[] = [];
    for (let i = this.min; i <= this.max; i++) {
      const gx = this.toSvgX(i);
      const gy = this.toSvgY(i);
      const isAxis = i === 0;
      const stroke = isAxis ? 'var(--ink-primary)' : 'var(--border-hairline)';
      const width = isAxis ? 1.8 : 1;
      lines.push(`<line x1="${gx}" y1="${this.pad}" x2="${gx}" y2="${this.size - this.pad}" stroke="${stroke}" stroke-width="${width}" />`);
      lines.push(`<line x1="${this.pad}" y1="${gy}" x2="${this.size - this.pad}" y2="${gy}" stroke="${stroke}" stroke-width="${width}" />`);
      if (i !== 0 && i % 2 === 0) {
        lines.push(`<text x="${gx}" y="${this.toSvgY(0) + 14}" text-anchor="middle" class="math-num" font-size="10" fill="var(--ink-muted)">${i}</text>`);
        lines.push(`<text x="${this.toSvgX(0) - 10}" y="${gy + 3}" text-anchor="end" class="math-num" font-size="10" fill="var(--ink-muted)">${i}</text>`);
      }
    }
    return lines.join('');
  }

  private buildStage(): void {
    if (!this.container) return;
    this.cleanup();
    if (this.submode === 'lines') {
      this.buildLinesStage();
    } else {
      this.buildPointsStage();
    }
  }

  private buildPointsStage(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span class="font-medium uppercase tracking-wider">Drag Points A & B on the Plane</span>
          <span class="cg-readout math-num font-semibold text-[var(--ink-primary)]"></span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <svg viewBox="0 0 ${this.size} ${this.size}" class="cg-svg w-full max-w-[320px] mx-auto block">
            ${this.gridLinesHtml()}
            <line class="cg-leg-x" x1="0" y1="0" x2="0" y2="0" stroke="var(--ink-muted)" stroke-width="1.8" stroke-dasharray="4 3" />
            <line class="cg-leg-y" x1="0" y1="0" x2="0" y2="0" stroke="var(--ink-muted)" stroke-width="1.8" stroke-dasharray="4 3" />
            <line class="cg-hyp" x1="0" y1="0" x2="0" y2="0" stroke="var(--color-accent)" stroke-width="2.6" />
            <circle class="cg-mid" cx="0" cy="0" r="4.5" fill="var(--color-success)" />
            <g class="cg-focus cg-pt-a cursor-grab active:cursor-grabbing" style="touch-action:none;">
              <circle r="18" fill="transparent" />
              <circle r="9" fill="var(--color-accent)" stroke="#FFFFFF" stroke-width="2.5" />
            </g>
            <g class="cg-focus cg-pt-b cursor-grab active:cursor-grabbing" style="touch-action:none;">
              <circle r="18" fill="transparent" />
              <circle r="9" fill="var(--ink-primary)" stroke="#FFFFFF" stroke-width="2.5" />
            </g>
          </svg>

          <div class="flex flex-col gap-2.5 text-xs math-num">
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Point A (blue)</span>
              <strong class="cg-a-lbl text-[var(--color-accent)]"></strong>
            </div>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Point B (slate)</span>
              <strong class="cg-b-lbl text-[var(--ink-primary)]"></strong>
            </div>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Legs (Δx, Δy)</span>
              <strong class="cg-legs-lbl text-[var(--ink-primary)]"></strong>
            </div>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Distance d</span>
              <strong class="cg-dist-lbl text-[var(--color-accent)]"></strong>
            </div>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Midpoint M</span>
              <strong class="cg-mid-lbl text-[var(--color-success)]"></strong>
            </div>
          </div>
        </div>
      </div>
    `;

    const svgEl = this.container.querySelector('.cg-svg') as SVGSVGElement;
    const ptA = this.container.querySelector('.cg-pt-a') as SVGGElement;
    const ptB = this.container.querySelector('.cg-pt-b') as SVGGElement;
    const legX = this.container.querySelector('.cg-leg-x') as SVGLineElement;
    const legY = this.container.querySelector('.cg-leg-y') as SVGLineElement;
    const hyp = this.container.querySelector('.cg-hyp') as SVGLineElement;
    const mid = this.container.querySelector('.cg-mid') as SVGCircleElement;

    const aLbl = this.container.querySelector('.cg-a-lbl')!;
    const bLbl = this.container.querySelector('.cg-b-lbl')!;
    const legsLbl = this.container.querySelector('.cg-legs-lbl')!;
    const distLbl = this.container.querySelector('.cg-dist-lbl')!;
    const midLbl = this.container.querySelector('.cg-mid-lbl')!;
    const readout = this.container.querySelector('.cg-readout')!;

    const sync = () => {
      const ax = this.toSvgX(this.x1);
      const ay = this.toSvgY(this.y1);
      const bx = this.toSvgX(this.x2);
      const by = this.toSvgY(this.y2);

      ptA.setAttribute('transform', `translate(${ax}, ${ay})`);
      ptB.setAttribute('transform', `translate(${bx}, ${by})`);
      legX.setAttribute('x1', String(ax));
      legX.setAttribute('y1', String(ay));
      legX.setAttribute('x2', String(bx));
      legX.setAttribute('y2', String(ay));
      legY.setAttribute('x1', String(bx));
      legY.setAttribute('y1', String(ay));
      legY.setAttribute('x2', String(bx));
      legY.setAttribute('y2', String(by));
      hyp.setAttribute('x1', String(ax));
      hyp.setAttribute('y1', String(ay));
      hyp.setAttribute('x2', String(bx));
      hyp.setAttribute('y2', String(by));
      mid.setAttribute('cx', String((ax + bx) / 2));
      mid.setAttribute('cy', String((ay + by) / 2));

      const dx = Math.round((this.x2 - this.x1) * 10) / 10;
      const dy = Math.round((this.y2 - this.y1) * 10) / 10;
      const dist = Math.round(Math.hypot(dx, dy) * 100) / 100;
      const mx = Math.round(((this.x1 + this.x2) / 2) * 10) / 10;
      const my = Math.round(((this.y1 + this.y2) / 2) * 10) / 10;

      aLbl.textContent = `(${Math.round(this.x1)}, ${Math.round(this.y1)})`;
      bLbl.textContent = `(${Math.round(this.x2)}, ${Math.round(this.y2)})`;
      legsLbl.textContent = `|Δx|=${Math.abs(dx)}, |Δy|=${Math.abs(dy)}`;
      distLbl.textContent = `√(${dx * dx} + ${dy * dy}) = ${dist}`;
      midLbl.textContent = `(${mx}, ${my})`;
      readout.textContent = `d = ${dist}`;

      if (this.mode === 'boss' && this.targetDist !== null && Math.abs(dist - this.targetDist) < 0.05) {
        this.resultCallback?.({ passed: true, userAnswer: String(dist) });
      }
    };

    const bindPoint = (el: SVGGElement, which: 'a' | 'b') => {
      const proxy = document.createElement('div');
      let sx = 0;
      let sy = 0;
      const d = Draggable.create(proxy, {
        trigger: el,
        type: 'x,y',
        onPress: () => {
          sx = which === 'a' ? this.x1 : this.x2;
          sy = which === 'a' ? this.y1 : this.y2;
          gsap.set(proxy, { x: 0, y: 0 });
        },
        onDrag: () => {
          const rect = svgEl.getBoundingClientRect();
          const scale = this.size / Math.max(1, rect.width);
          const nx = Math.max(this.min, Math.min(this.max, this.fromSvgX(this.toSvgX(sx) + (gsap.getProperty(proxy, 'x') as number) * scale)));
          const ny = Math.max(this.min, Math.min(this.max, this.fromSvgY(this.toSvgY(sy) + (gsap.getProperty(proxy, 'y') as number) * scale)));
          if (which === 'a') {
            this.x1 = Math.round(nx);
            this.y1 = Math.round(ny);
          } else {
            this.x2 = Math.round(nx);
            this.y2 = Math.round(ny);
          }
          sync();
        },
      });
      this.draggables.push(...d);
    };

    this.ctx = gsap.context(() => {
      sync();
      bindPoint(ptA, 'a');
      bindPoint(ptB, 'b');

      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.x2 = Math.round(-2 + 4 * p);
            this.y2 = Math.round(-1 + 3 * p);
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);
  }

  private buildLinesStage(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span class="font-medium uppercase tracking-wider">Intersecting Linear System</span>
          <span class="cg-inter math-num font-semibold text-[var(--color-success)]"></span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <svg viewBox="0 0 ${this.size} ${this.size}" class="w-full max-w-[320px] mx-auto block">
            ${this.gridLinesHtml()}
            <line class="cg-line-1" x1="0" y1="0" x2="0" y2="0" stroke="var(--color-accent)" stroke-width="2.6" />
            <line class="cg-line-2" x1="0" y1="0" x2="0" y2="0" stroke="var(--ink-primary)" stroke-width="2.6" />
            <circle class="cg-focus cg-cross" cx="0" cy="0" r="7" fill="var(--color-success)" stroke="#FFFFFF" stroke-width="2.5" opacity="0" />
          </svg>

          <div class="flex flex-col gap-3 text-xs">
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1">
              <div class="flex justify-between font-semibold math-num">
                <span class="text-[var(--color-accent)]">Line 1 intercept (b₁)</span>
                <span class="cg-l1-eq text-[var(--color-accent)]"></span>
              </div>
              <input type="range" data-b="1" min="-4" max="5" step="1" value="${this.b1}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1">
              <div class="flex justify-between font-semibold math-num">
                <span class="text-[var(--ink-primary)]">Line 2 intercept (b₂)</span>
                <span class="cg-l2-eq text-[var(--ink-primary)]"></span>
              </div>
              <input type="range" data-b="2" min="-4" max="6" step="1" value="${this.b2}" class="timeline-scrubber" />
            </label>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3 math-num text-xs text-[var(--ink-secondary)]">
              <div class="cg-sys-note"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const l1 = this.container.querySelector('.cg-line-1') as SVGLineElement;
    const l2 = this.container.querySelector('.cg-line-2') as SVGLineElement;
    const cross = this.container.querySelector('.cg-cross') as SVGCircleElement;
    const eq1 = this.container.querySelector('.cg-l1-eq')!;
    const eq2 = this.container.querySelector('.cg-l2-eq')!;
    const interLbl = this.container.querySelector('.cg-inter')!;
    const noteEl = this.container.querySelector('.cg-sys-note')!;

    const fmtLine = (m: number, b: number) => {
      const mStr = m === 1 ? 'x' : m === -1 ? '−x' : `${m}x`;
      const bStr = b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`;
      return `y = ${mStr}${bStr}`;
    };

    const sync = () => {
      const setLine = (el: SVGLineElement, m: number, b: number) => {
        const xa = this.min;
        const ya = m * xa + b;
        const xb = this.max;
        const yb = m * xb + b;
        gsap.to(el, {
          attr: { x1: this.toSvgX(xa), y1: this.toSvgY(ya), x2: this.toSvgX(xb), y2: this.toSvgY(yb) },
          duration: motionDuration(0.24),
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      setLine(l1, this.m1, this.b1);
      setLine(l2, this.m2, this.b2);
      eq1.textContent = fmtLine(this.m1, this.b1);
      eq2.textContent = fmtLine(this.m2, this.b2);

      if (this.m1 === this.m2) {
        gsap.to(cross, { opacity: 0, duration: motionDuration(0.18) });
        interLbl.textContent = this.b1 === this.b2 ? 'Infinitely many solutions (same line)' : 'Parallel — no solution';
        noteEl.textContent = 'Equal slopes never cross once unless they overlap completely.';
      } else {
        const ix = Math.round(((this.b2 - this.b1) / (this.m1 - this.m2)) * 100) / 100;
        const iy = Math.round((this.m1 * ix + this.b1) * 100) / 100;
        gsap.to(cross, {
          attr: { cx: this.toSvgX(ix), cy: this.toSvgY(iy) },
          opacity: 1,
          duration: motionDuration(0.24),
          ease: 'power2.out',
          overwrite: 'auto',
        });
        interLbl.textContent = `Crossing: (${ix}, ${iy})`;
        noteEl.textContent = `Both equations hold simultaneously at x = ${ix}, y = ${iy}.`;

        if (
          this.mode === 'boss' &&
          this.targetX !== null &&
          this.targetY !== null &&
          Math.abs(ix - this.targetX) < 0.05 &&
          Math.abs(iy - this.targetY) < 0.05
        ) {
          this.resultCallback?.({ passed: true, userAnswer: `(${ix}, ${iy})` });
        }
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.b2 = Math.round(1 + 4 * p);
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelectorAll('[data-b]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const which = inp.getAttribute('data-b');
        const v = Number((e.target as HTMLInputElement).value);
        if (which === '1') this.b1 = v;
        else this.b2 = v;
        sync();
      });
    });
  }
}

export function createCoordinateGridWidget(): MathWidgetPlugin {
  return new CoordinateGridWidget();
}
