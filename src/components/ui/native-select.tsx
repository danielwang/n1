import { forwardRef, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import { ChevronDown } from './solar-icons';

export interface NativeSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Keep existing select geometry and surrounding icons on migrated screens. */
  unstyled?: boolean;
  controlSize?: 'medium' | 'small';
  chevron?: ReactNode;
}

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ className, children, unstyled = false, controlSize = 'medium', chevron, ...props }, ref) => {
    const select = <select
      ref={ref}
      data-slot="native-select"
      data-control-size={unstyled ? undefined : controlSize}
      className={unstyled ? className : cn('ui-field-control', className)}
      {...props}
    >{children}</select>;

    if (unstyled) return select;
    return <span data-slot="native-select-wrapper" className="relative inline-flex w-full">
      {select}
      {chevron ?? <ChevronDown size={20} className="pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 text-muted-foreground" />}
    </span>;
  },
);
NativeSelect.displayName = 'NativeSelect';
