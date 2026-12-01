import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Menu, Bell, FileDownload, X } from '../../components/ui/solar-icons';
import { Button } from '../../components/ui/button';
import { Dialog } from '../../components/ui/dialog';
import { Popover, PopoverAnchor, PopoverContent } from '../../components/ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '../../components/ui/dropdown-menu';
import { Feedback } from '../../components/ui/feedback';
import { UserAvatar } from '../../components/ui/user-avatar';
import { useNotifications } from '../../components/notifications/NotificationProvider';
import { assets } from './assets';
import type { Conversation } from './data';
import { FeaturedAgents } from './FeaturedAgents';
import type { FeaturedAgent } from './featured-agent-data';
import { ChatComposer, findComposerAgentNames } from './ChatComposer';
import { useAgentNavigation } from './AgentNavigationState';
import { campusAgent, type ChatAgent } from './agent-data';
import { Asset, BudgetIndicator, SidebarContent, type Info } from './ChatShell';
import { ChatTranscript } from './ChatTranscript';
import { downloadText } from '../../lib/download-text';
import { ShareChatDialog } from './ShareChatDialog';
import { collaborationTurns, getDemoResponses, sampleDraft, sampleTurn, workspaceChatHash, workspaceChatId, workspaceTurns, type ChatTurn } from './thread-data';
import { readChatWorkspace, readSharedChat, workspaceParticipants, writeSharedChat, type ChatParticipant } from './collaboration-data';
import { formatChatTranscript, getSampleConversationTurns } from './history-actions';
import { artifacts, interactiveArtifact, readInteractiveArtifactTitle, type Artifact } from './artifact-data';
import inviteIcon from '../../assets/onechat/collaboration/invite.svg';
import spotlightGroupChat from '../../assets/onechat/collaboration/spotlight-group-chat.svg';
import helpDot from '../../assets/onechat/collaboration/help-dot.svg';
import artifactsIcon from '../../assets/onechat/collaboration/artifacts.svg';
import artifactChevron from '../../assets/onechat/artifact-open/chevron-right.svg';
import workspaceDots from '../../assets/onechat/collaboration/workspace-dots.svg';
import hamburgerMenuIcon from '../../assets/courses/hamburger-menu.svg';
import './chat-thread.css';

const workspaceArtifactIds = ['interactive-demo', 'ai-trends', 'energy'];
const collaborationSpotlightKey = 'onechat.collaboration-spotlight.v1';
const skillGuidance: Record<string, string> = {
  'Deep Research': 'Define the research question and the evidence that would answer it. Compare independent sources, note where they disagree, and record which claims still need verification.',
  'Product requirements review': 'Check that each requirement identifies who needs it, what they should accomplish, and how you will tell whether it works.',
  'Research Helper': 'Start with one question you can answer. Record the source and evidence for each finding so you can compare them later.',
  'Advanced Math': 'State the quantities and assumptions first. Work through the calculation step by step and check whether the result is reasonable.',
  'WCAG 2.2 checker': 'Check keyboard access, visible focus, text contrast, and accessible names. Record each issue with the steps needed to reproduce it.',
};
const workspaceArtifacts = artifacts.filter(artifact => workspaceArtifactIds.includes(artifact.id));
const workspaceArtifactDate = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC',
});

