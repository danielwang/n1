import type { ComponentProps } from 'react';
import { Switch as SwitchPrimitive } from 'radix-ui';
import { cn } from '../../lib/utils';
import switchThumb from '../../assets/forms/switch-thumb.svg';
import switchTick from '../../assets/forms/switch-tick.svg';
import switchTickSmall from '../../assets/forms/switch-tick-small.svg';

type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root> & {
  tone?: 'neutral' | 'dark' | 'success' | 'error';
  size?: 'medium' | 'small';
};

export function Switch({ className, tone = 'neutral', size = 'medium', ...props }: SwitchProps) {
  return <SwitchPrimitive.Root data-slot="switch" data-tone={tone} data-control-size={size}
    className={cn('ui-choice-control ui-switch', className)}
    {...props}>
    <SwitchPrimitive.Thumb data-slot="switch-thumb" className="ui-switch-track" aria-hidden="true">
      {size === 'medium' && <img className="ui-switch-knob" src={switchThumb} alt="" width="14" height="14" />}
      <img className="ui-switch-tick" src={size === 'small' ? switchTickSmall : switchTick} alt="" width={size === 'small' ? 10 : 12} height={size === 'small' ? 10 : 12} />
    </SwitchPrimitive.Thumb>
  </SwitchPrimitive.Root>;
}
