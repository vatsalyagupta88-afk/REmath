import { gsap, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface CircleSolidPayload {
  radius?: number;
  angle?: number;
  slices?: number;
  targetAngle?: number;
  l?: number;
  w?: number;
  h?: number;
  unfold?: number;
  targetVol?: number;
}

/**
 * Circle Sector Slicer & 3D Cuboid Net / Layer Stacker.
 */
export class CircleSolidWidget implements MathWidgetPlugin {
  id: string;

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];

  private mode: WidgetMode = 'sandbox';
  private flavor: 'circle' | 'solid';

  private radius = 7;
  private angle = 90;
  private targetAngle: number | null = null;

  private l = 6;
  private w = 4;
  private h = 3;
  private targetVol: number | null = null;

  constructor(id: string, flavor: 'circle' | 'solid') {
    this.id = id;
    this.flavor = flavor;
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
      const el = this.container!.querySelector('.cs-focus');
      if (el) gsap.fromTo(el, { scale: 1 }, { scale: 1.06, duration: motionDuration(0.24), yoyo: true, repeat: 3 });
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as CircleSolidPayload;
    this.radius = p.radius ?? 7;
    this.angle = p.angle ?? 90;
    this.targetAngle = typeof p.targetAngle === 'number' ? p.targetAngle : null;
    this.l = p.l ?? 6;
    this.w = p.w ?? 4;
    this.h = p.h ?? 3;
    this.targetVol = typeof p.targetVol === 'number' ? p.targetVol : null;
  }

  private buildStage(): void {
    if (!this.container) return;
    this.ctx?.revert();
    this.ctx = null;
    if (this.flavor === 'circle') this.buildCircleStage();
    else this.buildSolidStage();
  }

  private buildCircleStage(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span class="font-medium uppercase tracking-wider">Circle Sector & Arc Slicer</span>
          <span class="cs-frac math-num font-semibold text-[var(--color-accent)]"></span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4 items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <svg viewBox="0 0 220 220" class="cs-focus w-48 h-48 mx-auto block">
            <circle cx="110" cy="110" r="84" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="2" />
            <path class="cs-wedge" d="" fill="rgba(37, 99, 235, 0.2)" stroke="var(--color-accent)" stroke-width="2.5" />
            <circle cx="110" cy="110" r="4" fill="var(--ink-primary)" />
          </svg>

          <div class="flex flex-col gap-2.5 text-xs math-num">
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Sector Area (θ/360 × πr²)</span>
              <strong class="cs-area text-[var(--color-accent)]"></strong>
            </div>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Arc Length (θ/360 × 2πr)</span>
              <strong class="cs-arc text-[var(--ink-primary)]"></strong>
            </div>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
              <div class="flex justify-between font-semibold">
                <span>Radius r</span><span class="cs-r-val"></span>
              </div>
              <input type="range" data-c="r" min="2" max="14" step="1" value="${this.radius}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex flex-col gap-1">
              <div class="flex justify-between font-semibold">
                <span>Central Angle θ</span><span class="cs-a-val"></span>
              </div>
              <input type="range" data-c="a" min="30" max="360" step="15" value="${this.angle}" class="timeline-scrubber" />
            </label>
          </div>
        </div>
      </div>
    `;

    const wedge = this.container.querySelector('.cs-wedge') as SVGPathElement;
    const areaEl = this.container.querySelector('.cs-area')!;
    const arcEl = this.container.querySelector('.cs-arc')!;
    const fracEl = this.container.querySelector('.cs-frac')!;
    const rVal = this.container.querySelector('.cs-r-val')!;
    const aVal = this.container.querySelector('.cs-a-val')!;

    const sync = () => {
      const cx = 110;
      const cy = 110;
      const R = 84;
      if (this.angle >= 360) {
        wedge.setAttribute('d', `M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx - 0.1} ${cy - R} Z`);
      } else {
        const rad = (this.angle * Math.PI) / 180;
        const ex = cx + R * Math.cos(-Math.PI / 2 + rad);
        const ey = cy + R * Math.sin(-Math.PI / 2 + rad);
        const large = this.angle > 180 ? 1 : 0;
        wedge.setAttribute('d', `M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 ${large} 1 ${ex.toFixed(1)} ${ey.toFixed(1)} Z`);
      }
      const frac = this.angle / 360;
      const areaPi = Math.round(frac * this.radius * this.radius * 100) / 100;
      const arcPi = Math.round(frac * 2 * this.radius * 100) / 100;
      areaEl.textContent = `${areaPi}π ≈ ${(areaPi * Math.PI).toFixed(1)}`;
      arcEl.textContent = `${arcPi}π ≈ ${(arcPi * Math.PI).toFixed(1)}`;
      fracEl.textContent = `${this.angle}° / 360° = ${(frac * 100).toFixed(0)}% of circle`;
      rVal.textContent = String(this.radius);
      aVal.textContent = `${this.angle}°`;

      if (this.mode === 'boss' && this.targetAngle !== null && this.angle === this.targetAngle) {
        this.resultCallback?.({ passed: true, userAnswer: String(this.angle) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.angle = Math.max(30, Math.round((360 * p) / 15) * 15);
            sync();
          },
          getProgress: () => this.angle / 360,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelectorAll('[data-c]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const k = inp.getAttribute('data-c');
        const v = Number((e.target as HTMLInputElement).value);
        if (k === 'r') this.radius = v;
        else this.angle = v;
        sync();
      });
    });
  }

  private buildSolidStage(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span class="font-medium uppercase tracking-wider">Cuboid Net (Surface Area) & Layer Stack (Volume)</span>
          <span class="sn-ratio math-num font-semibold text-[var(--color-accent)]"></span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-[1fr_230px] gap-4 items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <svg viewBox="0 0 340 200" class="cs-focus w-full max-w-[330px] mx-auto block">
            <g class="sn-net"></g>
          </svg>

          <div class="flex flex-col gap-2 text-xs math-num">
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Surface Area (6 faces)</span>
              <strong class="sn-sa text-[var(--ink-primary)]"></strong>
            </div>
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2.5 flex justify-between">
              <span class="text-[var(--ink-secondary)]">Volume (l × w × h)</span>
              <strong class="sn-vol text-[var(--color-accent)]"></strong>
            </div>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2 flex flex-col gap-1">
              <div class="flex justify-between"><span>Length l</span><span class="sn-l"></span></div>
              <input type="range" data-s="l" min="2" max="8" value="${this.l}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2 flex flex-col gap-1">
              <div class="flex justify-between"><span>Width w</span><span class="sn-w"></span></div>
              <input type="range" data-s="w" min="2" max="6" value="${this.w}" class="timeline-scrubber" />
            </label>
            <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-2 flex flex-col gap-1">
              <div class="flex justify-between"><span>Height h</span><span class="sn-h"></span></div>
              <input type="range" data-s="h" min="1" max="5" value="${this.h}" class="timeline-scrubber" />
            </label>
          </div>
        </div>
      </div>
    `;

    const netG = this.container.querySelector('.sn-net')!;
    const saEl = this.container.querySelector('.sn-sa')!;
    const volEl = this.container.querySelector('.sn-vol')!;
    const ratioEl = this.container.querySelector('.sn-ratio')!;
    const lEl = this.container.querySelector('.sn-l')!;
    const wEl = this.container.querySelector('.sn-w')!;
    const hEl = this.container.querySelector('.sn-h')!;

    const sync = () => {
      const s = 14;
      const L = this.l * s;
      const W = this.w * s;
      const H = this.h * s;
      const cx = 115;
      const cy = 72;

      netG.innerHTML = `
        <rect x="${cx}" y="${cy}" width="${L}" height="${W}" rx="3" fill="rgba(37,99,235,0.16)" stroke="var(--color-accent)" stroke-width="2" />
        <rect x="${cx}" y="${cy - H}" width="${L}" height="${H}" rx="3" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="1.5" />
        <rect x="${cx}" y="${cy + W}" width="${L}" height="${H}" rx="3" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="1.5" />
        <rect x="${cx - H}" y="${cy}" width="${H}" height="${W}" rx="3" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="1.5" />
        <rect x="${cx + L}" y="${cy}" width="${H}" height="${W}" rx="3" fill="var(--surface-card)" stroke="var(--border-strong)" stroke-width="1.5" />
        <rect x="${cx + L + H}" y="${cy}" width="${L}" height="${W}" rx="3" fill="rgba(37,99,235,0.08)" stroke="var(--border-strong)" stroke-width="1.5" />
        <text x="${cx + L / 2}" y="${cy + W / 2 + 4}" text-anchor="middle" class="math-num" font-size="11" font-weight="700" fill="var(--color-accent)">${this.l}×${this.w}=${this.l * this.w}</text>
      `;

      const sa = 2 * (this.l * this.w + this.w * this.h + this.h * this.l);
      const vol = this.l * this.w * this.h;
      saEl.textContent = `${sa} sq units`;
      volEl.textContent = `${vol} cu units`;
      ratioEl.textContent = `${this.h} layers × ${this.l * this.w} base = ${vol}`;
      lEl.textContent = String(this.l);
      wEl.textContent = String(this.w);
      hEl.textContent = String(this.h);

      if (this.mode === 'boss' && this.targetVol !== null && vol === this.targetVol) {
        this.resultCallback?.({ passed: true, userAnswer: String(vol) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.h = Math.max(1, Math.round(1 + 4 * p));
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelectorAll('[data-s]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const k = inp.getAttribute('data-s');
        const v = Number((e.target as HTMLInputElement).value);
        if (k === 'l') this.l = v;
        else if (k === 'w') this.w = v;
        else this.h = v;
        sync();
      });
    });
  }
}

export function createCircleSectorWidget(): MathWidgetPlugin {
  return new CircleSolidWidget('circle-sector-slicer', 'circle');
}

export function createSolidNetWidget(): MathWidgetPlugin {
  return new CircleSolidWidget('solid-net-builder', 'solid');
}
