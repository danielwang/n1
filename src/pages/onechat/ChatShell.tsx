import { Input } from '../../components/ui/input';
import { useEffect, useId, useRef, useState } from 'react';
import { UsersGroup, X } from '../../components/ui/solar-icons';
import { UserAvatar } from '../../components/ui/user-avatar';
import { Button, buttonVariants } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Dialog } from '../../components/ui/dialog';
import { Feedback } from '../../components/ui/feedback';
import { assets } from './assets';
import { downloadText } from '../../lib/download-text';
import { useBranding } from '../../branding';
import accountPanelTail from '../../assets/onechat/account-panel/bottom-left.svg';
import accountPanelRed from '../../assets/onechat/account-panel/red-blur.svg';
import accountPanelCyan from '../../assets/onechat/account-panel/cyan-blur.svg';
import compactBudget from '../../assets/onechat/artifact-open/budget-compact.svg';
import agentsBranch from '../../assets/management/agents-branch.svg';
import chevronDown from '../../assets/management/chevron-down.svg';
import { managementItems, managementAgentChildren, managementChevron } from '../management/data';
import { conversations, type Conversation } from './data';
import { chatSharingChangeEvent, chatSharingPrefix, readChatWorkspace, readSharedChatHistory } from './collaboration-data';
import { workspaceChatHash, workspaceChatId, workspaceTurns } from './thread-data';
import { formatChatTranscript, getSampleConversationTurns, historyChangeEvent, historyStorageKey, readHistoryChanges, saveHistoryChange } from './history-actions';
import { HistoryMenu } from './HistoryMenu';
import { AgentNavigation } from './AgentNavigation';
import type { ChatAgent } from './agent-data';
import './onechat.css';
import './account-panel.css';

type SidebarMode = 'chats' | 'agents';
const managementAgentsPath = '#/onechat/management/agents';
const historyGroups = ['Today', 'Previous 7 days', 'Older'] as const;
const historyConversations = new Map(conversations.map(chat => [chat.id, chat]));
export type Info = { title: string; message: string };

function ManagementAgentsItem({ icon, currentPath, collapsed, mobile, onClose }: Pick<SidebarProps, 'collapsed' | 'mobile' | 'onClose'> & { icon: string; currentPath: string }) {
  const childrenId = useId();
  const activePath = currentPath.replace(/\/$/, '');
  const matchingChild = managementAgentChildren.find(child => activePath === `${managementAgentsPath}/${child.id}`);
  const activeChild = activePath === managementAgentsPath ? managementAgentChildren[0] : matchingChild;
  const [open, setOpen] = useState(Boolean(activeChild));
  const expanded = !collapsed && open;

  useEffect(() => {
    if (activeChild) setOpen(true);
  }, [activeChild]);

  return <div className="mg-nav-branch">
    <Button className="oc-nav-item mg-nav-item" title="Agents" aria-controls={childrenId} aria-expanded={expanded}
      data-active={Boolean(activeChild) || undefined} onClick={() => {
        if (collapsed) onClose();
        setOpen(!expanded);
      }}>
      <Asset src={icon} /><span>Agents</span>
      <Asset src={expanded ? chevronDown : managementChevron} className="mg-chevron" />
    </Button>
    <ul id={childrenId} className="mg-nav-children" role="list" hidden={!expanded}>
      {managementAgentChildren.map((child, index) => <li key={child.id}>
        {index === 0 && <Asset src={agentsBranch} className="mg-nav-track" />}
        <a className={`oc-nav-item mg-nav-child ${buttonVariants()}`} href={`${managementAgentsPath}/${child.id}`}
          aria-current={activeChild === child ? 'page' : undefined} onClick={mobile ? onClose : undefined}>{child.label}</a>
      </li>)}
    </ul>
  </div>;
}

