import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog } from '../../components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '../../components/ui/dropdown-menu';
import { Input } from '../../components/ui/input';
import closeIcon from '../../assets/notifications/close.svg';
import userIcon from '../../assets/projects/share/user.svg';
import lockIcon from '../../assets/onechat/artifact-share/lock.svg';
import chevron from '../../assets/onechat/artifact-share/select-chevron.svg';
import copyIcon from '../../assets/onechat/artifact-share/copy.svg';
import infoIcon from '../../assets/ui-library/messages/info.svg';
import popOutIcon from '../../assets/onechat/collaboration/pop-out.svg';
import { resolveParticipant, type ChatParticipant, type ChatRole } from './collaboration-data';
import '../projects/project-share.css';

const roles: Record<ChatRole, string> = { 'view-only': 'View-only', collaborator: 'Collaborator' };

interface ShareChatDialogProps {
  chatId: string;
  participants: ChatParticipant[];
  onSave: (next: ChatParticipant[]) => void;
  onClose: () => void;
}

export function ShareChatDialog({ chatId, participants, onSave, onClose }: ShareChatDialogProps) {
  const [draft, setDraft] = useState(participants);
  const [recipient, setRecipient] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [menuContainer, setMenuContainer] = useState<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const id = useId();
  const pending = draft.some(person => !participants.some(existing => existing.email === person.email));
  const changed = draft.length !== participants.length || draft.some((person, index) =>
    person.email !== participants[index]?.email || person.role !== participants[index]?.role);
  const managing = participants.length > 0;
  const url = new URL(`#/onechat/chat/${encodeURIComponent(chatId)}`, window.location.href).href;

  const add = (event: FormEvent) => {
    event.preventDefault();
    const next = [...draft];
    for (const value of recipient.split(',').map(value => value.trim()).filter(Boolean)) {
      const person = resolveParticipant(value);
      if (!person) { setError('Enter a recognised name or a valid email address.'); return; }
      if (next.some(existing => existing.email === person.email)) { setError('This person is already on the participant list.'); return; }
      next.push(person);
    }
    if (next.length === draft.length) { setError('Enter a name or email address.'); return; }
    setDraft(next);
    setRecipient('');
    setError('');
    input.current?.focus();
  };

  const save = (close: () => void) => {
    try {
      if (changed) onSave(draft);
      close();
    } catch {
      setError('Couldn’t save access. Try again.');
    }
  };

  const copy = async () => {
    setStatus('');
    try {
      await navigator.clipboard.writeText(url);
      setError('');
      setStatus('Link copied.');
    } catch {
      setError('Couldn’t copy automatically. Copy the selected link.');
      linkInput.current?.focus();
      linkInput.current?.select();
    }
  };

  return <Dialog title={managing && !pending ? 'Manage Collaborators' : 'Invite Collaborators'} closeIcon={<img src={closeIcon} alt="" />}
    className="pj-dialog pj-share-dialog oc-collaborators-dialog" onClose={onClose}>
    {close => <>
      <div className="pj-share-body" ref={setMenuContainer}>
        <form className="pj-share-add" onSubmit={add}>
          <label className="oc-sr-only" htmlFor={id + '-recipient'}>Names or email addresses</label>
          <Input id={id + '-recipient'} ref={input} controlSize="small" placeholder="Enter names or email addresses" value={recipient}
            aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : undefined} autoComplete="off" maxLength={1000} onChange={event => { setRecipient(event.target.value); setError(''); }} />
          <Button size="medium" type="submit" className="pj-share-add-button" disabled={!recipient.trim()}>Add</Button>
        </form>
        <section aria-labelledby={id + '-access'}>
          <h3 id={id + '-access'}>General access</h3>
          <div className="pj-share-row pj-share-row--owner"><span className="pj-share-lock"><img src={lockIcon} alt="" /></span>
            <div><p>Restricted</p><p>Only invited people can join this conversation.</p></div>
          </div>
        </section>
        <section aria-labelledby={id + '-people'}>
          <h3 id={id + '-people'}>Participants</h3>
          <ul className="pj-share-people">
            <li className="pj-share-row oc-collaborators-owner">
              <span className="pj-share-avatar pj-share-avatar--owner"><img src={userIcon} alt="" /></span><p>You</p><span className="pj-share-owner-role">Owner</span>
            </li>
            {draft.map(person => {
              const name = person.name || person.email;
              const initials = person.name ? person.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('') : person.email[0];
              return <li className="pj-share-row" key={person.email}>
                <span className="pj-share-avatar" aria-hidden="true">{initials.toUpperCase()}</span>
                <div><p>{name}</p>{person.name && <p>{person.email}</p>}</div>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="oc-collaborators-role" aria-label={`Access for ${name}, ${roles[person.role]}`}>{roles[person.role]}<img src={chevron} alt="" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="oc-card-actions-menu oc-collaborators-menu" container={menuContainer} align="end" sideOffset={4}>
                    <DropdownMenuGroup>
                      {(['view-only', 'collaborator'] as const).map(role => <DropdownMenuItem key={role} className="ui-button"
                        onSelect={() => setDraft(current => current.map(item => item.email === person.email ? { ...item, role } : item))}>{roles[role]}</DropdownMenuItem>)}
                      <DropdownMenuItem className="ui-button oc-remove-access" onSelect={() => {
                        setDraft(current => current.filter(item => item.email !== person.email));
                        requestAnimationFrame(() => input.current?.focus());
                      }}>Remove access</DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>;
            })}
          </ul>
        </section>
        {pending && <p className="oc-collaborators-notice"><img src={infoIcon} alt="" />The invitees will be able to read the entire conversation including earlier messages.</p>}
        {managing && !pending && draft.length > 0 && <section className="oc-collaborators-link" aria-labelledby={id + '-link'}>
          <h3 id={id + '-link'}>Invitation link</h3>
          <div>
            <Input ref={linkInput} aria-label="Invitation link" controlSize="small" value={url} title={url} readOnly />
            <a className="ui-button ui-button--size-icon" href={url} target="_blank" rel="noreferrer" aria-label="Open invitation link (new tab)"><img src={popOutIcon} alt="" /></a>
            <Button size="medium" className="oc-collaborators-copy" onClick={copy}><img src={copyIcon} alt="" />{status ? 'Copied' : 'Copy'}</Button>
          </div>
        </section>}
        <span role="status" className="oc-sr-only">{status}</span>
        {error && <p id={id + '-error'} className="pj-share-error" role="alert">{error}</p>}
      </div>
      <footer className="pj-share-footer">
        {pending && <Button variant="outline" size="medium" onClick={close}>Cancel</Button>}
        <Button variant="default" size="medium" onClick={() => save(close)}>{pending ? 'Send invitations' : managing ? 'Done' : 'Close'}</Button>
      </footer>
    </>}
  </Dialog>;
}
