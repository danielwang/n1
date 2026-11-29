import type { ComponentProps } from 'react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import { cn } from '../../lib/utils';
import checkboxOff from '../../assets/forms/checkbox-off.svg';
import checkboxOn from '../../assets/forms/checkbox-on.svg';
import checkboxMixed from '../../assets/forms/checkbox-mixed.svg';
import checkboxOffDisabled from '../../assets/forms/checkbox-off-disabled.svg';
import checkboxOnDisabled from '../../assets/forms/checkbox-on-disabled.svg';
import checkboxMixedDisabled from '../../assets/forms/checkbox-mixed-disabled.svg';

export function Checkbox({ className, checkedIcon, disabled, ...props }: ComponentProps<typeof CheckboxPrimitive.Root> & { checkedIcon?: string }) {
  return <CheckboxPrimitive.Root data-slot="checkbox"
    className={cn('ui-choice-control group', className)} disabled={disabled}
    {...props}>
    <img src={disabled ? checkboxOffDisabled : checkboxOff} alt="" width="24" height="24" className="group-data-[state=checked]:hidden group-data-[state=indeterminate]:hidden" />
    <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-items-center">
      <img src={disabled ? checkboxOnDisabled : checkedIcon ?? checkboxOn} alt="" width="24" height="24" className="group-data-[state=indeterminate]:hidden" />
      <img src={disabled ? checkboxMixedDisabled : checkboxMixed} alt="" width="24" height="24" className="hidden group-data-[state=indeterminate]:block" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>;
}
