import incognitoIcon from '../../assets/ui-library/avatar/incognito.svg';
import userIcon from '../../assets/projects/share/user.svg';
import type { CSSProperties } from 'react';
import { cn } from '../../lib/utils';
import './user-avatar.css';

type UserAvatarProps = {
  className?: string;
  label?: string;
  title?: string;
  style?: CSSProperties;
} & (
  | ({ variant?: 'initials'; size?: 'default' | 'small' } & (
    | { initials: string; name?: never }
    | { name: string; initials?: never }
  ))
  | { variant: 'you' | 'incognito'; initials?: never; name?: never; size?: never }
);

function twoLetters(initials?: string, name?: string) {
  const value = initials ?? name?.split('@', 1)[0] ?? '';
  const words = value.normalize('NFC').toUpperCase().split(/\s+/)
    .flatMap(word => {
      const letters = word.match(/\p{L}\p{M}*/gu);
      return letters ? [letters] : [];
    });
  const letters = initials === undefined && words.length > 1
    ? [words[0][0], words[1][0]]
    : words.flat().slice(0, 2);
  const [first, second = first] = letters;
  return first ? first + second : 'NA';
}

export function UserAvatar({ variant = 'initials', size = 'default', initials, name, label, title, className, style }: UserAvatarProps) {
  return <span className={cn('ui-user-avatar', className)} data-slot="user-avatar" data-variant={variant} data-size={size}
    role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} title={title} style={style}>
    {variant === 'initials' && twoLetters(initials, name)}
    {variant === 'you' && <img src={userIcon} width={24} height={24} alt="" />}
    {variant === 'incognito' && <img src={incognitoIcon} width={36} height={36} alt="" />}
  </span>;
}
