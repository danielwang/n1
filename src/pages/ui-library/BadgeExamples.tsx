import { Badge, type BadgeTone } from '../../components/ui/badge';
import mailIcon from '../../assets/ui-library/badge/mail.svg';

const tones = ['default', 'primary', 'secondary', 'info', 'success', 'warning', 'error'] as const satisfies readonly BadgeTone[];
const counts = [{ count: 1, max: 99 }, { count: 100, max: 99 }, { count: 1000, max: 999 }];

export function BadgeExamples() {
  const icon = <img src={mailIcon} alt="" width={24} height={24} />;

  return <div className="ul-subsection"><h3>Badges</h3><div className="ul-subsection-content ul-indicator-examples">
    <div className="ul-indicator-group" role="group" aria-labelledby="ul-badge-number">
      <h4 id="ul-badge-number">Number</h4>
      <div className="ul-badge-row">
        {tones.map(tone => <Badge key={tone} count={1} tone={tone} role="img" aria-label={`1 unread message, ${tone} badge`}>{icon}</Badge>)}
      </div>
      <div className="ul-badge-row">
        {counts.map(({ count, max }) => <Badge key={count} count={count} max={max} tone="error" role="img"
          aria-label={`${count} unread ${count === 1 ? 'message' : 'messages'}`}>{icon}</Badge>)}
      </div>
    </div>
    <div className="ul-indicator-group" role="group" aria-labelledby="ul-badge-dot">
      <h4 id="ul-badge-dot">Dot</h4>
      <div className="ul-badge-row">
        {tones.map(tone => <Badge key={tone} variant="dot" tone={tone} role="img" aria-label={`Unread messages, ${tone} badge`}>{icon}</Badge>)}
      </div>
    </div>
  </div></div>;
}
