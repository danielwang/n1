import { useEffect, useState, type ReactNode } from 'react';
import nextIcon from '../../assets/onechat/collaboration/next.svg';
import previousIcon from '../../assets/onechat/collaboration/previous.svg';
import backToTopIcon from '../../assets/onechat/collaboration/export.svg';
import regenerateIcon from '../../assets/onechat/collaboration/regenerate.svg';
import volumeIcon from '../../assets/onechat/collaboration/volume.svg';
import terminalIcon from '../../assets/onechat/collaboration/terminal.svg';
import likeIcon from '../../assets/onechat/collaboration/like.svg';
import dislikeIcon from '../../assets/onechat/collaboration/dislike.svg';
import copyIcon from '../../assets/onechat/artifact-share/copy.svg';
import { Button } from './button';
import { Dialog } from './dialog';
import './response-actions.css';

type ResponseActionsProps = {
  response: string;
  version: number;
  versionCount: number;
  onVersionChange: (version: number) => void;
  onBackToTop: () => void;
  onInfo: (info: { title: string; message: string }) => void;
  model?: { name: string; icon: ReactNode };
  timestamp?: string;
  skills?: readonly string[];
};

export function ResponseActions({
  response, version, versionCount, onVersionChange, onBackToTop, onInfo, model, timestamp, skills,
}: ResponseActionsProps) {
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState('');
  const [executionOpen, setExecutionOpen] = useState(false);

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

  const regenerate = () => {
    if (versionCount <= 1) {
      setStatus('No alternate response is available.');
      return;
    }
    selectVersion((version + 1) % versionCount);
    setStatus('Response regenerated.');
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

  return <>
    <div className="oc-response-footer">
      <div className="oc-response-actions" role="group" aria-label="Response actions">
        {model && <Button size="icon" aria-label="Response model" title="Response model" onClick={() => onInfo({ title: 'Response model', message: model.name })}>{model.icon}</Button>}
        <div className="oc-response-versions" role="group" aria-label="Response versions">
          <Button size="icon" aria-label="Previous response" disabled={version === 0} onClick={() => selectVersion(version - 1)}><img alt="" draggable={false} src={previousIcon} /></Button>
          <span aria-live="polite">{version + 1}/{versionCount}</span>
          <Button size="icon" aria-label="Next response" disabled={version === versionCount - 1} onClick={() => selectVersion(version + 1)}><img alt="" draggable={false} src={nextIcon} /></Button>
        </div>
        <Button size="icon" aria-label="Back to top of chat" title="Back to top of chat" onClick={onBackToTop}><img alt="" draggable={false} src={backToTopIcon} /></Button>
        <Button size="icon" aria-label="Regenerate response" title="Regenerate response" onClick={regenerate}><img alt="" draggable={false} src={regenerateIcon} /></Button>
        <Button size="icon" aria-label={speaking ? 'Stop reading' : 'Read response aloud'} title={speaking ? 'Stop reading' : 'Read response aloud'} aria-pressed={speaking} onClick={readResponse}><img alt="" draggable={false} src={volumeIcon} /></Button>
        <Button size="icon" aria-label="Copy response" title="Copy response" onClick={copyResponse}><img alt="" draggable={false} src={copyIcon} /></Button>
        <Button size="icon" aria-label="Execution detail" title="Execution detail" aria-haspopup="dialog" onClick={() => setExecutionOpen(true)}><img alt="" draggable={false} src={terminalIcon} /></Button>
        <Button size="icon" aria-label="Helpful response" title="Helpful response" aria-pressed={vote === 'up'} onClick={() => setVote(vote === 'up' ? null : 'up')}><img alt="" draggable={false} src={likeIcon} /></Button>
        <Button size="icon" aria-label="Unhelpful response" title="Unhelpful response" aria-pressed={vote === 'down'} onClick={() => setVote(vote === 'down' ? null : 'down')}><img alt="" draggable={false} src={dislikeIcon} /></Button>
      </div>
      {timestamp && <span className="oc-response-time">{timestamp}</span>}
    </div>
    <p className="oc-response-status" role="status">{status}</p>
    {executionOpen && <Dialog title="Execution detail" onClose={() => setExecutionOpen(false)}>
      <dl className="oc-execution-detail">
        <dt>Status</dt><dd>Completed</dd>
        <dt>Response version</dt><dd>{version + 1} of {versionCount}</dd>
        {model && <><dt>Model</dt><dd>{model.name}</dd></>}
        {skills && skills.length > 0 && <><dt>Skills</dt><dd>{skills.join(', ')}</dd></>}
        {timestamp && <><dt>Conversation timestamp</dt><dd>{timestamp}</dd></>}
      </dl>
    </Dialog>}
  </>;
}
