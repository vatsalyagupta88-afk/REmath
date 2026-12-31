import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { Flip } from 'gsap/Flip';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

gsap.registerPlugin(
  Draggable,
  Flip,
  MorphSVGPlugin,
  DrawSVGPlugin,
  InertiaPlugin
);

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function motionDuration(seconds: number): number {
  return prefersReducedMotion() ? 0.01 : seconds;
}

export { gsap, Draggable, Flip, MorphSVGPlugin, DrawSVGPlugin, InertiaPlugin };
