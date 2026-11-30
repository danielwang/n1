import { useEffect, useState } from 'react';
import assistant from '../../assets/onechat/thread/assistant.svg';
import bing from '../../assets/onechat/thread/bing.svg';
import claude from '../../assets/onechat/thread/claude.svg';
import referenceIcon from '../../assets/onechat/thread/skill-reference.svg';
import openingAvatar from '../../assets/onechat/artifact-open/agent-avatar.svg';
import nextIcon from '../../assets/onechat/collaboration/next.svg';
import previousIcon from '../../assets/onechat/collaboration/previous.svg';
import exportIcon from '../../assets/onechat/collaboration/export.svg';
import regenerateIcon from '../../assets/onechat/collaboration/regenerate.svg';
import volumeIcon from '../../assets/onechat/collaboration/volume.svg';
import terminalIcon from '../../assets/onechat/collaboration/terminal.svg';
import likeIcon from '../../assets/onechat/collaboration/like.svg';
import dislikeIcon from '../../assets/onechat/collaboration/dislike.svg';
import copyIcon from '../../assets/onechat/artifact-share/copy.svg';
import { Button } from '../../components/ui/button';
import { ChevronLeft, ChevronRight, CodeSquare, Copy, Dislike, Like, Refresh, SquareArrowUp, VolumeLoud } from '../../components/ui/solar-icons';
import { Asset, type Info } from './ChatShell';
import { sampleSkills, sampleSources, type ChatTurn } from './thread-data';
import { participantInitials } from './collaboration-data';

export function downloadChatText(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type TranscriptProps = {
  turn: ChatTurn;
  version: number;
  onVersionChange: (version: number) => void;
  onInfo: (info: Info) => void;
};

export function ChatTranscript({ turn, version, onVersionChange, onInfo }: TranscriptProps) {
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState('');
  const responses = turn.responses;
  const response = responses?.[version] ?? '';
  const canRespond = Boolean(response);
  const opening = turn.presentation === 'onechat';
  const designedToolbar = turn.presentation === 'agent';
  const references = { 'course materials': '#/onechat/courses', project: '#/onechat/projects', 'artifacts library': '#/onechat/artifacts' };
  useEffect(() => {
    if (!speaking) return;
    return () => window.speechSynthesis?.cancel();
  }, [speaking]);

  const selectVersion = (next: number) => {
    setVote(null);
    setSpeaking(false);
    setStatus('');
    onVersionChange(next);
  };

  const readResponse = () => {
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const speech = window.speechSynthesis;
    const voice = speech?.getVoices().find(item => item.localService && item.lang.startsWith('en'));
    if (!voice) {
      setStatus('Read aloud needs an English voice installed on this device.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(response);
    utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    speech.speak(utterance);
  };

  const copyResponse = async () => {
    try {
      await navigator.clipboard.writeText(response);
      setStatus('Response copied.');
    } catch {
      setStatus('Clipboard unavailable. Select the response text to copy it.');
    }
  };

  return <article className={`oc-turn${designedToolbar ? ' oc-turn--agent' : ''}`} aria-label="Conversation turn">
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
      <span className="oc-avatar" aria-hidden="true">{participantInitials(message.name)}</span>
      <div><span className="oc-sr-only">{message.name}</span>
        <div className="oc-response">{message.text.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      </div>
    </div>)}
    {responses && <div className="oc-assistant-message">
      <span className="oc-assistant-avatar"><Asset src={opening ? openingAvatar : assistant} /></span>
      <h2>{opening ? <>ONEchat <span className="oc-response-model">(GPT 5.2 auto)</span></> : designedToolbar ? 'Research Assistant' : turn.agents?.join(', ') || 'AI Assistant'}</h2>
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
          <div className="oc-response-footer">
            <div className="oc-response-actions" role="group" aria-label="Response actions">
              {(turn.sample || designedToolbar) && <Button size="icon" aria-label="Response model" title="Response model" onClick={() => onInfo({ title: 'Response model', message: 'Claude' })}><Asset src={claude} /></Button>}
              <div className="oc-response-versions" role="group" aria-label="Response versions">
                <Button size="icon" aria-label="Previous response" disabled={version === 0} onClick={() => selectVersion(version - 1)}>{designedToolbar ? <Asset src={previousIcon} /> : <ChevronLeft size={16} />}</Button>
                <span aria-live="polite">{version + 1}/{responses.length}</span>
                <Button size="icon" aria-label="Next response" disabled={version === responses.length - 1} onClick={() => selectVersion(version + 1)}>{designedToolbar ? <Asset src={nextIcon} /> : <ChevronRight size={16} />}</Button>
              </div>
              <Button size="icon" aria-label="Export response" title="Export response" onClick={() => downloadChatText(response, 'onechat-response.txt')}>{designedToolbar ? <Asset src={exportIcon} /> : <SquareArrowUp size={20} />}</Button>
              <Button size="icon" aria-label="Regenerate response" title="Regenerate response" onClick={() => selectVersion((version + 1) % responses.length)}>{designedToolbar ? <Asset src={regenerateIcon} /> : <Refresh size={20} />}</Button>
              <Button size="icon" aria-label={speaking ? 'Stop reading' : 'Read response aloud'} title={speaking ? 'Stop reading' : 'Read response aloud'} aria-pressed={speaking} onClick={readResponse}>{designedToolbar ? <Asset src={volumeIcon} /> : <VolumeLoud size={20} />}</Button>
              <Button size="icon" aria-label="Copy response" title="Copy response" onClick={copyResponse}>{designedToolbar ? <Asset src={copyIcon} /> : <Copy size={20} />}</Button>
              <Button size="icon" aria-label="View response text" title="View response text" onClick={() => onInfo({ title: 'Response text', message: response })}>{designedToolbar ? <Asset src={terminalIcon} /> : <CodeSquare size={20} />}</Button>
              <Button size="icon" aria-label="Helpful response" title="Helpful response" aria-pressed={vote === 'up'} onClick={() => setVote(vote === 'up' ? null : 'up')}>{designedToolbar ? <Asset src={likeIcon} /> : <Like size={20} />}</Button>
              <Button size="icon" aria-label="Unhelpful response" title="Unhelpful response" aria-pressed={vote === 'down'} onClick={() => setVote(vote === 'down' ? null : 'down')}>{designedToolbar ? <Asset src={dislikeIcon} /> : <Dislike size={20} />}</Button>
            </div>
            <span className="oc-response-time">{turn.timestamp}</span>
          </div>
          <p className="oc-response-status" role="status">{status}</p>
        </>}
      </div>
    </div>}
  </article>;
}
