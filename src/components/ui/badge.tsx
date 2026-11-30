import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/utils';
import './badge.css';

export type BadgeTone = 'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';

type BadgeProps = ComponentPropsWithoutRef<'span'> & { tone?: BadgeTone } & (
  | { variant?: 'number'; count: number; max?: number; showZero?: boolean }
  | { variant: 'dot'; visible?: boolean }
);

export function Badge(props: BadgeProps) {
  if (props.variant === 'dot') {
    const { children, className, tone = 'default', variant, visible = true, ...attributes } = props;
    return <span {...attributes} data-slot="badge" className={cn('ui-badge', className)}>
      {children}
      {visible && <span className="ui-badge-indicator" data-variant={variant} data-tone={tone} aria-hidden="true" />}
    </span>;
  }

  const { children, className, tone = 'default', variant = 'number', count, max = 99, showZero = false, ...attributes } = props;
  const capped = count > max;
  return <span {...attributes} data-slot="badge" className={cn('ui-badge', className)}>
    {children}
    {(count > 0 || (count === 0 && showZero)) && <span className="ui-badge-indicator" data-variant={variant} data-tone={tone}
      data-capped={capped || undefined} aria-hidden="true">{capped ? `${max}+` : count}</span>}
  </span>;
}
