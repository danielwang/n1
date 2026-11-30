import type { ComponentPropsWithoutRef, MouseEventHandler, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { X } from './solar-icons';
import './chip.css';

export type ChipTone = 'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';

type ChipProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  label: string;
  tone?: ChipTone;
  size?: 'medium' | 'small';
  disabled?: boolean;
  onRemove?: MouseEventHandler<HTMLButtonElement>;
} & ({ icon?: ReactNode; avatar?: never } | { avatar: ReactNode; icon?: never });

export function Chip({
  label, tone = 'default', size = 'medium', disabled = false, icon, avatar, onRemove, className, ...attributes
}: ChipProps) {
  return <span {...attributes} className={cn('ui-chip', className)} data-slot="chip" data-tone={tone}
    data-size={size} data-disabled={disabled || undefined}>
    {(avatar || icon) && <span className="ui-chip-leading" data-avatar={Boolean(avatar) || undefined} aria-hidden="true">{avatar ?? icon}</span>}
    <span className="ui-chip-label">{label}</span>
    {onRemove && <button className="ui-chip-remove" type="button" aria-label={`Remove ${label}`} disabled={disabled} onClick={onRemove}>
      <X size={16} aria-hidden="true" />
    </button>}
  </span>;
}
