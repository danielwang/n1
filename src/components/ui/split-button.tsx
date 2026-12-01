import type { Ref } from 'react';
import { Button } from './button';
import { ButtonGroup } from './button-group';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './popover';
import { ChevronDown } from './solar-icons';
import './split-button.css';

type SplitButtonAction = {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
};

interface SplitButtonProps {
  label: string;
  onClick: () => void;
  menuLabel: string;
  triggerLabel: string;
  triggerRef?: Ref<HTMLButtonElement>;
  actions: SplitButtonAction[];
}

export function SplitButton({ label, onClick, menuLabel, triggerLabel, triggerRef, actions }: SplitButtonProps) {
  return <ButtonGroup className="ui-split-button" aria-label={menuLabel}>
    <Button variant="outline" size="small" onClick={onClick}>{label}</Button>
    <Popover>
      <PopoverTrigger asChild>
        <Button ref={triggerRef} variant="outline" size="small" aria-label={triggerLabel}>
          <ChevronDown size={16} aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" showArrow={false} className="ui-split-button-menu" aria-label={menuLabel}>
        {actions.map(action => <PopoverClose asChild key={action.label}>
          <Button disabled={action.disabled} onClick={action.onSelect}>
            <span data-destructive={action.destructive || undefined}>{action.label}</span>
          </Button>
        </PopoverClose>)}
      </PopoverContent>
    </Popover>
  </ButtonGroup>;
}
