import { useState, type MouseEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Chip, type ChipTone } from '../../components/ui/chip';
import avatarImage from '../../assets/ui-library/chip/avatar.jpg';
import chipIcon from '../../assets/ui-library/chip/icon.svg';
import secondaryChipIcon from '../../assets/ui-library/chip/icon-secondary.svg';

type ChipExample = {
  label: string;
  tone: ChipTone;
  size?: 'small';
  disabled?: boolean;
  removable?: boolean;
};

const tones = [
  { label: 'Default', tone: 'default' },
  { label: 'Primary', tone: 'primary' },
  { label: 'Secondary', tone: 'secondary' },
  { label: 'Info', tone: 'info' },
  { label: 'Success', tone: 'success' },
  { label: 'Warning', tone: 'warning' },
  { label: 'Error', tone: 'error' },
] as const satisfies readonly ChipExample[];

const groups: ReadonlyArray<{ label: string; items: readonly ChipExample[] }> = [
  { label: 'Text', items: tones.map(item => ({ ...item, removable: item.tone !== 'secondary' })) },
  { label: 'On delete', items: tones },
  { label: 'Icon', items: tones },
  { label: 'Avatar', items: tones },
  { label: 'Size', items: [{ label: 'Medium', tone: 'default' }, { label: 'Small', tone: 'default', size: 'small' }] },
  { label: 'State', items: [{ label: 'Enabled', tone: 'primary' }, { label: 'Disabled', tone: 'default', disabled: true }] },
];

export function ChipExamples() {
  const [removed, setRemoved] = useState<string[]>([]);

  function removeChip(key: string, event: MouseEvent<HTMLButtonElement>) {
    const group = event.currentTarget.closest('.ul-indicator-group');
    const actions = Array.from(group?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    const index = actions.indexOf(event.currentTarget);
    const nextTarget = actions[index + 1] ?? actions[index - 1] ?? group?.querySelector('h4');
    nextTarget?.focus();
    setRemoved(current => [...current, key]);
  }

  return <div className="ul-subsection"><h3>Chips</h3><div className="ul-subsection-content ul-indicator-examples">
    {groups.map(({ label, items }, index) => <div key={label} className="ul-indicator-group" role="group" aria-labelledby={`ul-chip-group-${index}`}>
      <h4 id={`ul-chip-group-${index}`} tabIndex={-1}>{label}</h4>
      <div className="ul-chip-row">
        {items.map(item => {
          const key = `${label}-${item.label}`;
          if (removed.includes(key)) return null;
          const secondary = item.tone === 'secondary';
          const iconSize = secondary ? 24 : 18;
          const leading = label === 'Avatar'
            ? { avatar: <img src={avatarImage} alt="" width={24} height={24} /> }
            : { icon: label === 'Icon' && <img src={secondary ? secondaryChipIcon : chipIcon} alt="" width={iconSize} height={iconSize} /> };

          return <Chip key={key} label={item.label} tone={item.tone} size={item.size} disabled={item.disabled}
            {...leading} onRemove={item.removable === false ? undefined : event => removeChip(key, event)} />;
        })}
      </div>
    </div>)}
    <Button variant="outline" onClick={() => setRemoved([])}>Restore chips</Button>
  </div></div>;
}
