import React from 'react';
import { Check, AlertTriangle, X, Lock, Circle } from 'lucide-react';

export type BadgeStatus = 'mastered' | 'warning' | 'error' | 'locked' | 'ready' | 'review';

interface StatusBadgeProps {
  status: BadgeStatus;
  label?: string;
  compact?: boolean;
  className?: string;
}

const CONFIG: Record<
  BadgeStatus,
  {
    bg: string;
    border: string;
    text: string;
    defaultLabel: string;
    Icon: React.FC<{ className?: string; strokeWidth?: number }>;
  }
> = {
  mastered: {
    bg: 'bg-[var(--color-success-soft)]',
    border: 'border-[var(--color-success)]/30',
    text: 'text-[var(--color-success)]',
    defaultLabel: 'Mastered',
    Icon: Check,
  },
  warning: {
    bg: 'bg-[var(--color-warning-soft)]',
    border: 'border-[var(--color-warning)]/35',
    text: 'text-[var(--color-warning)]',
    defaultLabel: 'Watch out',
    Icon: AlertTriangle,
  },
  review: {
    bg: 'bg-[var(--color-warning-soft)]',
    border: 'border-[var(--color-warning)]/35',
    text: 'text-[var(--color-warning)]',
    defaultLabel: 'Review due',
    Icon: AlertTriangle,
  },
  error: {
    bg: 'bg-[var(--color-error-soft)]',
    border: 'border-[var(--color-error)]/30',
    text: 'text-[var(--color-error)]',
    defaultLabel: 'Root gap',
    Icon: X,
  },
  locked: {
    bg: 'bg-[var(--surface-subtle)]',
    border: 'border-[var(--border-hairline)]',
    text: 'text-[var(--ink-muted)]',
    defaultLabel: 'Locked',
    Icon: Lock,
  },
  ready: {
    bg: 'bg-[var(--surface-subtle)]',
    border: 'border-[var(--border-strong)]',
    text: 'text-[var(--ink-secondary)]',
    defaultLabel: 'Ready',
    Icon: Circle,
  },
};

/**
 * Always pairs semantic color with a distinct icon/shape so meaning is never encoded by color alone.
 * Deliberately never uses Cobalt Blue for completed/passive badges.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  compact = false,
  className = '',
}) => {
  const { bg, border, text, defaultLabel, Icon } = CONFIG[status];
  const displayLabel = label ?? defaultLabel;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      } ${bg} ${border} ${text} ${className}`}
    >
      <Icon className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} strokeWidth={2.25} />
      <span>{displayLabel}</span>
    </span>
  );
};
