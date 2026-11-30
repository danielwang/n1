import { Tooltip as TooltipPrimitive } from 'radix-ui';
import { forwardRef, useSyncExternalStore, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/utils';
import './tooltip.css';

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

type TooltipContentProps = Omit<ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>, 'asChild'> & {
  showArrow?: boolean;
};

const narrowViewport = '(max-width: 480px)';
const isNarrow = () => window.matchMedia(narrowViewport).matches;

function subscribeToViewport(onChange: () => void) {
  const viewport = window.matchMedia(narrowViewport);
  viewport.addEventListener('change', onChange);
  return () => viewport.removeEventListener('change', onChange);
}

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(({
  children, className, showArrow = true, side = 'top', sideOffset = 4, collisionPadding = 12, ...props
}, ref) => {
  const narrow = useSyncExternalStore(subscribeToViewport, isNarrow);
  const resolvedSide = narrow && (side === 'left' || side === 'right') ? 'top' : side;

  return <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content {...props} ref={ref} side={resolvedSide} sideOffset={sideOffset} collisionPadding={collisionPadding}
      data-slot="tooltip-content" className={cn('ui-tooltip', className)}>
      {children}
      {showArrow && <TooltipPrimitive.Arrow width={8} height={4} aria-hidden="true" className="ui-tooltip-arrow" />}
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>;
});
TooltipContent.displayName = 'TooltipContent';
