import React, { useEffect, useImperativeHandle, useRef } from 'react';
import type { WidgetMode } from '../types/curriculum';
import { createWidgetPlugin } from '../widgets/registry';
import type { MathWidgetPlugin, WidgetResult, WidgetTimelineAPI } from '../widgets/types';

export interface WidgetHostHandle {
  playNudge: (level: 1 | 2) => void;
  setVariant: (mode: WidgetMode, payload?: unknown) => void;
}

interface WidgetHostProps {
  widgetId: string;
  mode: WidgetMode;
  payload?: unknown;
  onResult?: (result: WidgetResult) => void;
  onTimelineReady?: (api: WidgetTimelineAPI) => void;
  onStatusChange?: (message: string) => void;
  className?: string;
}

export const WidgetHost = React.forwardRef<WidgetHostHandle, WidgetHostProps>(
  ({ widgetId, mode, payload, onResult, onTimelineReady, onStatusChange, className = '' }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const pluginRef = useRef<MathWidgetPlugin | null>(null);
    const onResultRef = useRef(onResult);
    const onTimelineRef = useRef(onTimelineReady);
    const onStatusRef = useRef(onStatusChange);

    onResultRef.current = onResult;
    onTimelineRef.current = onTimelineReady;
    onStatusRef.current = onStatusChange;

    useImperativeHandle(ref, () => ({
      playNudge: (level: 1 | 2) => {
        pluginRef.current?.playNudge(level);
      },
      setVariant: (nextMode: WidgetMode, nextPayload?: unknown) => {
        pluginRef.current?.setVariant(nextMode, nextPayload);
      },
    }));

    const payloadKey = JSON.stringify(payload ?? null);

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const plugin = createWidgetPlugin(widgetId);
      pluginRef.current = plugin;
      plugin.onResult((res) => onResultRef.current?.(res));
      const cleanup = plugin.mount(el, {
        mode,
        payload,
        onTimelineReady: (api) => onTimelineRef.current?.(api),
        onStatusChange: (msg) => onStatusRef.current?.(msg),
      });

      return () => {
        cleanup();
        pluginRef.current = null;
      };
      // Re-mount cleanly whenever widgetId, mode, or payload identity changes
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [widgetId, mode, payloadKey]);

    return <div ref={containerRef} className={className} />;
  }
);

WidgetHost.displayName = 'WidgetHost';
