import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Preserve legacy field styling while migrating existing screens. */
  unstyled?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, unstyled = false, ...props }, ref) => (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={unstyled ? className : cn('ui-field-control', className)}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';
