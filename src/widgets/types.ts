import type { WidgetMode } from '../types/curriculum';

export interface WidgetResult {
  passed: boolean;
  userAnswer?: string;
  errorSignature?: string;
}

export interface WidgetMountConfig {
  mode: WidgetMode;
  payload?: unknown;
  onTimelineReady?: (api: WidgetTimelineAPI) => void;
  onStatusChange?: (message: string) => void;
}

export interface WidgetTimelineAPI {
  setProgress: (progress: number) => void; // 0..1 scrubbable gsap.timeline()
  getProgress: () => number;
  getDuration: () => number;
}

/**
 * Modular Plugin Contract decoupling the core Universal Shell from every visual widget.
 * Future Tier 1-4 widgets implement this exact interface and register in src/widgets/registry.ts.
 */
export interface MathWidgetPlugin {
  id: string;
  mount(container: HTMLElement, config: WidgetMountConfig): () => void;
  setVariant(mode: WidgetMode, payload?: unknown): void;
  playNudge(level: 1 | 2): void;
  onResult(callback: (result: WidgetResult) => void): void;
}

export interface WidgetRegistryEntry {
  id: string;
  title: string;
  tier: 0 | 1 | 2 | 3 | 4;
  implemented: boolean;
  factory: () => MathWidgetPlugin;
}