function PrimaryNavigation({ currentPath, mobile, onClose, onNewChat }: Pick<SidebarProps, 'mobile' | 'onClose' | 'onNewChat'> & { currentPath: string }) {
  const navigate = (path: string) => {
    window.location.hash = path;
    if (mobile) onClose();
  };
  const current = (path: string) => currentPath.startsWith(path) ? 'page' as const : undefined;

  return <nav className="oc-primary-nav" aria-label="ONEchat navigation">
    <Button className="oc-nav-item" aria-current={currentPath === '#/onechat' || currentPath === '#/onechat/agent' ? 'page' : undefined} onClick={onNewChat}><Asset src={assets.newChat} /><span>New Chat</span></Button>
    <Button className="oc-nav-item" aria-current={current('#/onechat/courses')} onClick={() => navigate('/onechat/courses')}><Asset src={assets.courses} /><span>Courses</span></Button>
    <Button className="oc-nav-item" aria-current={current('#/onechat/artifacts')} onClick={() => navigate('/onechat/artifacts')}><Asset src={assets.artifacts} /><span>Artifacts</span></Button>
    <Button className="oc-nav-item" aria-current={current('#/onechat/projects')} onClick={() => navigate('/onechat/projects')}><Asset src={assets.projects} /><span>Projects</span></Button>
    <Button className="oc-nav-item" aria-current={current('#/onechat/agents')} onClick={() => navigate('/onechat/agents')}><Asset src={assets.explore} /><span>Explore Agents</span></Button>
  </nav>;
}

export function Asset({ src, className = '' }: { src: string; className?: string }) {
  return <img className={`oc-asset ${className}`} src={src} alt="" draggable={false} />;
}

function ChatsIcon() {
  return <span className="oc-chats-icon" aria-hidden="true">
    <Asset src={assets.chatBack} className="oc-chat-back" />
    <Asset src={assets.chatFront} className="oc-chat-front" />
    <Asset src={assets.chatDots} className="oc-chat-dots" />
  </span>;
}

interface SidebarProps {
  onNewChat: () => void;
  onSelect: (conversation: Conversation) => void;
  onInfo: (info: Info) => void;
  onClose: () => void;
  selectedId?: string;
  getActiveTranscript?: (id: string) => string | undefined;
  mobile?: boolean;
  collapsed?: boolean;
  onNotifications: () => void;
  unreadCount: number;
  notificationsOpen: boolean;
  onSelectAgent: (agent: ChatAgent) => void;
  defaultMode?: SidebarMode;
  management?: boolean;
}

