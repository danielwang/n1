import { Button } from '../../components/ui/button';
import { assets } from './assets';
import { campusAgent, type ChatAgent } from './agent-data';
import { AgentAvatar } from './AgentAvatar';
import { useAgentNavigation } from './AgentNavigationState';
import './agent-navigation.css';

export function AgentNavigation({ onSelect }: { onSelect: (agent: ChatAgent) => void }) {
  const { agent, collection, setCollection, pinned, agents } = useAgentNavigation();
  const available = pinned.includes(campusAgent.id) ? [...agents, campusAgent] : agents;
  const visible = available.filter(item => collection === 'recent' ? item.id !== campusAgent.id : pinned.includes(item.id));

  return <div className="ac-agent-directory">
    <div className="ac-agent-list" role="group" aria-label={`${collection === 'recent' ? 'Recent' : 'Pinned'} agents`}>
      {visible.map(item => <Button key={item.id} className="ac-agent-row" aria-label={item.name}
        aria-description={item.official ? 'Official university agent' : undefined}
        title={item.name} aria-current={item.id === agent.id ? 'true' : undefined} onClick={() => onSelect(item)}>
        <AgentAvatar {...item} /><span>{item.name}</span>
      </Button>)}
      {!visible.length && <p className="oc-empty">No pinned agents. Open an agent’s options to pin it here.</p>}
    </div>
    <div className="oc-history-tabs ac-collection-tabs" role="group" aria-label="Agent collection">
      {(['recent', 'pinned'] as const).map(value => <Button key={value} aria-pressed={collection === value} onClick={() => setCollection(value)}>
        {collection === value && <img className="oc-asset" src={assets.historyTab} alt="" />}
        <span>{value === 'recent' ? 'Recent' : 'Pinned'}</span>
      </Button>)}
    </div>
  </div>;
}
