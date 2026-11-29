import type { ComponentProps } from 'react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { cn } from '../../lib/utils';

export function RadioGroup({ className, onKeyDownCapture, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid', className)}
    onKeyDownCapture={event => {
      onKeyDownCapture?.(event);
      if (event.defaultPrevented || !['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) return;
      const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-slot="radio-group-item"]:not([data-disabled])'));
      const current = items.indexOf(event.target as HTMLButtonElement);
      if (current < 0 || items.length < 2) return;
      // Keep the checked value with roving focus when a controlled group uses arrow keys.
      event.preventDefault();
      event.stopPropagation();
      const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
      const next = items[(current + direction + items.length) % items.length];
      next.click();
      next.focus();
    }} {...props} />;
}

export function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return <RadioGroupPrimitive.Item data-slot="radio-group-item"
    className={cn('ui-choice-control', className)}
    {...props}>
    <span aria-hidden="true" className="ui-radio-icon" />
  </RadioGroupPrimitive.Item>;
}
