import { gsap, Draggable, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface GrowthGeoPayload {
  mode?: 'explog' | 'geometry';
  base?: number;
  exp?: number;
  targetVal?: number;
  height?: number;
  apexX?: number;
  targetArea?: number;
}

/**
 * 60fps Exponential-to-Logarithm Curve Scrubber & Live-Drag Shear Geometry Canvas.
 */
export class GrowthGeometryWidget implements MathWidgetPlugin {
  id: string;

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private draggables: Draggable[] = [];
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];

  private mode: WidgetMode = 'sandbox';
  private flavor: 'explog' | 'geometry';

  // Exp/Log state
  private base = 2;
  private exp = 4;
  private targetVal: number | null = null;

  // Geometry state
  private triBase = 10;
  private triHeight = 6;
  private apexX = 5;
  private targetArea: number | null = null;

  constructor(id: string, defaultFlavor: 'explog' | 'geometry') {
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
      const handle = this.container!.querySelector('.gg-focus');
      if (handle) {
        gsap.fromTo(handle, { scale: 1 }, { scale: 1.2, transformOrigin: 'center', duration: motionDuration(0.22), yoyo: true, repeat: 3 });
      }
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as GrowthGeoPayload;
    if (p.mode) this.flavor = p.mode;
    if (this.flavor === 'explog') {
      this.base = p.base ?? 2;
      this.exp = p.exp ?? 4;
      this.targetVal = typeof p.targetVal === 'number' ? p.targetVal : null;
    } else {
      this.triBase = p.base ?? 10;
      this.triHeight = p.height ?? 6;
      this.apexX = p.apexX ?? 5;
      this.targetArea = typeof p.targetArea === 'number' ? p.targetArea : null;
    }
  }

  private cleanup(): void {
    this.draggables.forEach((d) => d.kill());
    this.draggables = [];
    this.ctx?.revert();
    this.ctx = null;
  }

  private buildStage(): void {
    if (!this.container) return;
    this.cleanup();
    if (this.flavor === 'explog') {
      this.buildExpLogStage();
    } else {
      this.buildGeometryStage();
    }
  }

  private buildExpLogStage(): void {
    if (!this.container) return;
    const maxExp = this.base === 3 ? 4 : 5;
    const maxY = Math.pow(this.base, maxExp);
    const svgW = 600;
    const svgH = 190;
    const padL = 48;
    const padR = 32;
    const padT = 22;
    const padB = 34;

    const toX = (e: number) => padL + (e / maxExp) * (svgW - padL - padR);
    const toY = (val: number) => svgH - padB - (val / maxY) * (svgH - padT - padB);

    const pts: string[] = [];
    for (let s = 0; s <= 50; s++) {
      const e = (s / 50) * maxExp;
      pts.push(`${s === 0 ? 'M' : 'L'} ${toX(e).toFixed(1)} ${toY(Math.pow(this.base, e)).toFixed(1)}`);
    }

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">Exponential & Logarithm Curve</span>
          <div class="flex items-center gap-1.5">
            <button type="button" data-base="2" class="hit-target px-3 py-1 rounded-lg border text-xs font-semibold math-num cursor-pointer ${
              this.base === 2 ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]' : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
            }">Base 2</button>
            <button type="button" data-base="3" class="hit-target px-3 py-1 rounded-lg border text-xs font-semibold math-num cursor-pointer ${
              this.base === 3 ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]' : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
            }">Base 3</button>
          </div>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <svg viewBox="0 0 ${svgW} ${svgH}" class="w-full h-auto block">
            <line x1="${padL}" y1="${svgH - padB}" x2="${svgW - padR}" y2="${svgH - padB}" stroke="var(--border-strong)" stroke-width="1.5" />
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${svgH - padB}" stroke="var(--border-strong)" stroke-width="1.5" />
            <path d="${pts.join(' ')}" fill="none" stroke="var(--ink-primary)" stroke-width="2.5" />
            <line class="el-drop-v" x1="0" y1="0" x2="0" y2="${svgH - padB}" stroke="var(--color-accent)" stroke-width="1.5" stroke-dasharray="4 3" />
            <line class="el-drop-h" x1="${padL}" y1="0" x2="0" y2="0" stroke="var(--color-accent)" stroke-width="1.5" stroke-dasharray="4 3" />
            <circle class="gg-focus el-dot" cx="0" cy="0" r="8" fill="var(--color-accent)" stroke="#FFFFFF" stroke-width="2.5" />
          </svg>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex items-center justify-between math-num text-sm">
            <span class="text-[var(--ink-secondary)]">Forward (Power):</span>
            <strong class="el-pow text-[var(--ink-primary)]"></strong>
          </div>
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex items-center justify-between math-num text-sm">
            <span class="text-[var(--ink-secondary)]">Inverse (Log):</span>
            <strong class="el-log text-[var(--color-accent)]"></strong>
          </div>
        </div>

        ${
          this.mode !== 'derivation'
            ? `
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1.5">
            <div class="flex justify-between text-xs font-medium text-[var(--ink-secondary)]">
              <span>Slide Exponent Steps (x)</span>
              <span class="el-step-lbl math-num font-bold text-[var(--color-accent)]"></span>
            </div>
            <input type="range" class="el-slider timeline-scrubber" min="0" max="${maxExp}" step="0.5" value="${Math.min(maxExp, this.exp)}" />
          </div>
        `
            : ''
        }
      </div>
    `;

    const dot = this.container.querySelector('.el-dot') as SVGCircleElement;
    const dropV = this.container.querySelector('.el-drop-v') as SVGLineElement;
    const dropH = this.container.querySelector('.el-drop-h') as SVGLineElement;
    const powEl = this.container.querySelector('.el-pow')!;
    const logEl = this.container.querySelector('.el-log')!;
    const stepLbl = this.container.querySelector('.el-step-lbl');

    const sync = () => {
      const clampedExp = Math.max(0, Math.min(maxExp, this.exp));
      const val = Math.round(Math.pow(this.base, clampedExp) * 100) / 100;
      const cx = toX(clampedExp);
      const cy = toY(val);

      gsap.to(dot, { attr: { cx, cy }, duration: motionDuration(0.22), ease: 'power3.out', overwrite: 'auto' });
      gsap.to(dropV, { attr: { x1: cx, y1: cy, x2: cx }, duration: motionDuration(0.22), ease: 'power3.out', overwrite: 'auto' });
      gsap.to(dropH, { attr: { y1: cy, x2: cx, y2: cy }, duration: motionDuration(0.22), ease: 'power3.out', overwrite: 'auto' });

      powEl.textContent = `${this.base}^${clampedExp} = ${val}`;
      logEl.textContent = `log_${this.base}(${val}) = ${clampedExp}`;
      if (stepLbl) stepLbl.textContent = `x = ${clampedExp} steps`;

      if (this.mode === 'boss' && this.targetVal !== null && Math.abs(val - this.targetVal) < 0.05) {
        this.resultCallback?.({ passed: true, userAnswer: String(clampedExp) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.exp = Math.round(p * maxExp * 2) / 2;
            sync();
          },
          getProgress: () => this.exp / maxExp,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelector('.el-slider')?.addEventListener('input', (e) => {
      this.exp = Number((e.target as HTMLInputElement).value);
      sync();
    });

    this.container.querySelectorAll('[data-base]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.base = Number(btn.getAttribute('data-base'));
        this.exp = Math.min(this.exp, this.base === 3 ? 4 : 5);
        this.buildExpLogStage();
      });
    });
  }

  private buildGeometryStage(): void {
    if (!this.container) return;
    const svgW = 620;
    const svgH = 210;
    const unitPx = 28;
    const originX = 110;
    const baseY = 172;

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">Drag Top Vertex Parallel to Base</span>
          <span class="geo-pyth math-num text-xs font-semibold text-[var(--ink-secondary)]"></span>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 overflow-x-auto">
          <svg viewBox="0 0 ${svgW} ${svgH}" class="geo-svg w-full h-auto min-w-[340px] block">
            <line class="geo-rail" x1="30" y1="0" x2="${svgW - 30}" y2="0" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="5 4" />
            <polygon class="geo-poly" points="" fill="rgba(37, 99, 235, 0.12)" stroke="var(--ink-primary)" stroke-width="2.5" stroke-linejoin="round" />
            <line class="geo-alt" x1="0" y1="0" x2="0" y2="${baseY}" stroke="var(--color-accent)" stroke-width="1.75" stroke-dasharray="4 3" />
            <g class="gg-focus geo-apex cursor-ew-resize" style="touch-action:none;">
              <circle r="22" fill="transparent" />
              <circle r="11" fill="var(--color-accent)" stroke="#FFFFFF" stroke-width="3" />
            </g>
          </svg>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
            <div class="flex justify-between font-semibold">
              <span class="text-[var(--ink-secondary)]">Base (b)</span>
              <span class="geo-b-val math-num"></span>
            </div>
            <input type="range" data-geo="base" min="4" max="14" step="1" value="${this.triBase}" class="timeline-scrubber" />
          </label>
          <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
            <div class="flex justify-between font-semibold">
              <span class="text-[var(--ink-secondary)]">Height (h)</span>
              <span class="geo-h-val math-num"></span>
            </div>
            <input type="range" data-geo="height" min="3" max="5" step="1" value="${Math.min(5, this.triHeight)}" class="timeline-scrubber" />
          </label>
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5 flex flex-col justify-center items-center math-num">
            <span class="text-[var(--ink-muted)]">Invariant Area = ½bh</span>
            <strong class="geo-area text-base text-[var(--ink-primary)]"></strong>
          </div>
        </div>
      </div>
    `;

    const svgEl = this.container.querySelector('.geo-svg') as SVGSVGElement;
    const rail = this.container.querySelector('.geo-rail') as SVGLineElement;
    const poly = this.container.querySelector('.geo-poly') as SVGPolygonElement;
    const alt = this.container.querySelector('.geo-alt') as SVGLineElement;
    const apex = this.container.querySelector('.geo-apex') as SVGGElement;
    const bVal = this.container.querySelector('.geo-b-val')!;
    const hVal = this.container.querySelector('.geo-h-val')!;
    const areaEl = this.container.querySelector('.geo-area')!;
    const pythEl = this.container.querySelector('.geo-pyth')!;

    this.triHeight = Math.min(5, Math.max(3, this.triHeight));

    const sync = () => {
      const hPx = this.triHeight * unitPx;
      const topY = baseY - hPx;
      const x1 = originX;
      const x2 = originX + this.triBase * unitPx;
      const ax = originX + this.apexX * unitPx;

      rail.setAttribute('y1', String(topY));
      rail.setAttribute('y2', String(topY));
      poly.setAttribute('points', `${x1},${baseY} ${x2},${baseY} ${ax},${topY}`);
      alt.setAttribute('x1', String(ax));
      alt.setAttribute('y1', String(topY));
      alt.setAttribute('x2', String(ax));
      apex.setAttribute('transform', `translate(${ax}, ${topY})`);

      const area = (this.triBase * this.triHeight) / 2;
      bVal.textContent = String(this.triBase);
      hVal.textContent = String(this.triHeight);
      areaEl.textContent = `${area} sq units`;

      if (Math.abs(this.apexX) < 0.15) {
        const hyp = Math.round(Math.hypot(this.triBase, this.triHeight) * 100) / 100;
        pythEl.textContent = `Right angle! Hypotenuse c = √(${this.triBase}² + ${this.triHeight}²) = ${hyp}`;
      } else {
        pythEl.textContent = `Apex x = ${Math.round(this.apexX * 10) / 10} · Area never changes while sliding`;
      }

      if (this.mode === 'boss' && this.targetArea !== null && Math.abs(area - this.targetArea) < 0.01) {
        this.resultCallback?.({ passed: true, userAnswer: String(area) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      const self = this;
      const proxy = document.createElement('div');
      let startApex = this.apexX;

      const d = Draggable.create(proxy, {
        trigger: apex,
        type: 'x',
        onPress() {
          startApex = self.apexX;
          gsap.set(proxy, { x: 0 });
        },
        onDrag() {
          const rect = svgEl.getBoundingClientRect();
          const svgDx = this.x * (svgW / Math.max(1, rect.width));
          self.apexX = Math.max(-2, Math.min(15, startApex + svgDx / unitPx));
          sync();
        },
        onRelease() {
          const snapped = Math.round(self.apexX * 2) / 2;
          const anim = { v: self.apexX };
          gsap.to(anim, {
            v: snapped,
            duration: motionDuration(0.25),
            ease: 'power2.out',
            onUpdate: () => {
              self.apexX = anim.v;
              sync();
            },
          });
        },
      });
      this.draggables.push(...d);

      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.apexX = p * 12;
            sync();
          },
          getProgress: () => this.apexX / 12,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelectorAll('[data-geo]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const key = inp.getAttribute('data-geo');
        const val = Number((e.target as HTMLInputElement).value);
        if (key === 'base') this.triBase = val;
        else this.triHeight = val;
        sync();
      });
    });
  }
}

export function createExpLogWidget(): MathWidgetPlugin {
  return new GrowthGeometryWidget('exp-log-doubling-slider', 'explog');
}

export function createVisualGeometryWidget(): MathWidgetPlugin {
  return new GrowthGeometryWidget('draggable-visual-geometry', 'geometry');
}
