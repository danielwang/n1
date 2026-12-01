import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { SplitButton } from '../../components/ui/split-button';
import { Chip } from '../../components/ui/chip';
import { Dialog } from '../../components/ui/dialog';
import { Feedback } from '../../components/ui/feedback';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { Info, Pencil, Trash2 } from '../../components/ui/solar-icons';
import { Switch } from '../../components/ui/switch';
import { Textarea } from '../../components/ui/textarea';
import { loadMemory, parseMemory, saveMemory, type MemoryEntry, type PersonalMemory } from './memory-data';
import './memory.css';

type MemoryAction = { type: 'summary' | 'clear' }
  | { type: 'edit' | 'remove'; entry: MemoryEntry }
  | { type: 'import'; memory: PersonalMemory };

function MemoryHeading({ id, title, help }: { id: string; title: string; help: string }) {
  return <div className="memory-heading">
    <h3 id={id}>{title}</h3>
    <Popover>
      <PopoverTrigger asChild><Button size="icon" aria-label={`About ${title.toLowerCase()}`}><Info size={16} aria-hidden="true" /></Button></PopoverTrigger>
      <PopoverContent className="memory-help-popover">{help}</PopoverContent>
    </Popover>
  </div>;
}

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' });

export function MemoryPage() {
  const [memory, setMemory] = useState(loadMemory);
  const [action, setAction] = useState<MemoryAction | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const editor = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [importing, setImporting] = useState(false);

  function open(next: MemoryAction, text = '') {
    setAction(next);
    setDraft(text);
    setError('');
    setStatus('');
    if (next.type === 'summary' || next.type === 'edit') requestAnimationFrame(() => editor.current?.focus());
  }

  function commit(next: PersonalMemory, message: string) {
    try {
      saveMemory(next);
      setMemory(next);
      setStatus(message);
      setAction(null);
      setError('');
      return true;
    } catch {
      setError('Could not save your memory changes. Try again.');
      return false;
    }
  }

  function apply(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!action) return;
    const current = loadMemory();
    const detail = draft.trim();
    if (action.type === 'summary') {
      commit({ ...current, summary: detail }, 'Profile summary updated.');
    } else if (action.type === 'edit') {
      if (!detail) { setError('Enter the detail you want to keep.'); editor.current?.focus(); return; }
      commit({ ...current, entries: current.entries.map(entry => entry.id === action.entry.id ? { ...entry, detail } : entry) }, 'Memory updated.');
    } else if (action.type === 'remove') {
      const entries = current.entries.filter(entry => entry.id !== action.entry.id);
      if (commit({ ...current, entries }, 'Memory removed.')) requestAnimationFrame(() => heading.current?.focus());
    } else if (action.type === 'clear') {
      if (commit({ ...current, summary: '', entries: [] }, 'Memory cleared.')) requestAnimationFrame(() => menuTrigger.current?.focus());
    } else if (action.type === 'import') {
      if (commit({ ...current, summary: action.memory.summary, entries: action.memory.entries }, 'Memory imported.')) {
        requestAnimationFrame(() => menuTrigger.current?.focus());
      }
    }
  }

  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(loadMemory(), null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'n1-memory.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Memory data exported.');
    setError('');
  }

  async function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setImporting(true);
    setError('');
    setStatus('');
    try {
      const imported = parseMemory(JSON.parse(await file.text()));
      if (!imported) throw new Error('Invalid memory data');
      open({ type: 'import', memory: imported });
    } catch {
      setError('Choose a valid JSON file exported from Memory.');
    } finally {
      setImporting(false);
    }
  }

  const groups = [
    { id: 'memory-details', title: 'Saved memories', help: 'Details and activities saved from individual chats.', entries: memory.entries.filter(entry => entry.date !== undefined) },
    { id: 'memory-context', title: 'Conversational Context & Episodes', help: 'Preferences and recurring topics that provide context across chats.', entries: memory.entries.filter(entry => entry.category !== undefined) },
  ];
  const editing = action?.type === 'summary' || action?.type === 'edit';

  return <div className="memory-page">
    <header className="memory-top">
      <div className="ua-heading">
        <h2 id="memory-heading" ref={heading} tabIndex={-1}>Memory</h2>
        <p>AI can remember useful details from your chats to personalise future responses.</p>
      </div>
      <SplitButton label="Export Data" onClick={exportData} menuLabel="Memory actions"
        triggerLabel="More memory actions" triggerRef={menuTrigger} actions={[
          { label: 'Import memory', disabled: importing, onSelect: () => fileInput.current?.click() },
          {
            label: 'Clear all memory',
            destructive: true,
            disabled: !memory.summary && !memory.entries.length,
            onSelect: () => requestAnimationFrame(() => open({ type: 'clear' })),
          },
        ]} />
      <input type="file" ref={fileInput} accept=".json,application/json" aria-label="Import memory file" hidden onChange={importData} />
    </header>
    {!action && error && <Feedback tone="error" message={error} onDismiss={() => setError('')} />}
    <section className="memory-generation" aria-labelledby="memory-generation-label">
      <div>
        <h3 id="memory-generation-label">Generate Memory From Chats</h3>
        <p id="memory-generation-description">Allow AI to generate memory from your chats.</p>
      </div>
      <Switch tone="dark" checked={memory.generateFromChats} aria-labelledby="memory-generation-label"
        aria-describedby="memory-generation-description" onCheckedChange={generateFromChats => {
          setStatus('');
          commit({ ...loadMemory(), generateFromChats }, generateFromChats ? 'Memory generation enabled.' : 'Memory generation turned off.');
        }} />
    </section>
    <section aria-labelledby="memory-summary">
      <MemoryHeading id="memory-summary" title="Your Profile Summary" help="An overview of your interests and preferences. Edit it to correct details or remove anything you’d rather leave out." />
      <div className="memory-summary">
        <p>{memory.summary || 'No profile summary.'}</p>
        <Button size="icon" aria-label="Edit profile summary" onClick={() => open({ type: 'summary' }, memory.summary)}><Pencil size={20} aria-hidden="true" /></Button>
      </div>
    </section>
    {groups.map(group => <section key={group.id} aria-labelledby={group.id}>
      <MemoryHeading id={group.id} title={group.title} help={group.help} />
      {group.entries.length ? <ul className="memory-list">
        {group.entries.map(entry => <li className="memory-row" key={entry.id}>
          <button className="memory-row-detail" aria-label={`Edit ${entry.title}: ${entry.detail}`} onClick={() => open({ type: 'edit', entry }, entry.detail)}>{entry.detail}</button>
          <div className="memory-row-meta">
            {entry.date !== undefined ? <time dateTime={entry.date}>{dateFormat.format(new Date(entry.date))}</time> : <Chip size="small" label={entry.category} />}
            <Button className="memory-row-remove" size="icon" aria-label={`Remove ${entry.title}`} onClick={() => open({ type: 'remove', entry })}><Trash2 size={18} aria-hidden="true" /></Button>
          </div>
        </li>)}
      </ul> : <p className="memory-empty">No {group.id === 'memory-details' ? 'saved memories' : 'saved conversation context'}.</p>}
    </section>)}
    {editing && <Dialog title={action.type === 'summary' ? 'Edit profile summary' : 'Edit memory'} size="medium" onClose={() => { setAction(null); setError(''); }}>
      {close => <form className="memory-edit" onSubmit={apply}>
        <label htmlFor="memory-draft">{action.type === 'edit' ? action.entry.title : 'Profile summary'}</label>
        <Textarea id="memory-draft" ref={editor} value={draft} rows={5} aria-describedby={error ? 'memory-action-error' : undefined}
          onChange={event => { setDraft(event.target.value); setError(''); }} />
        {error && <Feedback id="memory-action-error" tone="error" message={error} />}
        <div className="oc-dialog-actions"><Button variant="outline" onClick={close}>Cancel</Button><Button variant="default" type="submit">Save changes</Button></div>
      </form>}
    </Dialog>}
    {(action?.type === 'remove' || action?.type === 'clear' || action?.type === 'import') && <Dialog confirmation
      title={action.type === 'remove' ? 'Remove memory?' : action.type === 'clear' ? 'Clear all memory?' : 'Import memory?'}
      onClose={() => { setAction(null); setError(''); }}>
      {close => <>
        <p>{action.type === 'remove' ? `“${action.entry.title}” will be removed from your saved memories.`
          : action.type === 'clear' ? 'This will remove your profile summary, saved memories, and conversation context. Your chat history will stay available.'
          : 'Importing this file will replace your profile summary, saved memories, and conversation context.'}</p>
        {error && <Feedback tone="error" message={error} />}
        <div className="oc-dialog-actions">
          <Button variant="outline" onClick={close}>Cancel</Button>
          <Button variant={action.type === 'import' ? 'default' : 'destructive'} onClick={() => apply()}>
            {action.type === 'remove' ? 'Remove memory' : action.type === 'clear' ? 'Clear all memory' : 'Import memory'}
          </Button>
        </div>
      </>}
    </Dialog>}
    <Feedback message={status} tone="success" toast onDismiss={() => setStatus('')} />
  </div>;
}
