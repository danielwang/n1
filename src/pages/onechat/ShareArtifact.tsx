import { useId, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { Dialog } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';
import { NativeSelect } from '../../components/ui/native-select';
import closeIcon from '../../assets/notifications/close.svg';
import checkIcon from '../../assets/onechat/artifact-share/check.svg';
import checkedIcon from '../../assets/onechat/artifact-share/checked.svg';
import copyIcon from '../../assets/onechat/artifact-share/copy.svg';
import globeIcon from '../../assets/onechat/artifact-share/globe.svg';
import lockIcon from '../../assets/onechat/artifact-share/lock.svg';
import popOutIcon from '../../assets/onechat/artifact-share/pop-out.svg';
import selectChevron from '../../assets/onechat/artifact-share/select-chevron.svg';
import smallChevron from '../../assets/onechat/artifact-share/small-chevron.svg';
import { interactiveArtifact } from './artifact-data';
import { linkExpirationOptions, readArtifactShare, removeArtifactShare, writeArtifactShare, type LinkExpiration } from './artifact-share-data';
import './artifact-share.css';

export function ShareArtifact({ artifactId, title, onClose }: { artifactId: string; title: string; onClose: () => void }) {
  const [link, setLink] = useState(() => readArtifactShare(artifactId));
  const [access, setAccess] = useState<'private' | 'link'>(() => link ? 'link' : 'private');
  const [days, setDays] = useState<LinkExpiration>(() => link?.days ?? 180);
  const [allowComments, setAllowComments] = useState(() => link?.allowComments ?? false);
  const [showSource, setShowSource] = useState(() => link?.showSource ?? false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const linkInput = useRef<HTMLInputElement>(null);
  const accessInput = useRef<HTMLSelectElement>(null);
  const saveButton = useRef<HTMLButtonElement>(null);
  const fieldId = useId();
  const linkAccess = access === 'link';
  const state = !linkAccess ? 'private' : link ? 'manage' : 'configure';
  const shareUrl = link && new URL(`#/onechat/artifacts/shared/${artifactId}/${link.token}`, window.location.href).href;

  const save = (close: () => void) => {
    try {
      setLink(writeArtifactShare(artifactId, { days, showSource, allowComments }));
      setError('');
      if (link) {
        close();
      } else {
        setStatus('Share link created.');
        requestAnimationFrame(() => saveButton.current?.focus());
      }
    } catch {
      setError('Couldn’t save sharing settings in this browser.');
    }
  };

  const stopSharing = () => {
    try {
      removeArtifactShare(artifactId);
      setLink(null);
      setAccess('private');
      setDays(180);
      setAllowComments(false);
      setShowSource(false);
      setError('');
      setStatus('Sharing stopped.');
      requestAnimationFrame(() => accessInput.current?.focus());
    } catch {
      setError('Couldn’t stop sharing. Try again.');
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setError('');
      setStatus('Link copied.');
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setError('Couldn’t copy automatically. Copy the selected link.');
    }
  };

  return <Dialog title="Share artifact" closeIcon={<img src={closeIcon} alt="" />} className={`af-sharing-dialog af-sharing-dialog--${state}`} onClose={onClose}>
    {close => <>
      <div className="af-sharing-body">
        <section className="af-sharing-section" aria-labelledby={fieldId + '-access'}>
          <h3 id={fieldId + '-access'}>General access</h3>
          <div className="af-sharing-access">
            <span className="af-sharing-access-icon"><img src={linkAccess ? globeIcon : lockIcon} alt="" /></span>
            <div className="af-sharing-audience">
              <span className="af-sharing-access-select" data-access={access}>
                <NativeSelect unstyled ref={accessInput} aria-label="General access" value={access} onChange={event => {
                  setAccess(event.target.value === 'link' ? 'link' : 'private');
                  setError('');
                  setStatus('');
                }}>
                  <option value="private">Only you</option>
                  <option value="link">Anyone with the link</option>
                </NativeSelect>
                <img src={smallChevron} alt="" />
              </span>
              <p>{linkAccess ? 'Anyone with the link can view this artifact after sign in.' : 'Only you can access this artifact.'}</p>
            </div>
            {link && linkAccess && <span className="af-sharing-enabled"><img src={checkIcon} alt="" />Sharing</span>}
          </div>
          {link && !linkAccess && <p className="af-sharing-message">Stop sharing to disable the existing link.</p>}
        </section>

        {linkAccess && <section className="af-sharing-section af-sharing-settings" aria-label="Link settings">
          <label htmlFor={fieldId + '-expiration'}>Link expiration</label>
          <NativeSelect id={fieldId + '-expiration'} value={days} chevron={<img className="af-sharing-expiration-chevron" src={selectChevron} alt="" />} onChange={event => {
            const selected = linkExpirationOptions.find(option => String(option) === event.target.value);
            if (selected) setDays(selected);
            setStatus('');
          }}>
            {linkExpirationOptions.map(option => <option key={option} value={option}>{option} days</option>)}
          </NativeSelect>
          <div className="af-sharing-permissions">
            <div>
              <Checkbox id={fieldId + '-comments'} checkedIcon={checkedIcon} checked={allowComments} onCheckedChange={value => setAllowComments(value === true)} />
              <label htmlFor={fieldId + '-comments'}>Allow comments</label>
            </div>
            {artifactId === interactiveArtifact.id && <div>
              <Checkbox id={fieldId + '-source'} checkedIcon={checkedIcon} checked={showSource} onCheckedChange={value => setShowSource(value === true)} />
              <label htmlFor={fieldId + '-source'}>Show code view</label>
            </div>}
          </div>
        </section>}

        {shareUrl && linkAccess && <section className="af-sharing-section af-sharing-link" aria-labelledby={fieldId + '-link'}>
          <h3 id={fieldId + '-link'}>Share link</h3>
          <div className="af-sharing-url">
            <div className="af-sharing-url-field">
              <Input ref={linkInput} aria-label="Share link" title={shareUrl} value={shareUrl} readOnly onFocus={event => event.currentTarget.select()} />
              <a href={shareUrl} target="_blank" rel="noreferrer" aria-label={`Open share link for ${title} (new tab)`}><img src={popOutIcon} alt="" /></a>
            </div>
            <Button size="medium" className="af-sharing-copy" onClick={copyLink}><img src={copyIcon} alt="" />{status === 'Link copied.' ? 'Copied' : 'Copy'}</Button>
          </div>
        </section>}
        <span className="oc-sr-only" role="status">{status}</span>
        {error && <p className="af-sharing-error" role="alert">{error}</p>}
      </div>

      <footer className="af-sharing-footer">
        {state === 'manage' && <Button size="medium" variant="outline" className="af-sharing-stop" onClick={stopSharing}>Stop sharing</Button>}
        <div className="af-sharing-buttons">
          {link && !linkAccess ? <>
            <Button size="medium" variant="outline" onClick={() => setAccess('link')}>Cancel</Button>
            <Button size="medium" variant="default" onClick={stopSharing}>Stop sharing</Button>
          </> : <>
            {state === 'configure' && <Button size="medium" variant="outline" onClick={close}>Cancel</Button>}
            {state === 'private' ? <Button size="medium" variant="default" onClick={close}>Close</Button> :
              <Button ref={saveButton} size="medium" variant="default" onClick={() => save(close)}>{link ? 'Save' : 'Create share link'}</Button>}
          </>}
        </div>
      </footer>
    </>}
  </Dialog>;
}
