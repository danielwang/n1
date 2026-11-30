import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { Button } from '../../components/ui/button';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '../../components/ui/dropdown-menu';
import { Textarea } from '../../components/ui/textarea';
import { FileText } from '../../components/ui/solar-icons';
import { AgentAvatar } from './AgentAvatar';
import type { ChatAgent } from './agent-data';
import { assets } from './assets';
import phiShield from '../../assets/onechat/phi-shield.svg';
import phiH from '../../assets/onechat/phi-h.svg';
import phiLine from '../../assets/onechat/phi-line.svg';
import sendIcon from '../../assets/onechat/artifact-open/send-arrow.svg';
import connectingIn from '../../assets/onechat/prompt/connecting-in.svg';
import connectingOut from '../../assets/onechat/prompt/connecting-out.svg';
import dictatingRing from '../../assets/onechat/prompt/dictating-ring.svg';
import endVoice from '../../assets/onechat/prompt/end-voice.svg';
import microphone from '../../assets/onechat/prompt/microphone.svg';
import microphoneOff from '../../assets/onechat/prompt/microphone-off.svg';
import removeAddon from '../../assets/onechat/prompt/remove-addon.svg';
import removeFile from '../../assets/onechat/prompt/remove-file.svg';
import research from '../../assets/onechat/prompt/research.svg';
import skill from '../../assets/onechat/prompt/skill.svg';
import speaker from '../../assets/onechat/prompt/speaker.svg';
import speakerOff from '../../assets/onechat/prompt/speaker-off.svg';
import speakingLarge from '../../assets/onechat/prompt/speaking-large.svg';
import speakingMedium from '../../assets/onechat/prompt/speaking-medium.svg';
import speakingSmall from '../../assets/onechat/prompt/speaking-small.svg';
import stopGenerating from '../../assets/onechat/prompt/stop-generating.svg';
import thinkingBlue from '../../assets/onechat/prompt/thinking-blue.svg';
import thinkingGold from '../../assets/onechat/prompt/thinking-gold.svg';
import thinkingPink from '../../assets/onechat/prompt/thinking-pink.svg';
import voiceSettings from '../../assets/onechat/prompt/voice-settings.svg';
import voiceWave from '../../assets/onechat/prompt/voice-wave.svg';
import './chat-composer.css';

const rotatingPrompts = [
  'Let’s discover what only you could ask',
  'Need specialist help? Type @ to add an agent',
  'Do not use PHI data in this prompt field',
] as const;

const addonOptions = ['Deep Research', 'Product requirements review', 'Research Helper', 'Advanced Math', 'WCAG 2.2 checker'];
const emptyFiles: File[] = [];
const emptyNames: string[] = [];
const emptyAgents: ChatAgent[] = [];
const voiceRates = [{ label: 'Slower', value: 0.75 }, { label: 'Normal', value: 1 }, { label: 'Faster', value: 1.25 }];
type VoicePhase = 'Connecting' | 'Listening' | 'Thinking' | 'Speaking';
const voiceTransitions: Record<VoicePhase, { next: VoicePhase; delay: number }> = {
  Connecting: { next: 'Listening', delay: 700 },
  Listening: { next: 'Thinking', delay: 2200 },
  Thinking: { next: 'Speaking', delay: 950 },
  Speaking: { next: 'Listening', delay: 2600 },
};
const voiceIndicators = {
  Connecting: [connectingOut, connectingIn],
  Listening: [],
  Thinking: [thinkingPink, thinkingBlue, thinkingGold],
  Speaking: [speakingSmall, speakingMedium, speakingLarge],
};

function PhiReminderIcon() {
  return <span className="oc-phi-icon">
    <img src={phiShield} alt="" className="oc-phi-shield" />
    <img src={phiH} alt="" className="oc-phi-h" />
    <img src={phiLine} alt="" className="oc-phi-line" />
  </span>;
}

