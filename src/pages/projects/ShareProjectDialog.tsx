import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { NativeSelect } from '../../components/ui/native-select';
import closeIcon from '../../assets/notifications/close.svg';
import lockIcon from '../../assets/onechat/artifact-share/lock.svg';
import selectChevron from '../../assets/onechat/artifact-share/select-chevron.svg';
import linkIcon from '../../assets/projects/share/link.svg';
import userIcon from '../../assets/projects/share/user.svg';
import { projectUrl, type Project, type ProjectMember } from './project-data';
import './project-share.css';

const contacts = [
  { name: 'John Smith', email: 'john.smith@university.com' },
  { name: 'Cindy Lim', email: 'cindy.lim@university.com' },
];

function resolveRecipient(value: string): ProjectMember | null {
  const lookup = value.toLowerCase();
  const contact = contacts.find(person => person.name.toLowerCase() === lookup || person.email === lookup);
  if (contact) return { ...contact, role: 'chat-only' };
  if (!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(value)) return null;
  return { name: '', email: lookup, role: 'chat-only' };
}

interface ShareProjectDialogProps {
  project: Project;
  onSave: (members: ProjectMember[]) => Promise<void>;
  onClose: () => void;
}

export function ShareProjectDialog({ project, onSave, onClose }: ShareProjectDialogProps) {
  const initialMembers = project.members ?? [];
  const [members, setMembers] = useState(initialMembers);
  const [recipients, setRecipients] = useState('');
  const [recipientError, setRecipientError] = useState('');
  const [actionError, setActionError] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const linkField = useRef<HTMLInputElement>(null);
  const link = new URL(projectUrl(project.id), window.location.href).href;
  const managing = members.length > 0 || initialMembers.length > 0;
  const needsSave = members.length !== initialMembers.length ||
    members.some((member, index) => member.email !== initialMembers[index]?.email || member.role !== initialMembers[index]?.role);

  const addRecipients = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entries = recipients.split(',').map(entry => entry.trim()).filter(Boolean);
    const next = [...members];
    for (const entry of entries) {
      const person = resolveRecipient(entry);
      if (!person) {
        setRecipientError('Enter a recognised name or a valid email address.');
        input.current?.focus();
        return;
      }
      if (next.some(member => member.email.toLowerCase() === person.email)) {
        setRecipientError(`${person.name || person.email} is already on the access list.`);
        input.current?.focus();
        return;
      }
      next.push(person);
    }
    if (!entries.length) {
      setRecipientError('Enter a name or email address.');
      input.current?.focus();
      return;
    }
    setMembers(next);
    setRecipients('');
    setRecipientError('');
    setStatus(entries.length === 1 ? 'Person added to the access list.' : `${entries.length} people added to the access list.`);
    input.current?.focus();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setActionError('');
      setShowLink(false);
      setStatus('Link copied.');
    } catch {
      setActionError('Couldn’t copy automatically. Copy the selected link.');
      setShowLink(true);
      requestAnimationFrame(() => {
        linkField.current?.focus();
        linkField.current?.select();
      });
    }
  };

  const save = async (close: () => void) => {
    if (!needsSave) {
      close();
      return;
    }
    setSaving(true);
    setActionError('');
    try {
      await onSave(members);
    } catch {
      setActionError('Couldn’t save project access. Try again.');
      setSaving(false);
    }
  };

  return <Dialog title="Share project" closeIcon={<img src={closeIcon} alt="" />} className={`pj-dialog pj-share-dialog${managing ? ' pj-share-dialog--manage' : ''}`} onClose={onClose}>
    {close => <>
      <div className="pj-share-body">
        <form className="pj-share-add" onSubmit={addRecipients} noValidate>
          <label className="oc-sr-only" htmlFor={id + '-people'}>Names or email addresses</label>
          <Input ref={input} id={id + '-people'} list={id + '-contacts'} controlSize="small" autoComplete="off" maxLength={1000}
            placeholder="Enter names or email addresses" value={recipients} aria-invalid={Boolean(recipientError)}
            aria-describedby={recipientError ? id + '-recipient-error' : undefined}
            onChange={event => { setRecipients(event.target.value); setRecipientError(''); setStatus(''); }} />
          <datalist id={id + '-contacts'}>
            {contacts.filter(contact => !members.some(member => member.email === contact.email))
              .map(contact => <option key={contact.email} value={contact.email} label={contact.name} />)}
          </datalist>
          <Button type="submit" size="medium" className="pj-share-add-button" disabled={!recipients.trim() || saving}>Add</Button>
          {recipientError && <p id={id + '-recipient-error'} className="pj-share-error" role="alert">{recipientError}</p>}
        </form>

        <section aria-labelledby={id + '-access'}>
          <h3 id={id + '-access'}>General access</h3>
          <div className="pj-share-row pj-share-row--owner">
            <span className="pj-share-lock"><img src={lockIcon} alt="" /></span>
            <div><p>Restricted</p><p>Only people with access can open this project.</p></div>
          </div>
        </section>

        <section aria-labelledby={id + '-roster'}>
          <h3 id={id + '-roster'}>People with access</h3>
          <ul className="pj-share-people">
            <li className="pj-share-row pj-share-row--owner">
              <span className="pj-share-avatar pj-share-avatar--owner"><img src={userIcon} alt="" /></span>
              <div><p>You</p><p>Project owner</p></div>
              <span className="pj-share-owner-role">Owner</span>
            </li>
            {members.map(member => {
              const label = member.name || member.email;
              const initials = member.name ? member.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('') : member.email.slice(0, 1);
              return <li className="pj-share-row" key={member.email}>
                <span className="pj-share-avatar" aria-hidden="true">{initials.toUpperCase()}</span>
                <div><p>{label}</p>{member.name && <p>{member.email}</p>}</div>
                <span className="pj-share-role">
                  <NativeSelect controlSize="small" aria-label={`Access for ${label}`} value={member.role} disabled={saving}
                    chevron={<img src={selectChevron} alt="" />}
                    onChange={event => {
                      const role = event.target.value;
                      if (role === 'remove') {
                        setMembers(current => current.filter(person => person.email !== member.email));
                        setStatus(`${label} removed from the access list.`);
                        input.current?.focus();
                      } else if (role === 'chat-only' || role === 'edit') {
                        setMembers(current => current.map(person => person.email === member.email ? { ...person, role } : person));
                        setStatus('');
                      }
                    }}>
                    <option value="chat-only">Chat-only</option>
                    <option value="edit">Edit</option>
                    <option value="remove">Remove access</option>
                  </NativeSelect>
                </span>
              </li>;
            })}
          </ul>
        </section>

        <span className="oc-sr-only" role="status">{status}</span>
        {actionError && <p className="pj-share-error" role="alert">{actionError}</p>}
        {showLink && <Input ref={linkField} aria-label="Project link" controlSize="small" value={link} readOnly />}
      </div>
      <footer className="pj-share-footer">
        {members.length > 0 && <Button variant="outline" size="medium" className="pj-share-copy" onClick={copyLink}><img src={linkIcon} alt="" />{status === 'Link copied.' ? 'Copied' : 'Copy link'}</Button>}
        <Button variant="default" size="medium" className="pj-share-save" disabled={saving} onClick={() => { void save(close); }}>
          {saving ? 'Saving…' : managing ? 'Save' : 'Done'}
        </Button>
      </footer>
    </>}
  </Dialog>;
}