export function OneChatPage({ showSample = false, showWorkspace = false, linkedChatId }: { showSample?: boolean; showWorkspace?: boolean; linkedChatId?: string }) {
  const notifications = useNotifications();
  const agentNavigation = useAgentNavigation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [info, setInfo] = useState<Info | null>(null);
  const [modelOpen, setModelOpen] = useState(false);
  const [privateMode, setPrivateMode] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [spotlightSeen, setSpotlightSeen] = useState(() => {
    try { return localStorage.getItem(collaborationSpotlightKey) === 'seen'; }
    catch { return false; }
  });
  const inviteRef = useRef<HTMLButtonElement>(null);
  const [artifactsOpen, setArtifactsOpen] = useState(false);
  const [artifactDetail, setArtifactDetail] = useState<Artifact | null>(null);
  const artifactTriggerRef = useRef<HTMLButtonElement>(null);
  const selectedArtifactRef = useRef<Artifact | null>(null);
  const [openedShare] = useState(() => {
    if (linkedChatId) return readSharedChat(linkedChatId);
    if (showWorkspace) return readChatWorkspace(workspaceChatId) ?? { participants: workspaceParticipants, turns: workspaceTurns };
    return showSample ? readSharedChat(collaborationTurns[0].id) : null;
  });
  const [participants, setParticipants] = useState(openedShare?.participants ?? []);
  const pending = agentNavigation.pendingConversation;
  const [prompt, setPrompt] = useState(pending?.prompt ?? '');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [animateThreadEntry, setAnimateThreadEntry] = useState(false);
  const [selectedId, setSelectedId] = useState(openedShare?.turns[0].id ?? pending?.id ?? linkedChatId ?? (showSample ? collaborationTurns[0].id : undefined));
  const [turns, setTurns] = useState<ChatTurn[]>(() => openedShare?.turns ?? (showSample ? collaborationTurns : []));
  const [versions, setVersions] = useState<Record<string, number>>({});
  const [addons, setAddons] = useState<string[]>([]);
  const [composerSession, setComposerSession] = useState(0);
  const [linkUnavailable, setLinkUnavailable] = useState(Boolean(linkedChatId && !openedShare));
  const threaded = turns.length > 0;
  const chatId = turns[0]?.id;
  const workspace = chatId === workspaceChatId;
  const canShare = threaded && !privateMode;
  const showSpotlight = canShare && !spotlightSeen && !inviteOpen && !submitting && !mobileOpen;
  const composerAgents = [...agentNavigation.agents, campusAgent];
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<number>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const threadHeadingRef = useRef<HTMLHeadingElement>(null);
  const followResponse = useRef(false);

  useEffect(() => {
    if (agentNavigation.pendingConversation) agentNavigation.setPendingConversation(null);
  }, [agentNavigation.pendingConversation]);

  useEffect(() => {
    const previous = document.title;
    document.title = 'ONEchat · Aqua University';
    return () => { document.title = previous; window.clearTimeout(timerRef.current); };
  }, []);

  useEffect(() => {
    if (!showWorkspace || readChatWorkspace(workspaceChatId)) return;
    try { writeSharedChat(workspaceChatId, workspaceParticipants, workspaceTurns); }
    catch { /* The workspace still opens when browser storage is unavailable. */ }
  }, [showWorkspace]);

  useEffect(() => {
    const scroll = scrollRef.current;
    if (scroll) scroll.scrollTop = followResponse.current ? scroll.scrollHeight : 0;
  }, [turns]);

  useEffect(() => {
    if (!linkedChatId || selectedId !== linkedChatId) return;
    const refresh = () => {
      const shared = readSharedChat(linkedChatId);
      setLinkUnavailable(!shared);
      if (shared) { setParticipants(shared.participants); setTurns(shared.turns); }
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [linkedChatId, selectedId]);

  const reset = () => {
    if (linkedChatId || showWorkspace) { window.location.hash = '/onechat'; return; }
    window.clearTimeout(timerRef.current);
    followResponse.current = false;
    setComposerSession(session => session + 1);
    setTurns([]); setVersions({}); setAddons([]); setParticipants([]);
    setSubmitting(false); setPrompt(''); setAttachments([]); setSelectedId(undefined); setError(''); setStatus(''); setMobileOpen(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const select = (conversation: Conversation) => {
    if (threaded && conversation.id === selectedId) {
      setMobileOpen(false);
      return;
    }
    if (conversation.id === workspaceChatId) {
      window.location.hash = workspaceChatHash;
      return;
    }
    window.clearTimeout(timerRef.current); setSubmitting(false);
    followResponse.current = false;
    setComposerSession(session => session + 1);
    setPrivateMode(false);
    const sample = conversation.id === sampleTurn.id;
    const shared = readChatWorkspace(conversation.id);
    setParticipants(shared?.participants ?? []);
    setTurns(shared?.turns ?? getSampleConversationTurns(conversation));
    setVersions({}); setAddons(sample ? ['Advanced Math'] : []);
    setSelectedId(conversation.id); setPrompt(sample ? sampleDraft : ''); setAttachments([]); setError('');
    setStatus('');
    setMobileOpen(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const finishResponse = (next: ChatTurn[]) => {
    setTurns(next);
    setSubmitting(false);
    const id = next[0]?.id;
    if (!id) return;
    try {
      const saved = readChatWorkspace(id);
      if (saved) writeSharedChat(id, saved.participants, next);
    } catch { setStatus('Couldn’t update the shared conversation.'); }
  };
  const stopResponse = () => {
    window.clearTimeout(timerRef.current);
    setStatus('Response stopped.');
    finishResponse(turns.map((turn, index) => index === turns.length - 1 ? { ...turn, responses: undefined } : turn));
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const message = prompt.trim();
    if (!message && !attachments.length) { setStatus(''); setError('Enter a message before sending.'); inputRef.current?.focus(); return; }
    const sentAt = Date.now();
    const turn = {
      id: crypto.randomUUID(), prompt: message, attachments: attachments.map(file => file.name), responses: [],
      timestamp: new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(sentAt),
      sentAt,
      agents: findComposerAgentNames(message, composerAgents),
      skills: addons,
    };
    followResponse.current = true;
    setAnimateThreadEntry(!threaded && document.documentElement.dataset.input === 'pointer');
    setError(''); setStatus(''); setSubmitting(true);
    setPrompt(''); setAttachments([]);
    setTurns(current => [...current, turn]);
    if (!threaded) requestAnimationFrame(() => inputRef.current?.focus());
    timerRef.current = window.setTimeout(() => {
      const baseResponses = getDemoResponses(message);
      const guidance = turn.skills.map(skill => skillGuidance[skill]).filter(Boolean);
      const responses = guidance.length ? baseResponses.map(reply => [reply, ...guidance].join('\n\n')) : baseResponses;
      finishResponse([...turns, { ...turn, responses }]);
    }, 1600);
  };
  const selectAgent = (agent: FeaturedAgent) => {
    reset();
    setSelectedId(`agent-${agent.id}`);
    setPrompt(agent.prompt);
    setStatus(`${agent.name} selected. Edit the suggested prompt to begin. This is a local demo; no AI service is connected.`);
  };
  const openAgent = (agent: ChatAgent) => {
    agentNavigation.setAgent(agent);
    setMobileOpen(false);
    window.location.hash = '/onechat/agent';
  };
  const exportChat = () => {
    downloadText(formatChatTranscript(turns, versions), 'onechat-conversation.txt');
  };
  const goToChatTop = () => {
    followResponse.current = false;
    threadHeadingRef.current?.focus({ preventScroll: true });
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  };
  const saveParticipants = (next: ChatParticipant[]) => {
    if (!chatId) return;
    writeSharedChat(chatId, next, turns);
    setParticipants(next);
  };
  const dismissSpotlight = () => {
    setSpotlightSeen(true);
    try { localStorage.setItem(collaborationSpotlightKey, 'seen'); }
    catch { /* The spotlight remains dismissed on this page when storage is unavailable. */ }
  };
  const openInvite = () => {
    if (!spotlightSeen) dismissSpotlight();
    setInviteOpen(true);
  };
  const closeSpotlight = () => {
    inviteRef.current?.focus();
    dismissSpotlight();
  };
  const sidebarProps = { onSelectAgent: openAgent, onNewChat: reset, onSelect: select, onInfo: setInfo, selectedId,
    getActiveTranscript: (id: string) => id === chatId ? formatChatTranscript(turns, versions) : undefined,
    defaultMode: showSample ? 'agents' as const : 'chats' as const, onNotifications: notifications.open, unreadCount: notifications.unreadCount, notificationsOpen: notifications.isOpen };

  if (linkUnavailable) return <main className="oc-unavailable-chat"><h1>Invitation link unavailable</h1><p>Ask the conversation owner for a new link.</p><a href="#/onechat">Go to ONEchat</a></main>;

  const newChatButton = <Button size="icon" className="oc-chat-new" aria-label="New chat" title="New chat" onClick={reset}><Asset src={assets.toolbarNew} /></Button>;
  const toolbar = (
  <header className={`oc-toolbar${workspace ? '' : ' oc-chat-toolbar'}`}>
    <div className="oc-toolbar-controls">
      <Button size="icon" className="oc-mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
        <Menu size={22} />
        {!workspace && <Asset src={hamburgerMenuIcon} className="oc-mobile-menu-icon" />}
      </Button>
      {collapsed && <Button size="icon" className="oc-desktop-menu" aria-label="Expand navigation" onClick={() => setCollapsed(false)}><Menu size={22} /></Button>}
      {canShare && newChatButton}
      {canShare ? <Popover open={showSpotlight}>
        <PopoverAnchor asChild>
          <div className="oc-invite-anchor" data-spotlight={showSpotlight || undefined}>
            <Button ref={inviteRef} size="icon" className="oc-collaborative-invite" aria-label="Invite" title="Invite" disabled={submitting} aria-haspopup="dialog"
              aria-expanded={inviteOpen} aria-describedby={showSpotlight ? 'oc-invite-spotlight-description' : undefined} onClick={openInvite}>
              <Asset src={inviteIcon} />
            </Button>
          </div>
        </PopoverAnchor>
        <PopoverContent className="oc-invite-spotlight" align="start" sideOffset={16} collisionPadding={16}
          aria-labelledby="oc-invite-spotlight-title" aria-describedby="oc-invite-spotlight-description"
          onOpenAutoFocus={event => event.preventDefault()} onCloseAutoFocus={event => event.preventDefault()}
          onInteractOutside={event => event.preventDefault()} onEscapeKeyDown={event => {
            event.preventDefault();
            closeSpotlight();
          }}>
          <img className="oc-invite-spotlight-illustration" src={spotlightGroupChat} width={960} height={605} alt="Three teammates and an AI assistant in a shared chat." />
          <h2 id="oc-invite-spotlight-title">Collaborate in ONEchat</h2>
          <p id="oc-invite-spotlight-description">Invite teammates to read the conversation or join in and ask AI follow-up questions together.</p>
          <Button size="icon" className="oc-invite-spotlight-dismiss" aria-label="Dismiss collaborative chat spotlight" onClick={closeSpotlight}>
            <X size={20} />
          </Button>
          <Button variant="default" size="small" aria-haspopup="dialog" onClick={() => {
            inviteRef.current?.focus();
            openInvite();
          }}>Invite teammates</Button>
        </PopoverContent>
      </Popover> : <Button variant="outline" className="oc-model-selector" aria-haspopup="dialog" aria-expanded={modelOpen} onClick={() => setModelOpen(true)}>
        <Asset src={assets.model} /><span>GPT 5.1</span><Asset src={assets.chevron} />
      </Button>}
      <div className="oc-toolbar-actions">
        {!canShare && newChatButton}
        {canShare && <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild><Button size="icon" className="oc-chat-options" aria-label="Conversation options" title="Conversation options"><Asset src={workspaceDots} /></Button></DropdownMenuTrigger>
          <DropdownMenuContent className="oc-card-actions-menu" align="start" sideOffset={4}>
            <DropdownMenuGroup><DropdownMenuItem className="ui-button" onSelect={exportChat}><FileDownload size={18} />Export chat</DropdownMenuItem></DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>}
        {threaded && privateMode && <Button size="icon" aria-label="Export chat" title="Export chat" onClick={exportChat}><FileDownload size={20} /></Button>}
        {!threaded && <Button size="icon" aria-label="Private chat" aria-pressed={privateMode} title="Private chat" onClick={() => { setPrivateMode(!privateMode); setStatus(`${privateMode ? 'Standard' : 'Private'} mode selected. This local prototype sends no messages and saves no chat history.`); }}><Asset src={assets.incognito} /></Button>}
      </div>
      {participants.length > 0 && canShare && <Button size="small" className="oc-participant-list"
        aria-label={`Manage ${participants.length} collaborators`} aria-haspopup="dialog" disabled={submitting} onClick={openInvite}>
        {participants.slice(0, 3).map(person => <UserAvatar key={person.email} size="small" title={person.name || person.email}
          name={person.name || person.email} />)}
        {participants.length > 3 && <span aria-hidden="true">+{participants.length - 3}</span>}
      </Button>}
    </div>
    <div className="oc-toolbar-end">
      {!workspace && <Button size="icon" className={`oc-notifications-trigger nf-toolbar-trigger nf-compact-trigger ${collapsed ? 'nf-collapsed-trigger' : ''}`} aria-label={`Notifications, ${notifications.unreadCount} unread`} aria-haspopup="dialog" aria-expanded={notifications.isOpen} onClick={notifications.open}>
        <Bell size={20} />{notifications.unreadCount > 0 && <span className="nf-trigger-count">{notifications.unreadCount}</span>}
      </Button>}
      {workspace && <DropdownMenu modal={false} open={artifactsOpen} onOpenChange={setArtifactsOpen}>
        <DropdownMenuTrigger asChild>
          <Button ref={artifactTriggerRef} size="icon" className="oc-workspace-artifacts" aria-label={`Chat artifacts, ${workspaceArtifacts.length} items`}>
            <Asset src={artifactsIcon} /><span aria-hidden="true">{workspaceArtifacts.length}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="oc-workspace-artifact-list" aria-label="Chat artifacts" align="end" alignOffset={-50} sideOffset={22} collisionPadding={16}
          onCloseAutoFocus={event => {
            const selectedArtifact = selectedArtifactRef.current;
            if (!selectedArtifact) return;
            event.preventDefault();
            selectedArtifactRef.current = null;
            artifactTriggerRef.current?.focus();
            setArtifactDetail(selectedArtifact);
          }}>
          {workspaceArtifacts.map(artifact => {
            const interactive = artifact.id === interactiveArtifact.id;
            const title = interactive ? readInteractiveArtifactTitle() : artifact.title;
            const content = <>
              <Asset className="oc-workspace-artifact-icon" src={artifact.icon} />
              <span className="oc-workspace-artifact-text">
                <span className="oc-workspace-artifact-title" title={title}>{title}</span>
                <span className="oc-workspace-artifact-meta">
                  <span>{artifact.type}</span>
                  <time dateTime={artifact.updatedAt}>{workspaceArtifactDate.format(new Date(artifact.updatedAt))}</time>
                </span>
              </span>
              <Asset className="oc-workspace-artifact-chevron" src={artifactChevron} />
            </>;
            return interactive
              ? <DropdownMenuItem key={artifact.id} className="oc-workspace-artifact-row" asChild><a href="#/onechat/artifacts/interactive-demo">{content}</a></DropdownMenuItem>
              : <DropdownMenuItem key={artifact.id} className="oc-workspace-artifact-row" onSelect={() => { selectedArtifactRef.current = artifact; }}>{content}</DropdownMenuItem>;
          })}
        </DropdownMenuContent>
      </DropdownMenu>}
      <BudgetIndicator compactOnMobile={!workspace} />
    </div>
  </header>
  );

  return <div className={`onechat ${threaded ? 'oc-thread-page' : ''} ${canShare ? 'oc-collaborative-thread' : ''} ${workspace ? 'oc-research-workspace' : ''} ${collapsed ? 'oc-is-collapsed' : ''}`}>
    <a href="#oc-main" className="oc-skip-link" onClick={event => { event.preventDefault(); document.getElementById('oc-main')?.focus(); }}>Skip to chat</a>
    <aside className="oc-sidebar" aria-label="Chat sidebar">
      <SidebarContent {...sidebarProps} collapsed={collapsed} onClose={() => setCollapsed(value => !value)} />
    </aside>
    <main className="oc-main" id="oc-main" tabIndex={-1}>
      {!workspace && toolbar}
      {threaded && <div className="oc-transcript-scroll" ref={scrollRef}>
        {workspace && toolbar}
        <section className="oc-thread-width oc-transcript" data-entering={animateThreadEntry && submitting || undefined} aria-labelledby="oc-thread-heading">
          <h1 ref={threadHeadingRef} id="oc-thread-heading" className="oc-sr-only" tabIndex={-1}>{workspace ? 'Group research workspace' : 'Chat conversation'}</h1>
          {turns.map(turn => <ChatTranscript key={turn.id} turn={turn} version={versions[turn.id] ?? 0} onVersionChange={version => setVersions(current => ({ ...current, [turn.id]: version }))}
            onBackToTop={goToChatTop} onInfo={setInfo} />)}
        </section>
      </div>}
      <div className={threaded ? 'oc-thread-width oc-thread-dock' : 'oc-welcome'}>
        {!threaded && <h1>Good morning, <span>Daniel</span>!</h1>}
        <div className="oc-composer-area">
          <ChatComposer key={composerSession} value={prompt} onChange={value => { setPrompt(value.slice(0, 4000)); setError(''); }} onSubmit={submit} onStop={stopResponse}
            inputRef={inputRef} placeholder={threaded ? 'Type a message' : 'Let’s discover what only you could ask'} error={error} errorId="oc-prompt-error" busy={submitting}
            attachments={attachments} onAttachmentsChange={files => { setAttachments(files); setError(''); }} onAttachmentError={message => { setError(message); setStatus(''); }}
            addons={addons} onAddonsChange={setAddons} agents={composerAgents} />
          <div className="oc-feedback-area">
            <Feedback id="oc-prompt-error" message={error} tone="error" />
            <Feedback message={error ? '' : status} onDismiss={() => setStatus('')} />
          </div>
        </div>
      </div>
      {!threaded && <FeaturedAgents onSelect={selectAgent} onBrowse={() => { window.location.hash = '/onechat/agents'; }} />}
      {!workspace && <Button size="icon" className={`oc-help${canShare ? ' oc-collaborative-help' : ''}`} aria-label="Help"
        onClick={() => setInfo({ title: 'Chat help', message: `Press Enter to send a message or Shift+Enter to start a new line.${canShare ? ' Choose Invite to manage who can join your conversation.' : ''}` })}>
        <Asset src={assets.help} />{canShare && <Asset className="oc-help-dot" src={helpDot} />}
      </Button>}
    </main>
    {mobileOpen && <Dialog title="Navigation" hideHeading className="oc-navigation-dialog" onClose={() => setMobileOpen(false)}>{close => <div className="oc-sidebar-content"><SidebarContent {...sidebarProps} mobile onClose={close} /></div>}</Dialog>}
    {modelOpen && <Dialog title="Chat model" className="oc-model-dialog" onClose={() => setModelOpen(false)}><Button className="oc-model-option" onClick={() => setModelOpen(false)}><Asset src={assets.model} /><span>GPT 5.1</span><Check size={18} /><span className="oc-sr-only">Selected</span></Button><p>Model selection is simulated. No AI service is connected.</p></Dialog>}
    {inviteOpen && chatId && canShare && <ShareChatDialog chatId={chatId} participants={participants} onSave={saveParticipants} onClose={() => setInviteOpen(false)} />}
    {artifactDetail && <Dialog title={artifactDetail.title} onClose={() => setArtifactDetail(null)}>
      <p>{artifactDetail.description}</p>
      <Button variant="outline" onClick={() => { setArtifactDetail(null); setArtifactsOpen(true); }}>Back to chat artifacts</Button>
    </Dialog>}
    {info && <Dialog title={info.title} onClose={() => setInfo(null)}>{close => <><p className="oc-thread-dialog-message">{info.message}</p><div className="oc-dialog-footer oc-dialog-actions">{!threaded && <a href="#/">Return to idea workspace</a>}<Button variant="outline" onClick={close}>Close</Button></div></>}</Dialog>}
  </div>;
}
