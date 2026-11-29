import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Preserve legacy field styling while migrating existing screens. */
  unstyled?: boolean;
  controlSize?: 'medium' | 'small';
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, id, label, type, unstyled = false, controlSize = 'medium', ...props }, ref) => {
    const generatedId = useId();
    const outlinedLabel = !unstyled && label;
    const inputId = id ?? (outlinedLabel ? generatedId : undefined);
    const input = <input
      ref={ref}
      id={inputId}
      type={type}
      data-slot="input"
      data-control-size={unstyled ? undefined : controlSize}
      className={unstyled ? className : cn('ui-field-control', className)}
      {...props}
    />;

    if (!outlinedLabel) return input;
    return <span className="ui-outlined-field">
      <label className="ui-outlined-field-label" htmlFor={inputId}>{label}</label>
      {input}
    </span>;
  },
);
Input.displayName = 'Input';
