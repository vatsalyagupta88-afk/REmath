import React from 'react';
import { LayoutGrid, Layers, Stethoscope, History, RotateCcw, Type, Bell } from 'lucide-react';
import type { AppView } from '../types/curriculum';

interface HeaderProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  dueReviewCount: number;
  onOpenReview: () => void;
  fontMode: 'default' | 'atkinson';
  onToggleFontMode: () => void;
  onResetProgress: () => void;
  masteredCount: number;
  totalPlayable: number;
  attemptCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  view,
  onNavigate,
  dueReviewCount,
  onOpenReview,
  fontMode,
  onToggleFontMode,
  onResetProgress,
  masteredCount,
  totalPlayable,
  attemptCount,
}) => {
  const navBtn = (
    target: AppView,
    label: string,
    Icon: React.FC<{ className?: string }>,
    badge?: number
  ) => {
    const active = view === target;
    return (
      <button
        type="button"
        onClick={() => onNavigate(target)}
        className={`hit-target inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
          active
            ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)] border border-[var(--border-strong)]'
            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent hover:bg-[var(--surface-subtle)]/60'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">{label}</span>
        {badge !== undefined && badge > 0 && (
          <span className="math-num rounded-full bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
            {badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-card)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('tree')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] math-num text-xs font-bold text-[var(--ink-primary)]">
            1+1
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--ink-primary)]">REmath</span>
          {masteredCount > 0 && (
            <span className="math-num text-xs text-[var(--color-success)] font-semibold">
              {masteredCount}/{totalPlayable} ✓
            </span>
          )}
        </button>

        <nav className="flex items-center gap-1" aria-label="Primary">
          {navBtn('tree', 'Topics', LayoutGrid)}
          {navBtn('topic', 'Workspace', Layers)}
          {navBtn('diagnostic', 'Diagnose', Stethoscope)}
          {navBtn('attempts', 'Attempts', History, attemptCount)}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenReview}
            className={`hit-target inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              dueReviewCount > 0
                ? 'border-[var(--color-warning)]/45 bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
            title="Spaced review"
          >
            <Bell className="h-3.5 w-3.5 shrink-0" />
            {dueReviewCount > 0 && <span className="math-num font-bold">{dueReviewCount}</span>}
          </button>

          <button
            type="button"
            onClick={onToggleFontMode}
            className="hit-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            title="Toggle global Atkinson Hyperlegible font"
            aria-label="Toggle global Atkinson Hyperlegible font"
          >
            <Type className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden lg:inline">{fontMode === 'atkinson' ? 'Atkinson' : 'Inter'}</span>
          </button>

          <button
            type="button"
            onClick={onResetProgress}
            className="hit-target inline-flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--color-error)] cursor-pointer"
            title="Reset progress"
            aria-label="Reset progress"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
