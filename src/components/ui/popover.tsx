import { Popover as PopoverPrimitive } from 'radix-ui';
import { forwardRef, useSyncExternalStore, type ComponentProps, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/utils';
import './popover.css';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;

type PopoverContentProps = Omit<ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>, 'asChild'>
  & Pick<ComponentProps<typeof PopoverPrimitive.Portal>, 'container'> & { showArrow?: boolean };

const narrowPopoverQuery = '(max-width: 480px)';
const narrowPopoverViewport = () => window.matchMedia(narrowPopoverQuery).matches;
function subscribeToPopoverViewport(onChange: () => void) {
  const viewport = window.matchMedia(narrowPopoverQuery);
  viewport.addEventListener('change', onChange);
  return () => viewport.removeEventListener('change', onChange);
}

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(({
  className, container, showArrow = true, side = 'bottom', sideOffset = showArrow ? 6 : 4, collisionPadding = 12, children, ...props
}, ref) => {
  const narrow = useSyncExternalStore(subscribeToPopoverViewport, narrowPopoverViewport);
  const resolvedSide = narrow && (side === 'left' || side === 'right') ? 'bottom' : side;
  return <PopoverPrimitive.Portal container={container}>
    <PopoverPrimitive.Content {...props} ref={ref} side={resolvedSide} sideOffset={sideOffset} collisionPadding={collisionPadding}
      data-slot="popover-content" data-arrow={showArrow || undefined} className={cn('ui-popover', className)}>
      <div className="ui-popover-surface">{children}</div>
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>;
});
PopoverContent.displayName = 'PopoverContent';
