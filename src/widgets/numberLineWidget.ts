import { gsap, Draggable, DrawSVGPlugin, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface NumberLinePayload {
  start?: number;
  hops?: number[];
  target?: number;
  min?: number;
  max?: number;
  unitFloor?: boolean;
  expr?: string;
}

const BIANSHI_PRESETS: NumberLinePayload[] = [
  { start: -5, hops: [9], target: 4, min: -7, max: 7, unitFloor: false, expr: '-5 + 9' },
  { start: 4, hops: [-11], target: -7, min: -9, max: 6, unitFloor: false, expr: '4 - 11' },
  { start: 8, hops: [-12, 5], target: 1, min: -6, max: 10, unitFloor: false, expr: '8 - 12 + 5' },
];

/**
 * 60fps Persistent-SVG Number-Line Hopper.
 * Never rebuilds SVG during puck dragging or hop animations — glides continuously with
 * real-time parabolic SVG arcs and synchronized DrawSVG choreography.
 */
export class NumberLineWidget implements MathWidgetPlugin {
  id = 'number-line-hopper';

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private draggables: Draggable[] = [];
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];
  private onStatusChange?: WidgetMountConfig['onStatusChange'];

  private mode: WidgetMode = 'sandbox';
  private start = 3;
  private animPos = 3; // continuous floating value during 60fps motion!
  private currentPos = 3;
  private hops: number[] = [-7];
  private target: number | null = -4;
  private min = -6;
  private max = 6;
  private unitFloor = false;
  private exprLabel = '3 - 7';
  private bianshiIdx = 0;
  private activeTl: gsap.core.Timeline | null = null;

  private readonly svgW = 660;
  private readonly padX = 40;

  // Persistent SVG / DOM references
  private puckG: SVGGElement | null = null;
  private liveArcPath: SVGPathElement | null = null;
  private liveArcText: SVGTextElement | null = null;
  private hopsGroup: SVGGElement | null = null;
  private unitBlocksGroup: SVGGElement | null = null;
  private readoutEl: HTMLElement | null = null;
  private zeroLineEl: SVGLineElement | null = null;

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
      if (this.container) this.container.innerHTML = '';
      this.container = null;
    };
  }

  setVariant(mode: WidgetMode, payload?: unknown): void {
    this.mode = mode;
    if (mode === 'bianshi' && !payload) {
      const next = BIANSHI_PRESETS[this.bianshiIdx % BIANSHI_PRESETS.length];
      this.bianshiIdx += 1;
      this.applyPayload(next);
    } else {
      this.applyPayload(payload);
    }
    this.buildStage();
  }

  playNudge(level: 1 | 2): void {
    if (!this.ctx) return;
    this.ctx.add(() => {
      if (level === 1 && this.puckG) {
        gsap.fromTo(
          this.puckG,
          { scale: 1 },
          { scale: 1.22, transformOrigin: 'center center', duration: motionDuration(0.22), yoyo: true, repeat: 3, ease: 'sine.inOut' }
        );
      } else if (level === 2 && this.zeroLineEl) {
        this.zeroLineEl.setAttribute('stroke', 'var(--color-warning)');
        gsap.fromTo(
          this.zeroLineEl,
          { opacity: 0.3 },
          { opacity: 1, duration: motionDuration(0.24), yoyo: true, repeat: 3 }
        );
      }
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as NumberLinePayload;
    this.start = typeof p.start === 'number' ? p.start : 3;
    this.currentPos = this.start;
    this.animPos = this.start;
    this.hops = Array.isArray(p.hops) ? [...p.hops] : [];
    this.target = typeof p.target === 'number' ? p.target : null;
    this.unitFloor = Boolean(p.unitFloor);
    this.min = typeof p.min === 'number' ? p.min : this.unitFloor ? 0 : -6;
    this.max = typeof p.max === 'number' ? p.max : this.unitFloor ? 8 : 6;
    this.exprLabel = p.expr ?? (this.unitFloor ? '1 + 1' : '3 - 7');
  }

  private cleanup(): void {
    this.draggables.forEach((d) => d.kill());
    this.draggables = [];
    this.activeTl?.kill();
    this.activeTl = null;
    this.ctx?.revert();
    this.ctx = null;
  }

  private get axisY(): number {
    return this.unitFloor ? 132 : 114;
  }

  private valToX(val: number): number {
    const span = Math.max(1, this.max - this.min);
    return this.padX + ((val - this.min) / span) * (this.svgW - this.padX * 2);
  }

  private xToVal(x: number): number {
    const ratio = (x - this.padX) / (this.svgW - this.padX * 2);
    return this.min + ratio * (this.max - this.min);
  }

  private arcPathD(v1: number, v2: number): { d: string; mx: number; yPeak: number } {
    const x1 = this.valToX(v1);
    const x2 = this.valToX(v2);
    const dist = Math.abs(x2 - x1);
    const yPeak = Math.max(22, this.axisY - Math.min(72, 24 + dist * 0.23));
    const mx = (x1 + x2) / 2;
    return {
      d: `M ${x1} ${this.axisY - 6} Q ${mx} ${yPeak} ${x2} ${this.axisY - 6}`,
      mx,
      yPeak,
    };
  }

  private syncContinuousPosition(val: number, showLiveArc = true): void {
    this.animPos = val;
    const x = this.valToX(val);
    if (this.puckG) {
      this.puckG.setAttribute('transform', `translate(${x}, ${this.axisY})`);
    }

    if (this.liveArcPath && this.liveArcText) {
      const delta = val - this.start;
      if (showLiveArc && Math.abs(delta) > 0.08) {
        const { d, mx, yPeak } = this.arcPathD(this.start, val);
        this.liveArcPath.setAttribute('d', d);
        this.liveArcPath.setAttribute('opacity', '1');
        const roundedDelta = Math.round(delta);
        this.liveArcText.setAttribute('x', String(mx));
        this.liveArcText.setAttribute('y', String(yPeak + 16));
        this.liveArcText.textContent =
          roundedDelta >= 0 ? `+${roundedDelta}` : `−${Math.abs(roundedDelta)}`;
        this.liveArcText.setAttribute('opacity', Math.abs(roundedDelta) > 0 ? '1' : '0');
      } else {
        this.liveArcPath.setAttribute('opacity', '0');
        this.liveArcText.setAttribute('opacity', '0');
      }
    }

    if (this.unitFloor && this.unitBlocksGroup) {
      const count = Math.max(0, Math.round(val));
      const rects: string[] = [];
      for (let i = 0; i < count; i++) {
        const bx = this.valToX(i);
        const bw = this.valToX(i + 1) - bx - 6;
        const isAdded = i >= this.start;
        rects.push(
          `<rect x="${bx + 3}" y="${this.axisY + 26}" width="${Math.max(10, bw)}" height="18" rx="4" fill="${isAdded ? 'var(--color-accent-soft)' : 'var(--surface-subtle)'
          }" stroke="${isAdded ? 'var(--color-accent)' : 'var(--border-strong)'}" stroke-width="1.5" />`
        );
      }
      this.unitBlocksGroup.innerHTML = rects.join('');
    }

    if (this.readoutEl) {
      const rounded = Math.round(val);
      const disp = rounded < 0 ? `−${Math.abs(rounded)}` : String(rounded);
      const delta = rounded - this.start;
      const matched = this.target !== null && rounded === this.target && Math.abs(val - rounded) < 0.05;
      this.readoutEl.className = `math-num text-sm font-semibold px-3.5 py-2 rounded-lg border transition-colors ${matched
        ? 'border-[var(--color-success)]/40 bg-[var(--color-success-soft)] text-[var(--color-success)]'
        : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
        }`;
      this.readoutEl.innerHTML = `${matched ? '✓ ' : ''}Position: ${disp}${delta !== 0
        ? ` <span class="text-[var(--ink-muted)] font-normal">(${delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`})</span>`
        : ''
        }`;
    }
  }

  private glideToTick(nextTick: number): void {
    const clamped = Math.max(this.min, Math.min(this.max, Math.round(nextTick)));
    this.activeTl?.kill();
    if (this.hopsGroup) this.hopsGroup.innerHTML = '';
    this.currentPos = clamped;

    const proxy = { v: this.animPos };
    this.ctx?.add(() => {
      gsap.to(proxy, {
        v: clamped,
        duration: motionDuration(0.34),
        ease: 'back.out(1.45)',
        onUpdate: () => this.syncContinuousPosition(proxy.v, true),
        onComplete: () => {
          this.syncContinuousPosition(clamped, true);
          this.evaluateLanding(clamped);
        },
      });
    });
  }

  private evaluateLanding(pos: number): void {
    if (this.target !== null && pos === this.target) {
      this.onStatusChange?.(`Landed on ${pos}.`);
      this.resultCallback?.({ passed: true, userAnswer: String(pos) });
    } else if (this.mode === 'boss' && this.target !== null) {
      if ((this.target < this.start && pos > this.start) || (this.target > this.start && pos < this.start)) {
        this.resultCallback?.({ passed: false, errorSignature: 'sign_direction_confusion' });
      }
    }
  }

  private playChoreographedHops(pausedForScrubber = false): gsap.core.Timeline | null {
    if (!this.hopsGroup || this.hops.length === 0 || !this.ctx) return null;
    this.activeTl?.kill();
    if (this.liveArcPath) this.liveArcPath.setAttribute('opacity', '0');
    if (this.liveArcText) this.liveArcText.setAttribute('opacity', '0');

    let cursor = this.start;
    const segmentsHtml: string[] = [];
    const legTargets: { from: number; to: number; delta: number }[] = [];

    for (const h of this.hops) {
      const next = cursor + h;
      const { d, mx, yPeak } = this.arcPathD(cursor, next);
      const stroke = h >= 0 ? 'var(--color-accent)' : 'var(--ink-primary)';
      const lbl = h >= 0 ? `+${h}` : `−${Math.abs(h)}`;
      segmentsHtml.push(`
        <g>
          <path class="nl-choreo-arc" d="${d}" fill="none" stroke="${stroke}" stroke-width="2.75" stroke-linecap="round" />
          <text class="nl-choreo-lbl math-num" x="${mx}" y="${yPeak + 16}" text-anchor="middle" font-size="13" font-weight="700" fill="${stroke}" opacity="0">${lbl}</text>
        </g>
      `);
      legTargets.push({ from: cursor, to: next, delta: h });
      cursor = next;
    }

    this.hopsGroup.innerHTML = segmentsHtml.join('');
    this.syncContinuousPosition(this.start, false);

    let builtTl: gsap.core.Timeline | null = null;

    this.ctx.add(() => {
      const arcs = this.hopsGroup!.querySelectorAll('.nl-choreo-arc');
      const lbls = this.hopsGroup!.querySelectorAll('.nl-choreo-lbl');
      const proxy = { v: this.start };

      const tl = gsap.timeline({
        paused: pausedForScrubber,
        onComplete: () => {
          this.currentPos = cursor;
          if (!pausedForScrubber) this.evaluateLanding(cursor);
        },
      });

      legTargets.forEach((leg, i) => {
        const legDur = pausedForScrubber ? 0.5 : motionDuration(0.48);
        const startAt = i * (legDur + 0.08);
        tl.fromTo(
          arcs[i],
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: legDur, ease: 'power2.inOut' },
          startAt
        );
        tl.fromTo(
          proxy,
          { v: leg.from },
          {
            v: leg.to,
            duration: legDur,
            ease: 'power2.inOut',
            immediateRender: i === 0,
            onUpdate: () => this.syncContinuousPosition(proxy.v, false),
          },
          startAt
        );
        if (lbls[i]) {
          tl.fromTo(
            lbls[i],
            { opacity: 0, y: 5 },
            { opacity: 1, y: 0, duration: legDur * 0.45, ease: 'power2.out' },
            startAt + legDur * 0.35
          );
        }
      });

      builtTl = tl;
      this.activeTl = tl;
    });

    void DrawSVGPlugin;
    return builtTl;
  }

  private buildStage(): void {
    if (!this.container) return;
    this.cleanup();

    const svgH = this.unitFloor ? 190 : 165;
    const ticks: number[] = [];
    for (let t = this.min; t <= this.max; t++) ticks.push(t);

    const ticksHtml = ticks
      .map((t) => {
        const x = this.valToX(t);
        const isZero = t === 0;
        const isTarget = this.target !== null && t === this.target && this.mode === 'boss';
        return `
          <g data-tick="${t}" class="cursor-pointer">
            <rect x="${x - 14}" y="${this.axisY - 22}" width="28" height="44" fill="transparent" />
            ${isZero
            ? `<line class="nl-zero-line" x1="${x}" y1="${this.axisY - 40}" x2="${x}" y2="${this.axisY + 12}" stroke="var(--ink-primary)" stroke-width="2.2" stroke-dasharray="4 3" />`
            : `<line x1="${x}" y1="${this.axisY - 7}" x2="${x}" y2="${this.axisY + 7}" stroke="var(--border-strong)" stroke-width="1.5" />`
          }
            ${isTarget
            ? `<circle cx="${x}" cy="${this.axisY}" r="10" fill="none" stroke="var(--color-success)" stroke-width="2.2" stroke-dasharray="3 2" />`
            : ''
          }
            <text x="${x}" y="${this.axisY + 22}" text-anchor="middle" class="math-num pointer-events-none" font-size="${isZero ? '13' : '12'
          }" font-weight="${isZero ? '700' : '500'}" fill="${isZero ? 'var(--ink-primary)' : 'var(--ink-muted)'
          }">${t < 0 ? `−${Math.abs(t)}` : t}</text>
          </g>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            ${this.unitFloor ? 'Unit Block Track' : 'Signed Number Track'}
          </div>
          <div class="flex items-center gap-2">
            ${this.hops.length > 0 && this.mode !== 'derivation'
        ? `<button type="button" data-action="play-hops" class="hit-target inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)] cursor-pointer hover:bg-[var(--color-accent)] hover:text-white transition-colors" title="Play ${this.exprLabel.replace(/-/g, '−')}" aria-label="Play ${this.exprLabel.replace(/-/g, '−')}"><svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true" style="margin-left:2px"><path d="M2 1.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 2 1.5z"/></svg></button>`
        : ''
      }
            ${this.mode === 'bianshi'
        ? `<button type="button" data-action="next-bianshi" class="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-medium cursor-pointer hover:border-[var(--color-accent)]">Next Jump</button>`
        : ''
      }
            <button type="button" data-action="reset" class="hit-target px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer">Reset</button>
          </div>
        </div>

        <div class="relative rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 sm:p-5 overflow-x-auto">
          <svg viewBox="0 0 ${this.svgW} ${svgH}" class="nl-svg w-full h-auto min-w-[340px] block" role="img" aria-label="Interactive number line">
            <line x1="${this.padX - 16}" y1="${this.axisY}" x2="${this.svgW - this.padX + 16}" y2="${this.axisY}" stroke="var(--border-strong)" stroke-width="2.5" stroke-linecap="round" />
            <g class="nl-hops-group"></g>
            <path class="nl-live-arc" d="" fill="none" stroke="var(--color-accent)" stroke-width="2.75" stroke-linecap="round" opacity="0" />
            <text class="nl-live-lbl math-num" x="0" y="0" text-anchor="middle" font-size="13" font-weight="700" fill="var(--color-accent)" opacity="0"></text>
            ${ticksHtml}
            <g class="nl-unit-blocks"></g>
            <circle cx="${this.valToX(this.start)}" cy="${this.axisY}" r="4.5" fill="var(--ink-muted)" />
            <g class="nl-puck cursor-grab active:cursor-grabbing" transform="translate(${this.valToX(this.currentPos)}, ${this.axisY})" style="touch-action:none;">
              <circle r="22" fill="transparent" />
              <circle class="nl-puck-core" r="15" fill="var(--color-accent)" stroke="#FFFFFF" stroke-width="3" />
              <circle cx="-3" cy="0" r="1.3" fill="#FFFFFF" />
              <circle cx="3" cy="0" r="1.3" fill="#FFFFFF" />
            </g>
          </svg>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <button type="button" data-hop="-1" class="hit-target px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] math-num text-sm font-semibold hover:border-[var(--color-accent)] cursor-pointer">−1 Left</button>
            <button type="button" data-hop="1" class="hit-target px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] math-num text-sm font-semibold hover:border-[var(--color-accent)] cursor-pointer">+1 Right</button>
          </div>
          <div class="nl-readout"></div>
        </div>
      </div>
    `;

    this.puckG = this.container.querySelector('.nl-puck');
    this.liveArcPath = this.container.querySelector('.nl-live-arc');
    this.liveArcText = this.container.querySelector('.nl-live-lbl');
    this.hopsGroup = this.container.querySelector('.nl-hops-group');
    this.unitBlocksGroup = this.container.querySelector('.nl-unit-blocks');
    this.readoutEl = this.container.querySelector('.nl-readout');
    this.zeroLineEl = this.container.querySelector('.nl-zero-line');

    this.syncContinuousPosition(this.currentPos, false);

    this.ctx = gsap.context(() => {
      const svgEl = this.container?.querySelector('.nl-svg') as SVGSVGElement | null;
      if (svgEl && this.puckG && this.mode !== 'derivation') {
        const self = this;
        const proxyEl = document.createElement('div');
        let dragStartPos = this.currentPos;

        const d = Draggable.create(proxyEl, {
          trigger: this.puckG,
          type: 'x',
          onPress() {
            self.activeTl?.kill();
            if (self.hopsGroup) self.hopsGroup.innerHTML = '';
            dragStartPos = self.animPos;
            gsap.set(proxyEl, { x: 0 });
          },
          onDrag() {
            const rect = svgEl.getBoundingClientRect();
            const svgDeltaX = this.x * (self.svgW / Math.max(1, rect.width));
            const nextX = self.valToX(dragStartPos) + svgDeltaX;
            const rawVal = Math.max(self.min, Math.min(self.max, self.xToVal(nextX)));
            self.syncContinuousPosition(rawVal, true);
          },
          onRelease() {
            self.glideToTick(Math.round(self.animPos));
          },
        });
        this.draggables.push(...d);
      }

      if (this.mode === 'derivation' && this.onTimelineReady) {
        const tl = this.playChoreographedHops(true);
        if (tl) {
          this.onTimelineReady({
            setProgress: (p: number) => {
              tl.progress(Math.max(0, Math.min(1, p)));
            },
            getProgress: () => tl.progress(),
            getDuration: () => Math.max(0.5, tl.duration()),
          });
        }
      }
    }, this.container);

    // Click any tick directly to glide smoothly there
    this.container.querySelectorAll('[data-tick]').forEach((tickEl) => {
      tickEl.addEventListener('click', () => {
        if (this.mode === 'derivation') return;
        this.glideToTick(Number(tickEl.getAttribute('data-tick')));
      });
    });

    this.container.querySelectorAll('[data-hop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.glideToTick(this.currentPos + Number(btn.getAttribute('data-hop')));
      });
    });

    this.container.querySelector('[data-action="play-hops"]')?.addEventListener('click', () => {
      this.playChoreographedHops(false);
    });

    this.container.querySelector('[data-action="next-bianshi"]')?.addEventListener('click', () => {
      this.setVariant('bianshi');
    });

    this.container.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
      this.glideToTick(this.start);
    });
  }
}

export function createNumberLineWidget(): MathWidgetPlugin {
  return new NumberLineWidget();
}
