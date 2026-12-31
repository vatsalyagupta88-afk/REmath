import { gsap, motionDuration } from '../lib/gsapSetup';
import type { WidgetMode } from '../types/curriculum';
import type { MathWidgetPlugin, WidgetMountConfig, WidgetResult } from './types';

interface AnglePayload {
  mode?: 'transversal' | 'trig';
  sceneMode?: 'full' | 'label-sides' | 'scale-ratio' | 'ratio-highlight' | 'wall-45' | 'ladder-30';
  angle?: number;
  distance?: number;
  ladderLen?: number;
  targetAngle?: number;
}

type TrigRatio = 'sin' | 'cos' | 'tan' | null;

/**
 * 60fps Persistent-SVG Angle & Trigonometry Widget.
 * - 'transversal' mode: Parallel lines + rotatable transversal.
 * - 'trig' mode: Real-world animated Person-looking-at-a-Wall / Leaning-Ladder scene
 *   with interactive hover/tap symbol-to-side highlighting for sin θ, cos θ, and tan θ.
 */
export class AngleTransversalWidget implements MathWidgetPlugin {
  id = 'angle-transversal';

  private container: HTMLElement | null = null;
  private ctx: gsap.Context | null = null;
  private resultCallback: ((result: WidgetResult) => void) | null = null;
  private onTimelineReady?: WidgetMountConfig['onTimelineReady'];

