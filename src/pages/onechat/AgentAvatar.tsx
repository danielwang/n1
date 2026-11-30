import { cn } from '../../lib/utils';
import directoryBadge from '../../assets/onechat/directory/official.svg';
import featuredBadge from '../../assets/onechat/featured/official.svg';
import { agentAssets } from './agent-data';
import './agent-avatar.css';

const appearances = {
  navigation: { frame: 'ac-avatar', iconFrame: 'ac-avatar-icon', badge: agentAssets.officialSmall, badgeClass: 'ac-official', badgeLabel: 'Verified agent' },
  profile: { frame: 'ac-avatar ac-avatar-large', iconFrame: 'ac-avatar-icon', badge: agentAssets.officialLarge, badgeClass: 'ac-official', badgeLabel: 'Verified agent' },
  directory: { frame: 'ep-avatar', iconFrame: 'ep-avatar-icon', badge: directoryBadge, badgeClass: 'ep-official-badge', badgeLabel: '' },
  featured: { frame: 'oc-agent-avatar', iconFrame: 'oc-agent-icon', badge: featuredBadge, badgeClass: 'oc-agent-official', badgeLabel: '' },
  assistant: { frame: 'oc-assistant-avatar' },
  artifact: { frame: 'ao-agent-avatar' },
};

type AgentAvatarProps = {
  icon: string;
  variant?: keyof typeof appearances | 'mention';
  official?: boolean;
  iconSize?: 36;
  art?: string;
};

export function AgentAvatar({ icon, variant = 'navigation', official, iconSize, art }: AgentAvatarProps) {
  if (variant === 'mention') return <img data-slot="agent-avatar" src={icon} alt="" draggable={false} />;

  const appearance = appearances[variant];
  const navigation = variant === 'navigation' || variant === 'profile';
  const artClass = art && (navigation ? `ac-art-${art}` : variant === 'directory' ? `ep-avatar--${art}` : undefined);
  const description = official && 'badgeLabel' in appearance ? appearance.badgeLabel : '';
  const image = <img className={'iconFrame' in appearance ? undefined : 'oc-asset'} src={icon} alt="" draggable={false} />;

  return <span className={cn(appearance.frame, artClass, navigation && iconSize === 36 && 'ac-avatar--directory')}
    data-slot="agent-avatar" data-variant={variant} aria-hidden={description ? undefined : true}>
    {'iconFrame' in appearance ? <span className={appearance.iconFrame}>{image}</span> : image}
    {official && 'badge' in appearance && <img className={appearance.badgeClass} src={appearance.badge} alt={description} draggable={false} />}
  </span>;
}