export function SidebarContent({ onNewChat, onSelect, onInfo, onClose, selectedId, getActiveTranscript, mobile, collapsed, onNotifications, unreadCount, notificationsOpen, onSelectAgent, defaultMode = 'chats', management = false }: SidebarProps) {
  const branding = useBranding();
  const [mode, setMode] = useState<SidebarMode>(defaultMode);
  const [archived, setArchived] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => window.location.hash);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sharedHistory, setSharedHistory] = useState(() => management ? [] : readSharedChatHistory());
  const [historyChanges, setHistoryChanges] = useState(readHistoryChanges);
  const [historyDialog, setHistoryDialog] = useState<{ action: 'rename' | 'delete'; id: string; title: string } | null>(null);
  const [historyTitle, setHistoryTitle] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [historyStatus, setHistoryStatus] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [clearStorageOpen, setClearStorageOpen] = useState(false);
  const [clearStorageError, setClearStorageError] = useState('');
  const accountArea = management ? 'management' : 'chats';
  const accountRef = useRef<HTMLElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const accountFirstActionRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const historyTitleRef = useRef<HTMLInputElement>(null);
  const search = query.trim().toLowerCase();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 7);
  const sharedById = new Map(sharedHistory.map(chat => [chat.id, chat]));
  const historyIds = new Set([...historyConversations.keys(), ...sharedById.keys()]);
  const visible = Array.from(historyIds).flatMap(id => {
    const conversation = historyConversations.get(id);
    const shared = sharedById.get(id);
    const change = Object.prototype.hasOwnProperty.call(historyChanges, id) ? historyChanges[id] : undefined;
    const title = change?.title ?? conversation?.title ?? (shared?.prompt.trim().split('\n')[0] || 'Untitled chat');
    const matches = title.toLowerCase().includes(search) || shared?.participants.some(person => (person.name || person.email).toLowerCase().includes(search));
    if (change?.deleted || (change?.archived ?? Boolean(conversation?.archived)) !== archived || !matches) return [];
    const lastActivity = shared?.lastActivity ?? 0;
    let group: typeof historyGroups[number] = conversation?.group ?? 'Older';
    if (lastActivity >= today.getTime()) group = 'Today';
    else if (lastActivity >= weekStart.getTime()) group = 'Previous 7 days';
    else if (lastActivity > 0) group = 'Older';
    const activity = !archived && !change?.activitySeen && selectedId !== id ? conversation?.activity : undefined;
    return [{ id, title, conversation, shared, group, lastActivity, activity }];
  }).sort((first, second) => second.lastActivity - first.lastActivity);
  const groups = historyGroups.map(group => ({
    group,
    items: visible.filter(item => item.group === group),
  })).filter(({ items }) => items.length > 0);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);
  useEffect(() => {
    if (historyDialog?.action === 'rename') historyTitleRef.current?.focus();
  }, [historyDialog]);
  useEffect(() => {
    const syncPath = () => setCurrentPath(window.location.hash);
    window.addEventListener('hashchange', syncPath);
    return () => window.removeEventListener('hashchange', syncPath);
  }, []);
  useEffect(() => {
    if (management) return;
    const refresh = () => setSharedHistory(readSharedChatHistory());
    const refreshChanges = () => setHistoryChanges(readHistoryChanges());
    const refreshFromStorage = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith(chatSharingPrefix)) refresh();
      if (event.key === null || event.key === historyStorageKey) refreshChanges();
    };
    window.addEventListener(chatSharingChangeEvent, refresh);
    window.addEventListener(historyChangeEvent, refreshChanges);
    window.addEventListener('storage', refreshFromStorage);
    return () => {
      window.removeEventListener(chatSharingChangeEvent, refresh);
      window.removeEventListener(historyChangeEvent, refreshChanges);
      window.removeEventListener('storage', refreshFromStorage);
    };
  }, [management]);
  useEffect(() => {
    if (!accountOpen) return;
    accountFirstActionRef.current?.focus();
    const dismissOnOutsideClick = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !accountRef.current?.querySelector('dialog[open]')) {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissOnOutsideClick);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOnOutsideClick);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [accountOpen]);

  const updateHistory = (id: string, change: Parameters<typeof saveHistoryChange>[1], message: string) => {
    try {
      saveHistoryChange(id, change);
      setHistoryStatus(message);
      return true;
    } catch {
      const error = 'Couldn’t update chat history. Check your browser’s storage settings.';
      if (historyDialog) setHistoryError(error);
      else setHistoryStatus(error);
      return false;
    }
  };
  const openHistoryDialog = (action: 'rename' | 'delete', id: string, title: string) => {
    setHistoryTitle(title);
    setHistoryError('');
    setHistoryDialog({ action, id, title });
  };
  const exportHistoryChat = (id: string, title: string, conversation?: Conversation) => {
    const turns = readChatWorkspace(id)?.turns ?? (id === workspaceChatId ? workspaceTurns : conversation ? getSampleConversationTurns(conversation) : []);
    const text = getActiveTranscript?.(id) || formatChatTranscript(turns);
    if (!text) { setHistoryStatus('This conversation is no longer available to export.'); return; }
    const filename = title.replace(/[<>:"/\\|?*]/g, '-').trim() || 'onechat-conversation';
    downloadText(text, `${filename}.txt`);
  };

  const openAccountAction = (title: 'Settings' | 'Account') => {
    setAccountOpen(false);
    if (title === 'Account') { window.location.hash = '/onechat/account'; return; }
    onInfo({ title, message: `${accountArea === 'chats' ? 'Chat' : 'Management'} settings are simulated in this local prototype. No account service is connected.` });
  };
  const clearLocalStorage = () => {
    try {
      const storage = window.localStorage;
      for (let index = storage.length - 1; index >= 0; index--) {
        const key = storage.key(index);
        if (key && /^(n1[.-]|onechat\.)/.test(key)) storage.removeItem(key);
      }
    } catch {
      setClearStorageError('Couldn’t clear local storage. Check your browser’s storage settings and try again.');
      return;
    }
    window.history.replaceState(null, '', '#/onechat');
    window.location.reload();
  };

  return <>
    <Button className="oc-collapse" size="icon" aria-label={mobile ? 'Close navigation' : collapsed ? 'Expand navigation' : 'Collapse navigation'} onClick={onClose}>
      <span className="oc-collapse-disc"><Asset src={assets.collapse} /></span>
    </Button>
    <div className="oc-nav-intro">
    <div className="oc-logo"><img className={branding.sidebarLogo ? 'oc-custom-logo' : undefined} src={branding.sidebarLogo?.dataUrl || assets.logo} alt="Aqua University" width="205.248" height="78.815" /></div>
    {management ? <nav className="mg-nav" aria-label="Management navigation">
      {(['agents', 'admin'] as const).map(group => <div key={group} className="mg-nav-group">
        <h2>{group === 'agents' ? 'Managing Agents' : 'Admin'}</h2>
        {managementItems.filter(item => item.group === group).map(item => item.id === 'agents'
          ? <ManagementAgentsItem key={item.id} icon={item.icon} currentPath={currentPath} collapsed={collapsed} mobile={mobile} onClose={onClose} />
          : <Button key={item.id} className="oc-nav-item mg-nav-item" title={item.label} aria-current={currentPath === `#/onechat/management/${item.id}` || (item.id === 'dashboard' && currentPath === '#/onechat/management') ? 'page' : undefined} onClick={() => { window.location.hash = `/onechat/management/${item.id}`; if (mobile) onClose(); }}><Asset src={item.icon} className={item.id === 'foundry-models' ? 'mg-foundry' : ''} /><span>{item.label}</span>{item.id === 'moderation' && <b className="mg-count" aria-label="12 pending">12</b>}{'hasChildren' in item && item.hasChildren && <Asset src={managementChevron} className="mg-chevron" />}</Button>)}
      </div>)}
    </nav> : <PrimaryNavigation currentPath={currentPath} mobile={mobile} onClose={onClose} onNewChat={onNewChat} />}
    </div>
    {!management && <div className="oc-mode-tabs" data-mode={mode} role="tablist" aria-label="Sidebar content" onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const nextMode = event.key === 'Home' ? 'chats' : event.key === 'End' ? 'agents' : mode === 'chats' ? 'agents' : 'chats';
      setMode(nextMode);
      event.currentTarget.querySelector<HTMLButtonElement>(`#oc-${nextMode}-${mobile ? 'mobile' : 'desktop'}`)?.focus();
    }}>
      <Button id={`oc-chats-${mobile ? 'mobile' : 'desktop'}`} role="tab" tabIndex={mode === 'chats' ? 0 : -1} aria-selected={mode === 'chats'} aria-controls={`oc-panel-${mobile ? 'mobile' : 'desktop'}`} onClick={() => setMode('chats')}><ChatsIcon />Chats</Button>
      <Button id={`oc-agents-${mobile ? 'mobile' : 'desktop'}`} role="tab" tabIndex={mode === 'agents' ? 0 : -1} aria-selected={mode === 'agents'} aria-controls={`oc-panel-${mobile ? 'mobile' : 'desktop'}`} onClick={() => setMode('agents')}><Asset src={assets.bot} />Agents</Button>
    </div>}
    {!management && <section className={`oc-history ${mode === 'agents' ? 'oc-history--agents' : ''}`} id={`oc-panel-${mobile ? 'mobile' : 'desktop'}`} role="tabpanel" aria-labelledby={`oc-${mode}-${mobile ? 'mobile' : 'desktop'}`}>
      <div className="oc-history-body">
        {mode === 'chats' ? <>
          <div className="oc-history-search">
            {searchOpen ? <Input unstyled ref={searchRef} aria-label="Search conversations" placeholder="Search conversations" value={query} onChange={event => setQuery(event.target.value)} /> : <h2 className="oc-section-label">{archived ? 'Archived' : groups[0]?.group ?? 'History'}</h2>}
            <Button ref={searchButtonRef} size="icon" aria-expanded={searchOpen} aria-label={searchOpen ? 'Close conversation search' : 'Search conversations'} onClick={() => { setSearchOpen(!searchOpen); setQuery(''); }}>
              {searchOpen ? <X size={18} /> : <Asset src={assets.search} />}
            </Button>
          </div>
          {groups.map(({ group, items }, index) => <div className="oc-history-group" key={group}>
            {!archived && (index > 0 || searchOpen) && <h2 className="oc-section-label">{group}</h2>}
            <ul>{items.map(chat => {
              const names = chat.shared?.participants.slice(0, 2).map(person => person.name?.split(/\s+/)[0] || person.email.split('@')[0]).join(', ');
              const remaining = (chat.shared?.participants.length ?? 0) - 2;
              return <li key={chat.id} className="oc-history-row">
                <Button className={`oc-history-item${chat.shared ? ' oc-shared-history-item' : ''}`} title={chat.title} aria-current={selectedId === chat.id ? 'true' : undefined}
                  data-unread={chat.activity ? true : undefined} aria-description={chat.activity}
                  onClick={() => {
                    if (chat.activity) {
                      try { saveHistoryChange(chat.id, { activitySeen: true }); }
                      catch { setHistoryChanges(changes => ({ ...changes, [chat.id]: { ...changes[chat.id], activitySeen: true } })); }
                    }
                    if (!chat.shared) { if (chat.conversation) onSelect({ ...chat.conversation, title: chat.title }); return; }
                    if (mobile) onClose();
                    if (selectedId !== chat.id) window.location.hash = chat.id === workspaceChatId ? workspaceChatHash : `/onechat/chat/${encodeURIComponent(chat.id)}`;
                  }}>
                  {chat.shared ? <><span className="oc-shared-history-text">
                    <span>{chat.title}</span>
                    <span>{names}{remaining > 0 && <span aria-hidden="true"> +{remaining}</span>}{remaining > 0 && <span className="oc-sr-only"> and {remaining} more</span>}</span>
                  </span>
                  <UsersGroup size={16} /></> : chat.title}
                </Button>
                <HistoryMenu title={chat.title} archived={archived}
                  onRename={() => openHistoryDialog('rename', chat.id, chat.title)}
                  onMove={() => {
                    if (updateHistory(chat.id, { archived: !archived }, archived ? 'Chat restored to history.' : 'Chat archived.')) {
                      requestAnimationFrame(() => searchButtonRef.current?.focus());
                    }
                  }}
                  onDelete={() => openHistoryDialog('delete', chat.id, chat.title)}
                  onExport={() => exportHistoryChat(chat.id, chat.title, chat.conversation)} />
              </li>;
            })}</ul>
          </div>)}
          {!visible.length && <p className="oc-empty">No conversations found. Try another search.</p>}
        </> : <AgentNavigation onSelect={onSelectAgent} />}
      </div>
      {mode === 'chats' && <div className="oc-history-tabs" role="group" aria-label="Conversation collection">
        <Button aria-pressed={!archived} onClick={() => setArchived(false)}>{!archived && <Asset src={assets.historyTab} />}<span>History</span></Button>
        <Button aria-pressed={archived} onClick={() => setArchived(true)}>{archived && <Asset src={assets.historyTab} />}<span>Archived</span></Button>
      </div>}
    </section>}
    <span className="oc-sr-only" role="status">{historyStatus}</span>
    {historyDialog?.action === 'rename' && <Dialog title="Rename chat" className="oc-history-dialog" onClose={() => setHistoryDialog(null)}>{close =>
      <form onSubmit={event => {
        event.preventDefault();
        const title = historyTitle.trim();
        if (!title) { setHistoryError('Enter a chat title.'); return; }
        if (updateHistory(historyDialog.id, { title }, 'Chat renamed.')) {
          setHistoryDialog(null);
          requestAnimationFrame(() => { if (!title.toLowerCase().includes(search)) searchRef.current?.focus(); });
        }
      }}>
        <Input ref={historyTitleRef} label="Chat title" maxLength={120} value={historyTitle} onFocus={event => event.currentTarget.select()}
          onChange={event => { setHistoryTitle(event.target.value); setHistoryError(''); }} />
        {historyError && <p role="alert">{historyError}</p>}
        <div className="oc-dialog-actions"><Button variant="outline" onClick={close}>Cancel</Button><Button type="submit" variant="default">Save</Button></div>
      </form>
    }</Dialog>}
    {historyDialog?.action === 'delete' && <Dialog title="Delete chat?" confirmation onClose={() => setHistoryDialog(null)}>{close => <>
      <p>“{historyDialog.title}” will be removed from your chat history.</p>
      {historyError && <p role="alert">{historyError}</p>}
      <div className="oc-dialog-actions"><Button variant="outline" onClick={close}>Cancel</Button>
        <Button variant="destructive" onClick={() => {
          if (!updateHistory(historyDialog.id, { deleted: true }, 'Chat deleted from history.')) return;
          setHistoryDialog(null);
          if (historyDialog.id === selectedId) onNewChat();
          else requestAnimationFrame(() => searchButtonRef.current?.focus());
        }}>Delete</Button></div>
    </>}</Dialog>}
    <footer className="oc-account" ref={accountRef}>
      {accountOpen && <div className="oc-user-panel" id={`oc-user-panel-${mobile ? 'mobile' : 'desktop'}`} role="group" aria-label="User account" data-node-id="27275:13389">
        <div className="oc-user-panel-paper" aria-hidden="true">
          <div className="oc-user-panel-surface" />
          <span className="oc-user-panel-red"><img src={accountPanelRed} alt="" /></span>
          <span className="oc-user-panel-cyan"><img src={accountPanelCyan} alt="" /></span>
          <img className="oc-user-panel-tail" src={accountPanelTail} alt="" width="24" height="6" />
        </div>
        <div className="oc-user-panel-content">
          <div className="oc-user-panel-identity"><span>Daniel Wang</span><span>dwang@gocloudforce.com</span></div>
          <div className="oc-user-panel-switch" role="group" aria-label="Account area">
            <Button ref={accountFirstActionRef} aria-pressed={accountArea === 'chats'} onClick={() => { setAccountOpen(false); window.location.hash = '/onechat'; }}>Chats</Button>
            <Button aria-pressed={accountArea === 'management'} onClick={() => { setAccountOpen(false); window.location.hash = '/onechat/management/dashboard'; }}>Management</Button>
          </div>
          <div className="oc-user-panel-actions">
            <Button onClick={() => openAccountAction('Settings')}>Settings</Button>
            <Button onClick={() => openAccountAction('Account')}>Account</Button>
            <Button onClick={() => { setAccountOpen(false); window.location.hash = '/onechat/ui-library'; }}>UI Library</Button>
            <Button aria-haspopup="dialog" onClick={() => {
              setClearStorageError('');
              setClearStorageOpen(true);
            }}>Clear local storage</Button>
            <Button aria-label="Logout (return to demo login)" onClick={() => { setAccountOpen(false); window.location.hash = '/login'; }}>Logout</Button>
          </div>
        </div>
      </div>}
      {clearStorageOpen && <Dialog title="Clear local storage?" confirmation onClose={() => setClearStorageOpen(false)}>{close => <>
        <p>This removes ONEchat data saved in this browser, including projects, courses, shared chats, and preferences. You’ll return to the ONEchat home screen. This can’t be undone.</p>
        <Feedback message={clearStorageError} tone="error" />
        <div className="oc-dialog-actions">
          <Button autoFocus variant="outline" onClick={close}>Cancel</Button>
          <Button variant="destructive" onClick={clearLocalStorage}>Clear local storage</Button>
        </div>
      </>}</Dialog>}
      <Button ref={accountButtonRef} className="oc-account-button" aria-label="Daniel Wang, user account" aria-expanded={accountOpen} aria-controls={accountOpen ? `oc-user-panel-${mobile ? 'mobile' : 'desktop'}` : undefined} onClick={() => setAccountOpen(value => !value)}><UserAvatar initials="DW" /><span>Daniel Wang</span></Button>
      <Button size="icon" aria-label={`Notifications, ${unreadCount} unread`} aria-haspopup="dialog" aria-expanded={notificationsOpen} onClick={onNotifications}><Badge count={unreadCount}><Asset src={assets.bell} /></Badge></Button>
    </footer>
  </>;
}

export function BudgetIndicator({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  return <div className={`oc-budget${compactOnMobile ? ' oc-budget-responsive' : ''}`} role="meter" aria-label="Budget indicator" aria-valuemin={0} aria-valuemax={100} aria-valuenow={68} title="Budget indicator: 68%">
    <Asset src={assets.budgetTrack} className="oc-budget-track" />
    <Asset src={assets.budgetProgress} className="oc-budget-progress" />
    <span>68%</span>
    {compactOnMobile && <Asset src={compactBudget} className="oc-budget-compact" />}
  </div>;
}