  private mode: WidgetMode = 'sandbox';
  private submode: 'transversal' | 'trig' = 'transversal';
  private sceneMode: NonNullable<AnglePayload['sceneMode']> = 'full';
  private angle = 45;
  private distance = 40;
  private ladderLen = 20;
  private targetAngle: number | null = null;
  private activeRatio: TrigRatio = null;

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
      const el = this.container!.querySelector('.at-focus');
      if (el) gsap.fromTo(el, { opacity: 0.4 }, { opacity: 1, duration: motionDuration(0.24), yoyo: true, repeat: 3 });
    });
  }

  private applyPayload(payload?: unknown): void {
    const p = (payload ?? {}) as AnglePayload;
    this.submode = p.mode ?? 'transversal';
    this.sceneMode = p.sceneMode ?? 'full';
    this.angle = p.angle ?? (this.submode === 'trig' ? 45 : 60);
    this.distance = p.distance ?? 40;
    this.ladderLen = p.ladderLen ?? 20;
    this.targetAngle = typeof p.targetAngle === 'number' ? p.targetAngle : null;
    this.activeRatio = null;
  }

  private buildStage(): void {
    if (!this.container) return;
    this.ctx?.revert();
    this.ctx = null;
    if (this.submode === 'trig') this.buildTrigStage();
    else this.buildTransversalStage();
  }

  private buildTransversalStage(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span class="font-medium uppercase tracking-wider">Parallel Lines & Transversal</span>
          <span class="at-summary math-num font-semibold text-[var(--ink-primary)]"></span>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <svg viewBox="0 0 560 190" class="w-full h-auto block">
            <line x1="40" y1="62" x2="520" y2="62" stroke="var(--ink-primary)" stroke-width="2.4" />
            <line x1="40" y1="138" x2="520" y2="138" stroke="var(--ink-primary)" stroke-width="2.4" />
            <line class="at-focus at-trans" x1="280" y1="10" x2="280" y2="180" stroke="var(--color-accent)" stroke-width="2.6" />
            <text class="at-a1 math-num" x="308" y="54" font-size="13" font-weight="700" fill="var(--color-accent)"></text>
            <text class="at-b1 math-num" x="234" y="54" font-size="13" font-weight="700" fill="var(--ink-secondary)"></text>
            <text class="at-a2 math-num" x="308" y="130" font-size="13" font-weight="700" fill="var(--color-accent)"></text>
            <text class="at-b2 math-num" x="234" y="130" font-size="13" font-weight="700" fill="var(--ink-secondary)"></text>
          </svg>
        </div>

        <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1.5">
          <div class="flex justify-between text-xs font-medium text-[var(--ink-secondary)]">
            <span>Rotate Transversal Angle (θ)</span>
            <span class="at-val math-num font-bold text-[var(--color-accent)]"></span>
          </div>
          <input type="range" class="at-slider timeline-scrubber" min="25" max="155" step="5" value="${this.angle}" />
        </div>
      </div>
    `;

    const trans = this.container.querySelector('.at-trans') as SVGLineElement;
    const a1 = this.container.querySelector('.at-a1')!;
    const b1 = this.container.querySelector('.at-b1')!;
    const a2 = this.container.querySelector('.at-a2')!;
    const b2 = this.container.querySelector('.at-b2')!;
    const valEl = this.container.querySelector('.at-val')!;
    const sumEl = this.container.querySelector('.at-summary')!;

    const sync = () => {
      const rad = (this.angle * Math.PI) / 180;
      const cx = 280;
      const cy = 100;
      const len = 115;
      const dx = Math.cos(rad) * len;
      const dy = Math.sin(rad) * len;
      gsap.to(trans, {
        attr: { x1: cx - dx, y1: cy + dy, x2: cx + dx, y2: cy - dy },
        duration: motionDuration(0.22),
        ease: 'power2.out',
        overwrite: 'auto',
      });
      const supp = 180 - this.angle;
      a1.textContent = `${this.angle}°`;
      a2.textContent = `${this.angle}°`;
      b1.textContent = `${supp}°`;
      b2.textContent = `${supp}°`;
      valEl.textContent = `θ = ${this.angle}° · supplement = ${supp}°`;
      sumEl.textContent = `${this.angle}° + ${supp}° = 180°`;

      if (this.mode === 'boss' && this.targetAngle !== null && this.angle === this.targetAngle) {
        this.resultCallback?.({ passed: true, userAnswer: String(this.angle) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.angle = Math.round(30 + 110 * p);
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    this.container.querySelector('.at-slider')?.addEventListener('input', (e) => {
      this.angle = Number((e.target as HTMLInputElement).value);
      sync();
    });
  }

  private buildTrigStage(): void {
    if (!this.container) return;

    const isLabelMode = this.sceneMode === 'label-sides';
    const isScaleMode = this.sceneMode === 'scale-ratio';
    const isRatioIntro = this.sceneMode === 'ratio-highlight';
    const isWall45 = this.sceneMode === 'wall-45';
    const isLadder30 = this.sceneMode === 'ladder-30';

    const showRatios = !isLabelMode && !isScaleMode;
    const showAngleSlider = !isLabelMode && !isScaleMode;
    const showDistanceSlider = isScaleMode || isWall45 || this.sceneMode === 'full';

    this.container.innerHTML = `
      <div class="flex flex-col gap-4 select-none">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span class="font-medium uppercase tracking-wider">
            ${
              isLabelMode
                ? 'Tap to Name the 3 Sides From Your Eyes'
                : isScaleMode
                ? 'Walk Closer or Farther From the Wall'
                : isLadder30
                ? 'Ladder Against a Wall (Half an Equilateral Triangle)'
                : 'You Looking Up at a Wall'
            }
          </span>
          <span class="tr-badge math-num font-semibold text-[var(--color-accent)]"></span>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 overflow-hidden">
          <svg viewBox="0 0 560 250" class="w-full h-auto block" role="img" aria-label="Person standing on ground looking up at a vertical wall">
            <!-- Ground surface -->
            <line x1="20" y1="208" x2="540" y2="208" stroke="var(--border-strong)" stroke-width="2" />

            <!-- Optional ghost square for 45° proof -->
            <rect class="tr-ghost-sq" x="0" y="0" width="0" height="0" fill="rgba(5, 150, 105, 0.05)" stroke="var(--color-success)" stroke-width="1.5" stroke-dasharray="5 4" opacity="0" />

            <!-- Wall building body -->
            <rect class="tr-wall-body" x="340" y="70" width="54" height="138" rx="3" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1.5" />
            <g class="tr-wall-windows"></g>

            <!-- Filled sightline triangle -->
            <polygon class="tr-poly" points="100,208 340,208 340,80" fill="rgba(37, 99, 235, 0.07)" stroke="none" />

            <!-- 90-degree square corner at wall base -->
            <path class="tr-right-angle" d="" fill="none" stroke="var(--ink-muted)" stroke-width="1.6" />

            <!-- Angle arc at observer -->
            <path class="tr-angle-arc" d="" fill="rgba(37, 99, 235, 0.14)" stroke="var(--color-accent)" stroke-width="2" />
            <text class="tr-angle-lbl math-num" x="148" y="198" font-size="13" font-weight="700" fill="var(--color-accent)"></text>

            <!-- Three highlightable sides -->
            <line class="tr-side-adj" x1="100" y1="208" x2="340" y2="208" stroke="var(--ink-primary)" stroke-width="3.5" stroke-linecap="round" />
            <line class="tr-side-opp" x1="340" y1="208" x2="340" y2="80" stroke="var(--color-accent)" stroke-width="3.5" stroke-linecap="round" />
            <line class="at-focus tr-side-hyp" x1="100" y1="208" x2="340" y2="80" stroke="var(--ink-primary)" stroke-width="2.8" stroke-dasharray="${isLadder30 ? 'none' : '7 4'}" stroke-linecap="round" />

            <!-- Observer stick figure at vertex -->
            <g class="tr-person" transform="translate(88, 208)">
              <circle cx="0" cy="-26" r="5" fill="var(--ink-primary)" />
              <line x1="0" y1="-21" x2="0" y2="-9" stroke="var(--ink-primary)" stroke-width="2.2" stroke-linecap="round" />
              <line x1="0" y1="-9" x2="-5" y2="0" stroke="var(--ink-primary)" stroke-width="2" stroke-linecap="round" />
              <line x1="0" y1="-9" x2="5" y2="0" stroke="var(--ink-primary)" stroke-width="2" stroke-linecap="round" />
              <line x1="0" y1="-17" x2="8" y2="-21" stroke="var(--ink-primary)" stroke-width="2" stroke-linecap="round" />
            </g>

            <!-- Side measurement labels -->
            <text class="tr-lbl-adj math-num" x="220" y="232" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink-primary)"></text>
            <text class="tr-lbl-opp math-num" x="352" y="144" text-anchor="start" font-size="12" font-weight="700" fill="var(--color-accent)"></text>
            <text class="tr-lbl-hyp math-num" x="200" y="130" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink-secondary)"></text>
          </svg>
        </div>

        ${
          isLabelMode
            ? `
          <div class="tr-label-quiz rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col gap-3">
            <div class="tr-quiz-q text-sm font-semibold text-[var(--ink-primary)]"></div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button type="button" data-pick-side="opp" class="hit-target rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-semibold text-left hover:border-[var(--color-accent)] cursor-pointer">
                <div>Opposite</div>
                <div class="font-normal text-[var(--ink-muted)]">Across from your eyes</div>
              </button>
              <button type="button" data-pick-side="adj" class="hit-target rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-semibold text-left hover:border-[var(--color-accent)] cursor-pointer">
                <div>Adjacent</div>
                <div class="font-normal text-[var(--ink-muted)]">Floor next to your feet</div>
              </button>
              <button type="button" data-pick-side="hyp" class="hit-target rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] px-3 py-2 text-xs font-semibold text-left hover:border-[var(--color-accent)] cursor-pointer">
                <div>Hypotenuse</div>
                <div class="font-normal text-[var(--ink-muted)]">Longest slanted line</div>
              </button>
            </div>
            <div class="tr-quiz-fb text-xs font-medium text-[var(--ink-secondary)]"></div>
          </div>
        `
            : ''
        }

        ${
          isScaleMode
            ? `
          <div class="rounded-lg border border-[var(--color-success)]/35 bg-[var(--color-success-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 math-num text-sm">
            <span class="text-[var(--ink-primary)] font-medium">Wall ÷ Floor (frozen at ${this.angle}°):</span>
            <strong class="tr-frozen-ratio text-[var(--color-success)] text-base"></strong>
          </div>
        `
            : ''
        }

        ${
          showRatios
            ? `
          <div class="flex flex-col gap-2">
            <div class="text-xs text-[var(--ink-muted)]">
              ${isRatioIntro ? 'Tap each button to glow its exact two sides on the wall picture (blue ÷ amber):' : 'Hover or tap any ratio to glow its exact two sides (blue ÷ amber):'}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button type="button" data-ratio="sin" class="tr-btn-sin hit-target rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 text-left cursor-pointer transition-all flex flex-col gap-1">
                <div class="flex items-center justify-between">
                  <span class="math-num text-sm font-bold text-[var(--ink-primary)]">sin θ</span>
                  <span class="tr-val-sin math-num text-xs font-bold text-[var(--color-accent)]"></span>
                </div>
                <div class="text-[11px] text-[var(--ink-secondary)]">Wall (Opp) ÷ Sightline (Hyp)</div>
              </button>

              <button type="button" data-ratio="cos" class="tr-btn-cos hit-target rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 text-left cursor-pointer transition-all flex flex-col gap-1">
                <div class="flex items-center justify-between">
                  <span class="math-num text-sm font-bold text-[var(--ink-primary)]">cos θ</span>
                  <span class="tr-val-cos math-num text-xs font-bold text-[var(--color-accent)]"></span>
                </div>
                <div class="text-[11px] text-[var(--ink-secondary)]">Floor (Adj) ÷ Sightline (Hyp)</div>
              </button>

              <button type="button" data-ratio="tan" class="tr-btn-tan hit-target rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 text-left cursor-pointer transition-all flex flex-col gap-1">
                <div class="flex items-center justify-between">
                  <span class="math-num text-sm font-bold text-[var(--ink-primary)]">tan θ</span>
                  <span class="tr-val-tan math-num text-xs font-bold text-[var(--color-accent)]"></span>
                </div>
                <div class="text-[11px] text-[var(--ink-secondary)]">Wall (Opp) ÷ Floor (Adj)</div>
              </button>
            </div>
          </div>
        `
            : ''
        }

        ${
          showAngleSlider || showDistanceSlider
            ? `
          <div class="grid grid-cols-1 ${showAngleSlider && showDistanceSlider ? 'sm:grid-cols-2' : ''} gap-3 text-xs">
            ${
              showAngleSlider
                ? `
              <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1.5">
                <div class="flex justify-between font-medium text-[var(--ink-secondary)]">
                  <span>Look-Up Angle (θ)</span>
                  <span class="tr-ang-val math-num font-bold text-[var(--color-accent)]"></span>
                </div>
                <input type="range" class="tr-ang-slider timeline-scrubber" min="15" max="65" step="5" value="${Math.min(65, Math.max(15, this.angle))}" />
              </label>
            `
                : ''
            }
            ${
              showDistanceSlider
                ? `
              <label class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-3 flex flex-col gap-1.5">
                <div class="flex justify-between font-medium text-[var(--ink-secondary)]">
                  <span>Distance From Wall</span>
                  <span class="tr-dist-val math-num font-bold text-[var(--ink-primary)]"></span>
                </div>
                <input type="range" class="tr-dist-slider timeline-scrubber" min="10" max="60" step="5" value="${this.distance}" />
              </label>
            `
                : ''
            }
          </div>
        `
            : ''
        }
      </div>
    `;

    const poly = this.container.querySelector('.tr-poly') as SVGPolygonElement;
    const wallBody = this.container.querySelector('.tr-wall-body') as SVGRectElement;
    const wallWins = this.container.querySelector('.tr-wall-windows') as SVGGElement;
    const ghostSq = this.container.querySelector('.tr-ghost-sq') as SVGRectElement;
    const rightAng = this.container.querySelector('.tr-right-angle') as SVGPathElement;
    const arcPath = this.container.querySelector('.tr-angle-arc') as SVGPathElement;
    const arcLbl = this.container.querySelector('.tr-angle-lbl') as SVGTextElement;
    const sideAdj = this.container.querySelector('.tr-side-adj') as SVGLineElement;
    const sideOpp = this.container.querySelector('.tr-side-opp') as SVGLineElement;
    const sideHyp = this.container.querySelector('.tr-side-hyp') as SVGLineElement;
    const lblAdj = this.container.querySelector('.tr-lbl-adj') as SVGTextElement;
    const lblOpp = this.container.querySelector('.tr-lbl-opp') as SVGTextElement;
    const lblHyp = this.container.querySelector('.tr-lbl-hyp') as SVGTextElement;
    const badgeEl = this.container.querySelector('.tr-badge')!;

    const valSin = this.container.querySelector('.tr-val-sin');
    const valCos = this.container.querySelector('.tr-val-cos');
    const valTan = this.container.querySelector('.tr-val-tan');
    const angValEl = this.container.querySelector('.tr-ang-val');
    const distValEl = this.container.querySelector('.tr-dist-val');
    const frozenEl = this.container.querySelector('.tr-frozen-ratio');

    // Interactive Beat 1 side-labeling state
    const quizSteps: { key: 'opp' | 'adj' | 'hyp'; prompt: string }[] = [
      { key: 'opp', prompt: '1/3 · The glowing vertical WALL across from your eyes is called:' },
      { key: 'adj', prompt: '2/3 · The glowing flat FLOOR touching your feet is called:' },
      { key: 'hyp', prompt: '3/3 · The glowing slanted SIGHTLINE (longest side) is called:' },
    ];
    let quizStepIdx = 0;
    const inspectedRatios = new Set<string>();
    let scaleDragged = false;

    const applyHighlightStyles = (focusSide?: 'opp' | 'adj' | 'hyp') => {
      const styleSide = (el: SVGLineElement, stroke: string, width: number, opacity: number) => {
        gsap.to(el, {
          attr: { stroke, 'stroke-width': width },
          opacity,
          duration: motionDuration(0.22),
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      if (focusSide) {
        styleSide(sideOpp, focusSide === 'opp' ? 'var(--color-accent)' : 'var(--border-strong)', focusSide === 'opp' ? 6 : 2.5, focusSide === 'opp' ? 1 : 0.35);
        styleSide(sideAdj, focusSide === 'adj' ? 'var(--color-accent)' : 'var(--border-strong)', focusSide === 'adj' ? 6 : 2.5, focusSide === 'adj' ? 1 : 0.35);
        styleSide(sideHyp, focusSide === 'hyp' ? 'var(--color-accent)' : 'var(--border-strong)', focusSide === 'hyp' ? 6 : 2.5, focusSide === 'hyp' ? 1 : 0.35);
        return;
      }

      if (this.activeRatio === 'sin') {
        styleSide(sideOpp, 'var(--color-accent)', 5.5, 1);
        styleSide(sideHyp, 'var(--color-warning)', 5.5, 1);
        styleSide(sideAdj, 'var(--border-strong)', 2.5, 0.25);
      } else if (this.activeRatio === 'cos') {
        styleSide(sideAdj, 'var(--color-accent)', 5.5, 1);
        styleSide(sideHyp, 'var(--color-warning)', 5.5, 1);
        styleSide(sideOpp, 'var(--border-strong)', 2.5, 0.25);
      } else if (this.activeRatio === 'tan') {
        styleSide(sideOpp, 'var(--color-accent)', 5.5, 1);
        styleSide(sideAdj, 'var(--color-warning)', 5.5, 1);
        styleSide(sideHyp, 'var(--border-strong)', 2.2, 0.25);
      } else {
        styleSide(sideOpp, 'var(--color-accent)', 3.5, 1);
        styleSide(sideAdj, 'var(--ink-primary)', 3.5, 1);
        styleSide(sideHyp, 'var(--ink-secondary)', 2.8, 1);
      }

      // Update active card border
      (['sin', 'cos', 'tan'] as const).forEach((r) => {
        const btn = this.container?.querySelector(`.tr-btn-${r}`);
        if (!btn) return;
        const active = this.activeRatio === r;
        btn.classList.toggle('border-2', active);
        btn.classList.toggle('border-[var(--color-accent)]', active);
        btn.classList.toggle('bg-[var(--color-accent-soft)]', active);
      });
    };

    const sync = () => {
      const rad = (this.angle * Math.PI) / 180;
      const ox = 104;
      const oy = 208;

      // Compute real-world dimensions
      let floorM: number;
      let wallM: number;
      let hypM: number;

      if (isLadder30) {
        hypM = this.ladderLen;
        wallM = Math.round(hypM * Math.sin(rad) * 10) / 10;
        floorM = Math.round(hypM * Math.cos(rad) * 10) / 10;
      } else {
        floorM = this.distance;
        wallM = Math.round(floorM * Math.tan(rad) * 10) / 10;
        hypM = Math.round((floorM / Math.cos(rad)) * 10) / 10;
      }

      // Map nicely into SVG coordinates (keeping height bounded cleanly inside 250px canvas)
      const scalePx = isScaleMode ? 4.4 : 4.2;
      let basePx = isScaleMode ? floorM * scalePx : Math.min(250, Math.max(130, floorM * scalePx));
      let heightPx = basePx * Math.tan(rad);
      if (heightPx > 168) {
        const shrink = 168 / heightPx;
        heightPx = 168;
        basePx = basePx * shrink;
      }

      const wx = ox + basePx;
      const ty = oy - heightPx;

      poly.setAttribute('points', `${ox},${oy} ${wx},${oy} ${wx},${ty}`);
      wallBody.setAttribute('x', String(wx));
      wallBody.setAttribute('y', String(ty));
      wallBody.setAttribute('height', String(Math.max(14, heightPx)));

      // Draw crisp architectural window bars on the wall
      const rows = Math.max(1, Math.min(5, Math.floor(heightPx / 28)));
      const winHtml: string[] = [];
      for (let r = 0; r < rows; r++) {
        const wy = ty + 10 + r * 26;
        if (wy + 12 < oy - 4) {
          winHtml.push(`<rect x="${wx + 10}" y="${wy}" width="12" height="14" rx="2" fill="var(--surface-card)" stroke="var(--border-hairline)" />`);
          winHtml.push(`<rect x="${wx + 30}" y="${wy}" width="12" height="14" rx="2" fill="var(--surface-card)" stroke="var(--border-hairline)" />`);
        }
      }
      wallWins.innerHTML = winHtml.join('');

      // 45° ghost square proof!
      if (this.angle === 45 && !isLabelMode) {
        ghostSq.setAttribute('x', String(ox));
        ghostSq.setAttribute('y', String(ty));
        ghostSq.setAttribute('width', String(basePx));
        ghostSq.setAttribute('height', String(heightPx));
        gsap.to(ghostSq, { opacity: 1, duration: motionDuration(0.25), overwrite: 'auto' });
      } else {
        gsap.to(ghostSq, { opacity: 0, duration: motionDuration(0.18), overwrite: 'auto' });
      }

      // Right angle corner box
      rightAng.setAttribute('d', `M ${wx - 12} ${oy} L ${wx - 12} ${oy - 12} L ${wx} ${oy - 12}`);

      // Angle arc
      const arcR = 34;
      const ax = ox + Math.cos(rad) * arcR;
      const ay = oy - Math.sin(rad) * arcR;
      arcPath.setAttribute('d', `M ${ox} ${oy} L ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)} Z`);
      arcLbl.setAttribute('x', String(ox + arcR + 8));
      arcLbl.setAttribute('y', String(oy - 8));
      arcLbl.textContent = `${this.angle}°`;

      // Update the 3 side lines
      sideAdj.setAttribute('x1', String(ox));
      sideAdj.setAttribute('y1', String(oy));
      sideAdj.setAttribute('x2', String(wx));
      sideAdj.setAttribute('y2', String(oy));

      sideOpp.setAttribute('x1', String(wx));
      sideOpp.setAttribute('y1', String(oy));
      sideOpp.setAttribute('x2', String(wx));
      sideOpp.setAttribute('y2', String(ty));

      sideHyp.setAttribute('x1', String(ox));
      sideHyp.setAttribute('y1', String(oy));
      sideHyp.setAttribute('x2', String(wx));
      sideHyp.setAttribute('y2', String(ty));

      // Labels
      lblAdj.setAttribute('x', String((ox + wx) / 2));
      lblAdj.setAttribute('y', String(oy + 22));
      lblAdj.textContent = isLabelMode ? 'Floor' : `Floor (Adj): ${floorM} m`;

      lblOpp.setAttribute('x', String(wx + 62));
      lblOpp.setAttribute('y', String((oy + ty) / 2 + 4));
      lblOpp.textContent = isLabelMode ? 'Wall' : `Wall (Opp): ${wallM} m`;

      const hypMidX = (ox + wx) / 2 - 14;
      const hypMidY = (oy + ty) / 2 - 12;
      lblHyp.setAttribute('x', String(hypMidX));
      lblHyp.setAttribute('y', String(hypMidY));
      lblHyp.textContent = isLabelMode
        ? 'Sightline'
        : isLadder30
        ? `Ladder (Hyp): ${hypM} m`
        : `Sightline (Hyp): ${hypM} m`;

      const s = Math.sin(rad);
      const c = Math.cos(rad);
      const t = Math.tan(rad);

      if (valSin) valSin.textContent = this.angle === 30 ? '1/2 (0.50)' : this.angle === 45 ? '1/√2 (0.71)' : this.angle === 60 ? '√3/2 (0.87)' : s.toFixed(2);
      if (valCos) valCos.textContent = this.angle === 30 ? '√3/2 (0.87)' : this.angle === 45 ? '1/√2 (0.71)' : this.angle === 60 ? '1/2 (0.50)' : c.toFixed(2);
      if (valTan) valTan.textContent = this.angle === 30 ? '1/√3 (0.58)' : this.angle === 45 ? '1.00 (Square!)' : this.angle === 60 ? '√3 (1.73)' : t.toFixed(2);

      if (angValEl) angValEl.textContent = `${this.angle}°`;
      if (distValEl) distValEl.textContent = `${floorM} m`;
      if (frozenEl) frozenEl.textContent = `${wallM} ÷ ${floorM} = ${t.toFixed(2)}`;

      badgeEl.textContent =
        this.angle === 45 && !isLabelMode
          ? `45° Square: Wall (${wallM} m) = Floor (${floorM} m)`
          : this.angle === 30 && isLadder30
          ? `30° Ladder: Wall (${wallM} m) = Half of ${hypM} m`
          : `θ = ${this.angle}°`;

      if (this.targetAngle !== null && this.angle === this.targetAngle) {
        this.resultCallback?.({ passed: true, userAnswer: String(this.angle) });
      }
    };

    this.ctx = gsap.context(() => {
      sync();
      if (isLabelMode) {
        const qEl = this.container!.querySelector('.tr-quiz-q')!;
        const fbEl = this.container!.querySelector('.tr-quiz-fb')!;
        const showQuizStep = () => {
          const cur = quizSteps[quizStepIdx];
          qEl.textContent = cur.prompt;
          applyHighlightStyles(cur.key);
        };
        showQuizStep();

        this.container!.querySelectorAll('[data-pick-side]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const picked = btn.getAttribute('data-pick-side');
            const cur = quizSteps[quizStepIdx];
            if (picked === cur.key) {
              quizStepIdx += 1;
              if (quizStepIdx >= quizSteps.length) {
                qEl.textContent = '✓ You labeled all 3 sides from your eye’s point of view!';
                fbEl.textContent = 'Wall = Opposite, Floor = Adjacent, Sightline = Hypotenuse.';
                fbEl.className = 'tr-quiz-fb text-xs font-semibold text-[var(--color-success)]';
                applyHighlightStyles();
                this.resultCallback?.({ passed: true, userAnswer: 'labeled' });
              } else {
                fbEl.textContent = '✓ Spot on! Next side:';
                fbEl.className = 'tr-quiz-fb text-xs font-semibold text-[var(--color-success)]';
                showQuizStep();
              }
            } else {
              fbEl.textContent = '⚠ Look at which line is glowing blue on the picture and try again.';
              fbEl.className = 'tr-quiz-fb text-xs font-medium text-[var(--color-warning)]';
            }
          });
        });
      } else {
        applyHighlightStyles();
      }

      if (this.mode === 'derivation' && this.onTimelineReady) {
        this.onTimelineReady({
          setProgress: (p: number) => {
            this.angle = Math.round(15 + 50 * p);
            sync();
          },
          getProgress: () => 1,
          getDuration: () => 1,
        });
      }
    }, this.container);

    // Interactive symbol-to-side hover & click wiring
    this.container.querySelectorAll('[data-ratio]').forEach((btn) => {
      const r = btn.getAttribute('data-ratio') as TrigRatio;
      btn.addEventListener('mouseenter', () => {
        this.activeRatio = r;
        applyHighlightStyles();
      });
      btn.addEventListener('click', () => {
        this.activeRatio = this.activeRatio === r ? null : r;
        applyHighlightStyles();
        if (r) inspectedRatios.add(r);
        if (isRatioIntro && inspectedRatios.size >= 3) {
          this.resultCallback?.({ passed: true, userAnswer: 'all-3-inspected' });
        }
      });
    });

    this.container.querySelector('.tr-ang-slider')?.addEventListener('input', (e) => {
      this.angle = Number((e.target as HTMLInputElement).value);
      sync();
    });

    this.container.querySelector('.tr-dist-slider')?.addEventListener('input', (e) => {
      this.distance = Number((e.target as HTMLInputElement).value);
      sync();
      if (isScaleMode && !scaleDragged) {
        scaleDragged = true;
        this.resultCallback?.({ passed: true, userAnswer: String(this.distance) });
      }
    });
  }
}

export function createAngleTransversalWidget(): MathWidgetPlugin {
  return new AngleTransversalWidget();
}
