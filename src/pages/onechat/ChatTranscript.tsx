import assistant from '../../assets/onechat/thread/assistant.svg';
import bing from '../../assets/onechat/thread/bing.svg';
import claude from '../../assets/onechat/thread/claude.svg';
import referenceIcon from '../../assets/onechat/thread/skill-reference.svg';
import openingAvatar from '../../assets/onechat/artifact-open/agent-avatar.svg';
import { UserAvatar } from '../../components/ui/user-avatar';
import { Button } from '../../components/ui/button';
import { ResponseActions } from '../../components/ui/response-actions';
import { AgentAvatar } from './AgentAvatar';
import { Asset, type Info } from './ChatShell';
import { sampleSkills, sampleSources, type ChatTurn } from './thread-data';

type TranscriptProps = {
  turn: ChatTurn;
  version: number;
  onVersionChange: (version: number) => void;
  onBackToTop: () => void;
  onInfo: (info: Info) => void;
};

export function ChatTranscript({ turn, version, onVersionChange, onBackToTop, onInfo }: TranscriptProps) {
  const responses = turn.responses;
  const response = responses?.[version] ?? '';
  const canRespond = Boolean(response);
  const opening = turn.presentation === 'onechat';
  const isAgentTurn = turn.presentation === 'agent';
  const references = { 'course materials': '#/onechat/courses', project: '#/onechat/projects', 'artifacts library': '#/onechat/artifacts' };

  return <article className={`oc-turn${isAgentTurn ? ' oc-turn--agent' : ''}`} aria-label="Conversation turn">
    {turn.precedingReply && <div className="oc-response oc-preceding-reply" role="group" aria-label="Earlier ONEchat reply">
      {turn.precedingReply.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </div>}
    <div className="oc-user-message">
      <div className="oc-user-bubble"><span className="oc-sr-only">You</span>{turn.prompt}
        {turn.attachment && <small>Attachment: {turn.attachment}</small>}
        {turn.attachments?.map((file, index) => <small key={index}>Attachment: {file}</small>)}
      </div>
    </div>
    {turn.collaboratorMessages?.map((message, index) => <div className="oc-collaborator-message" key={`${message.name}-${index}`}>
      <UserAvatar name={message.name} />
      <div><span className="oc-sr-only">{message.name}</span>
        <div className="oc-response">{message.text.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      </div>
    </div>)}
    {responses && <div className="oc-assistant-message">
      <AgentAvatar variant="assistant" icon={opening ? openingAvatar : assistant} />
      <h2>{opening ? <>ONEchat <span className="oc-response-model">(GPT 5.2 auto)</span></> : isAgentTurn ? 'Research Assistant' : turn.agents?.join(', ') || 'AI Assistant'}</h2>
      <div className="oc-assistant-body">
        <div className="oc-response" aria-live="polite">
          {canRespond ? response.split('\n\n').map(paragraph => <p key={paragraph}>{opening
            ? paragraph.split(/(course materials|project|artifacts library)/).map((part, index) => {
              const href = references[part as keyof typeof references];
              return href ? <a key={index} href={href}>{part}</a> : part;
            })
            : paragraph}</p>) :
            <p className="oc-response-pending">Preparing a response…</p>}
        </div>
        {canRespond && !opening && <>
          {turn.sample && <div className="oc-thread-references" aria-label="Sample references">
            <ol>{sampleSources.map((source, index) => <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer">[{index + 1}] {source.name}</a>
            </li>)}</ol>
            <p className="oc-search-credit"><span className="oc-bing-logo"><Asset src={bing} /></span>Sample Bing search results</p>
            <div className="oc-skill-references">{sampleSkills.map(skill => <Button key={skill} className="oc-skill-reference" onClick={() => onInfo({ title: skill, message: 'This skill is shown as a reference in the sample conversation.' })}>
              <Asset src={referenceIcon} /><span>{skill}</span>
            </Button>)}</div>
          </div>}
          <ResponseActions response={response} version={version} versionCount={responses.length} onVersionChange={onVersionChange}
            onBackToTop={onBackToTop} onInfo={onInfo} timestamp={turn.timestamp}
            skills={turn.skills ?? (turn.sample ? sampleSkills : undefined)}
            model={turn.sample || isAgentTurn ? { name: 'Claude', icon: <Asset src={claude} /> } : undefined} />
        </>}
      </div>
    </div>}
  </article>;
}