function agentMentionPattern(names: string[]) {
  const escaped = [...names].sort((a, b) => b.length - a.length).map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<!\\S)(@(?:${escaped.join('|')}))(?=$|[\\s.,!?;:])`, 'g');
}

export function findComposerAgentNames(text: string, agents: ChatAgent[]) {
  const candidates = agents.map(agent => agent.name).filter(name => text.includes(`@${name}`));
  if (!candidates.length) return [];
  return [...new Set(Array.from(text.matchAll(agentMentionPattern(candidates)), match => match[1].slice(1)))];
}

function mentionAtCaret(value: string, caret: number, agents: ChatAgent[]) {
  const beforeCaret = value.slice(0, caret);
  const start = beforeCaret.lastIndexOf('@');
  if (start < 0 || (start > 0 && !/\s/.test(beforeCaret[start - 1]))) return null;
  const query = beforeCaret.slice(start + 1);
  if (/\n/.test(query) || agents.some(agent => query.startsWith(agent.name + ' '))) return null;
  return { start, query };
}

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onStop?: () => void;
  inputRef?: RefObject<HTMLTextAreaElement>;
  placeholder: string;
  label?: string;
  error?: string;
  errorId?: string;
  busy?: boolean;
  emptyAction?: 'voice' | 'send';
  className?: string;
  attachments?: File[];
  onAttachmentsChange?: (files: File[]) => void;
  onAttachmentError?: (message: string) => void;
  addons?: string[];
  onAddonsChange?: (addons: string[]) => void;
  agents?: ChatAgent[];
}

export function ChatComposer({
  value, onChange, onSubmit, onStop, inputRef, placeholder, label = 'Chat prompt', error, errorId,
  busy = false, emptyAction = 'voice', className = '', attachments = emptyFiles, onAttachmentsChange, onAttachmentError,
  addons = emptyNames, onAddonsChange, agents = emptyAgents,
}: ChatComposerProps) {
  const id = useId();
  const fallbackInput = useRef<HTMLTextAreaElement>(null);
  const input = inputRef ?? fallbackInput;
  const form = useRef<HTMLFormElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const attach = useRef<HTMLButtonElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const stopVoice = useRef<HTMLButtonElement>(null);
  const [multiline, setMultiline] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [previews, setPreviews] = useState<(string | undefined)[]>([]);
  const [dictating, setDictating] = useState(false);
  const [voice, setVoice] = useState<VoicePhase | null>(null);
  const [voiceTurnComplete, setVoiceTurnComplete] = useState(false);
  const [microphoneMuted, setMicrophoneMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1);
  const [caret, setCaret] = useState(0);
  const [activeOption, setActiveOption] = useState(0);
  const [dismissedMention, setDismissedMention] = useState('');
  const [inputFocused, setInputFocused] = useState(false);

  const hasRotatingHints = placeholder === rotatingPrompts[0];
  const rotatePlaceholder = !value && hasRotatingHints && !busy && !voice;
  const showSend = Boolean(value || attachments.length) || emptyAction === 'send';
  const expanded = !busy && (multiline || Boolean(attachments.length || addons.length));
  const mention = inputFocused && !busy && agents.length ? mentionAtCaret(value, caret, agents) : null;
  const mentionQuery = mention ? `${mention.start}:${mention.query}` : '';
  const suggestions = mention && mentionQuery !== dismissedMention
    ? agents.filter(agent => agent.name.toLowerCase().includes(mention.query.trim().toLowerCase())).slice(0, 6)
    : [];
  const activeSuggestion = suggestions[Math.min(activeOption, suggestions.length - 1)];
  const mentionedNames = findComposerAgentNames(value, agents);
  const highlightedText = mentionedNames.length ? value.split(agentMentionPattern(mentionedNames)) : null;
  const visibleAddonCount = narrow ? 1 : 3;
  const extraAddons = addons.slice(visibleAddonCount);

  useLayoutEffect(() => {
    const element = form.current;
    if (!element || voice) return;
    const updateLayout = () => {
      if (!measure.current || !attach.current || !actions.current) return;
      const style = getComputedStyle(element);
      const textInset = parseFloat(style.columnGap) * 2 + 6;
      const available = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        - attach.current.offsetWidth - actions.current.offsetWidth - textInset;
      setMultiline(value.includes('\n') || measure.current.offsetWidth > available);
      setNarrow(element.clientWidth < 630);
      if (input.current && !CSS.supports('field-sizing', 'content')) {
        input.current.style.height = 'auto';
        input.current.style.height = `${input.current.scrollHeight}px`;
      }
    };
    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(element);
    return () => observer.disconnect();
  }, [value, voice, input]);

  useLayoutEffect(() => {
    if (!input.current || !mirror.current) return;
    mirror.current.style.width = `${input.current.clientWidth}px`;
    mirror.current.scrollTop = input.current.scrollTop;
  });

  useEffect(() => {
    const urls = attachments.map(file => file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined);
    setPreviews(urls);
    return () => { urls.forEach(url => { if (url) URL.revokeObjectURL(url); }); };
  }, [attachments]);

  useEffect(() => {
    if (!dictating) return;
    const timer = window.setTimeout(() => setDictating(false), 2800);
    return () => window.clearTimeout(timer);
  }, [dictating]);

  useEffect(() => {
    if (!voice || (voice === 'Listening' && (microphoneMuted || voiceTurnComplete))) return;
    const { next, delay } = voiceTransitions[voice];
    const timer = window.setTimeout(() => {
      if (voice === 'Speaking') setVoiceTurnComplete(true);
      setVoice(next);
    }, voice === 'Speaking' ? delay / voiceRate : delay);
    return () => window.clearTimeout(timer);
  }, [voice, microphoneMuted, voiceTurnComplete, voiceRate]);

  useEffect(() => {
    if (voice !== 'Speaking' || speakerMuted || !window.speechSynthesis) return;
    const speech = window.speechSynthesis;
    const localVoice = speech.getVoices().find(item => item.localService && item.lang.startsWith('en'));
    if (!localVoice) return;
    const reply = new SpeechSynthesisUtterance('Start with the main point, then decide on one next step.');
    reply.voice = localVoice;
    reply.rate = voiceRate;
    speech.speak(reply);
    return () => { speech.cancel(); };
  }, [voice, speakerMuted, voiceRate]);

  useEffect(() => {
    if (activeSuggestion) document.getElementById(id + '-' + activeSuggestion.id)?.scrollIntoView({ block: 'nearest' });
  }, [activeSuggestion, id]);

  const readFiles = (selected: FileList | null) => {
    if (!selected?.length || !onAttachmentsChange) return;
    const files = Array.from(selected);
    const accepted = files.filter(file => file.size <= 10 * 1024 * 1024);
    onAttachmentsChange([...attachments, ...accepted]);
    if (accepted.length < files.length) onAttachmentError?.('Each attachment must be 10 MB or smaller.');
  };
  const toggleAddon = (addon: string) => {
    onAddonsChange?.(addons.includes(addon) ? addons.filter(item => item !== addon) : [...addons, addon]);
  };
  const chooseAgent = (agent: ChatAgent) => {
    if (!mention) return;
    const prefix = value.slice(0, mention.start) + `@${agent.name} `;
    onChange((prefix + value.slice(caret)).slice(0, 4000));
    setCaret(prefix.length);
    setDismissedMention('');
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(prefix.length, prefix.length);
    });
  };
  const startDictation = () => {
    if (dictating) { setDictating(false); return; }
    setDictating(true);
    onChange((value ? value.trimEnd() + ' ' : '') + 'Could you summarise the key points and suggest next steps?');
  };
  const switchVoice = () => {
    setDictating(false);
    setVoice(voice ? null : 'Connecting');
    setVoiceTurnComplete(false);
    if (!voice) {
      setMicrophoneMuted(false);
      setSpeakerMuted(false);
    }
    requestAnimationFrame(() => (voice ? input.current : stopVoice.current)?.focus());
  };
  const openAgentPicker = () => {
    const prefix = value ? value.trimEnd() + ' @' : '@';
    onChange(prefix);
    setCaret(prefix.length);
    setDismissedMention('');
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(prefix.length, prefix.length);
    });
  };
  const hasPromptMenu = Boolean(onAddonsChange || agents.length);
  const plusLabel = hasPromptMenu ? 'Add to prompt' : 'Attach a file';
  const plusButton = <Button ref={attach} size="icon" className="oc-attach" aria-label={plusLabel} title={plusLabel} disabled={busy}
    onClick={hasPromptMenu ? undefined : () => chooser.current?.click()}><img src={assets.plus} alt="" /></Button>;

  return <form ref={form} className={`oc-composer oc-prompt-box ${className}`} data-expanded={expanded || undefined} data-rotating={rotatePlaceholder || undefined}
    data-busy={busy || undefined} data-error={Boolean(error) || undefined}
    onSubmit={event => { setDictating(false); onSubmit(event); }} aria-label={label}>
    {onAttachmentsChange && <input type="file" ref={chooser} hidden multiple onChange={event => { readFiles(event.target.files); event.target.value = ''; }} />}
    {voice ? <>
      {value && <div className="oc-prompt-voice-draft">{value}</div>}
      <div className="oc-prompt-voice-row">
        {voice !== 'Connecting' && <div className="oc-prompt-voice-controls" role="group" aria-label="Voice controls">
          <Button size="icon" aria-label="Mute microphone" aria-pressed={microphoneMuted} onClick={() => {
            setMicrophoneMuted(!microphoneMuted);
            if (microphoneMuted) setVoiceTurnComplete(false);
          }}><img src={microphoneMuted ? microphoneOff : microphone} alt="" /></Button>
          <Button size="icon" aria-label="Mute speaker" aria-pressed={speakerMuted} onClick={() => setSpeakerMuted(!speakerMuted)}>
            <img src={speakerMuted ? speakerOff : speaker} alt="" />
          </Button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild><Button size="icon" aria-label="Voice settings" title="Voice settings"><img src={voiceSettings} alt="" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent className="oc-prompt-menu" side="top" align="start" aria-label="Playback speed">
              <DropdownMenuGroup>{voiceRates.map(rate => <DropdownMenuCheckboxItem key={rate.value} checked={voiceRate === rate.value} onCheckedChange={() => setVoiceRate(rate.value)}>
                {rate.label} playback
              </DropdownMenuCheckboxItem>)}</DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>}
        <span className="oc-prompt-voice-status" role="status">{voice}
          <span className="oc-prompt-voice-indicator" data-phase={voice} aria-hidden="true">
            {voice === 'Listening' && !microphoneMuted ? <><i /><i /><i /><i /><i /></> : voiceIndicators[voice].map(src => <img key={src} src={src} alt="" />)}
          </span>
        </span>
        <Button ref={stopVoice} size="icon" className="oc-prompt-cta" aria-label="End voice chat" title="End voice chat" onClick={switchVoice}><img src={endVoice} alt="" /></Button>
      </div>
    </> : <>
      {!busy && attachments.length > 0 && <ul className="oc-prompt-files" aria-label="Attachments">
        {attachments.map((file, index) => <li key={`${file.name}-${index}`} className="oc-prompt-file">
          <div className="oc-prompt-file-preview" title={file.name}>
            {previews[index] ? <img src={previews[index]} alt="" /> : <FileText size={32} />}
            <span>{file.name}</span>
          </div>
          <Button size="icon" className="oc-prompt-remove-file" aria-label={`Remove ${file.name}`} onClick={() => {
            onAttachmentsChange?.(attachments.filter((_, fileIndex) => fileIndex !== index));
            input.current?.focus();
          }}><img src={removeFile} alt="" /></Button>
        </li>)}
      </ul>}
      <div className="oc-prompt-input">
        {highlightedText && !busy && <div ref={mirror} className="oc-prompt-highlight" aria-hidden="true">
          {highlightedText.map((part, index) => {
            if (index % 2 === 0) return part;
            const agent = agents.find(item => item.name === part.slice(1));
            return <mark key={index}><span className="oc-prompt-mention-avatar">@{agent && <AgentAvatar icon={agent.icon} variant="mention" />}</span>{part.slice(1)}</mark>;
          })}{value.endsWith('\n') ? '\n' : ''}
        </div>}
        <Textarea unstyled ref={input} aria-label="Message" aria-autocomplete={agents.length ? 'list' : undefined}
          aria-controls={suggestions.length ? id + '-agents' : undefined} aria-activedescendant={activeSuggestion ? id + '-' + activeSuggestion.id : undefined}
          aria-description={hasRotatingHints ? 'Type @ to add an agent. Do not use PHI data in this prompt field.' : undefined}
          placeholder={busy ? 'Thinking …' : placeholder} rows={1} maxLength={4000} value={busy ? '' : value} readOnly={busy}
          aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} data-highlighted={Boolean(highlightedText && !busy) || undefined}
          onChange={event => { setCaret(event.target.selectionStart); setActiveOption(0); setDismissedMention(''); onChange(event.target.value); }}
          onFocus={event => { setInputFocused(true); setCaret(event.currentTarget.selectionStart); }} onBlur={() => setInputFocused(false)}
          onSelect={event => setCaret(event.currentTarget.selectionStart)}
          onScroll={event => { if (mirror.current) mirror.current.scrollTop = event.currentTarget.scrollTop; }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'Escape' && suggestions.length) { event.preventDefault(); setDismissedMention(mentionQuery); }
            if (suggestions.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
              event.preventDefault();
              const current = Math.min(activeOption, suggestions.length - 1);
              setActiveOption((current + (event.key === 'ArrowDown' ? 1 : suggestions.length - 1)) % suggestions.length);
            }
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              if (activeSuggestion) chooseAgent(activeSuggestion);
              else if (!busy) event.currentTarget.form?.requestSubmit();
            }
          }} />
        <span ref={measure} className="oc-prompt-measure" aria-hidden="true">{value}</span>
        {rotatePlaceholder && <span className="oc-rotating-placeholder" aria-hidden="true">
          <span className="oc-rotating-placeholder-track">
            {[...rotatingPrompts, rotatingPrompts[0]].map((text, index) => <span className="oc-rotating-placeholder-line" key={index}>
              {index === 2 && <PhiReminderIcon />}<span>{text}</span>
            </span>)}
          </span>
        </span>}
        {suggestions.length > 0 && <ul className="oc-prompt-agent-picker" id={id + '-agents'} role="listbox" aria-label="Agents">
          {suggestions.map(agent => <li key={agent.id} id={id + '-' + agent.id} role="option" aria-selected={agent === activeSuggestion}
            onPointerDown={event => event.preventDefault()} onClick={() => chooseAgent(agent)}>
            <AgentAvatar {...agent} /><span>{agent.name}</span>
          </li>)}
        </ul>}
      </div>
      <div className="oc-prompt-prefix">
        {hasPromptMenu ? <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>{plusButton}</DropdownMenuTrigger>
          <DropdownMenuContent className="oc-prompt-menu" side="top" align="start" sideOffset={8}>
            <DropdownMenuGroup>
              {onAttachmentsChange && <DropdownMenuItem onSelect={() => chooser.current?.click()}>Attach files</DropdownMenuItem>}
              {agents.length > 0 && <DropdownMenuItem onSelect={openAgentPicker}>Add an agent</DropdownMenuItem>}
              {showSend && <DropdownMenuItem onSelect={switchVoice}>Start voice chat</DropdownMenuItem>}
              {onAddonsChange && addonOptions.map(addon => <DropdownMenuCheckboxItem key={addon} checked={addons.includes(addon)} onSelect={event => event.preventDefault()}
                onCheckedChange={() => toggleAddon(addon)}>{addon}</DropdownMenuCheckboxItem>)}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu> : plusButton}
        {!busy && addons.slice(0, visibleAddonCount).map(addon => <div className="oc-prompt-addon" key={addon}>
          <img src={addon === 'Deep Research' ? research : skill} alt="" /><span title={addon}>{addon}</span>
          <Button size="icon" aria-label={`Remove ${addon}`} onClick={() => { toggleAddon(addon); input.current?.focus(); }}><img src={removeAddon} alt="" /></Button>
        </div>)}
        {!busy && extraAddons.length > 0 && <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild><Button className="oc-prompt-more-addons" aria-label={`${extraAddons.length} more selected skills`}><span>+ {extraAddons.length}<span className="oc-prompt-more-label"> more</span></span></Button></DropdownMenuTrigger>
          <DropdownMenuContent className="oc-prompt-menu" side="top" align="start" aria-label="Other selected skills">
            <DropdownMenuGroup>{extraAddons.map(addon => <DropdownMenuItem key={addon} onSelect={() => { toggleAddon(addon); input.current?.focus(); }}>Remove {addon}</DropdownMenuItem>)}</DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>}
      </div>
      <div ref={actions} className="oc-composer-actions">
        {!busy && <Button size="icon" className="oc-prompt-mic" aria-label={dictating ? 'Stop dictation' : 'Dictate a message'} title={dictating ? 'Stop dictation' : 'Dictate a message'}
          aria-pressed={dictating} onClick={startDictation}>
          {dictating && <img className="oc-prompt-dictating-ring" src={dictatingRing} alt="" />}
          <img src={microphone} alt="" />
        </Button>}
        {busy ? <Button size="icon" className="oc-prompt-cta" aria-label="Stop generating" title="Stop generating" disabled={!onStop}
          onClick={() => { onStop?.(); requestAnimationFrame(() => input.current?.focus()); }}><img src={stopGenerating} alt="" /></Button>
          : showSend ? <Button size="icon" className="oc-prompt-cta oc-send" type="submit" aria-label="Send message" title="Send message"><img src={assets.voiceBackground} alt="" /><img src={sendIcon} alt="" /></Button>
          : <Button size="icon" className="oc-prompt-cta" aria-label="Start voice chat" title="Start voice chat" onClick={switchVoice}><img src={assets.voiceBackground} alt="" /><img src={voiceWave} alt="" /></Button>}
      </div>
      <span className="oc-sr-only" role="status">{busy ? 'Thinking' : dictating ? 'Dictating' : ''}</span>
    </>}
  </form>;
}
