import React from 'react';

export type HighlightVariant = 'button' | 'ring' | 'handle' | 'badge' | 'frame' | 'inline';

interface HighlightProps extends React.HTMLAttributes<HTMLElement> {
  variant?: HighlightVariant;
  as?: 'button' | 'div' | 'span';
  active?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  children: React.ReactNode;
}

/**
 * Single semantic primitive exposing the interactive Cobalt Blue accent (--color-accent).
 * Keeps all topic configs and widgets disciplined to one interactive accent token.
 */
export const Highlight: React.FC<HighlightProps> = ({
  variant = 'button',
  as = variant === 'button' ? 'button' : 'span',
  active = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) => {
  const variantClasses: Record<HighlightVariant, string> = {
    button:
      'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium hit-target border transition-colors interactive-highlight-solid cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed',
    ring:
      'inline-flex items-center justify-center rounded-lg border-2 interactive-highlight bg-[var(--color-accent-soft)] transition-all',
    handle:
      'inline-flex items-center justify-center rounded-lg hit-target border interactive-highlight-solid cursor-grab active:cursor-grabbing select-none shadow-sm',
    badge:
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border border-[var(--color-accent)]/25 bg-[var(--color-accent-soft)] text-[var(--color-accent)]',
    frame:
      'rounded-xl interactive-highlight-frame bg-[var(--surface-card)]',
    inline:
      'font-medium text-[var(--color-accent)]',
  };

  const activeRing = active ? 'ring-2 ring-[var(--color-accent)]/35 ring-offset-1' : '';
  const combined = `${variantClasses[variant]} ${activeRing} ${className}`.trim();

  if (as === 'button') {
    return (
      <button
        type={type}
        disabled={disabled}
        className={combined}
        {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {children}
      </button>
    );
  }

  if (as === 'div') {
    return (
      <div className={combined} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <span className={combined} {...(rest as React.HTMLAttributes<HTMLSpanElement>)}>
      {children}
    </span>
  );
};
