import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import { artifacts, interactiveArtifact, readInteractiveArtifactTitle } from './artifact-data';
import { addArtifactComment, readArtifactShare } from './artifact-share-data';
import { artifactHtml } from './interactive-artifact-content';
import maintenancePreview from '../../assets/onechat/artifact-open/maintenance-preview.png';
import './artifact-share.css';

export function SharedArtifactPage({ artifactId, token }: { artifactId: string; token: string }) {
  const [viewing, setViewing] = useState(false);
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');
  const artifact = artifacts.find(item => item.id === artifactId);
  const [link, setLink] = useState(() => readArtifactShare(artifactId));
  const interactive = artifactId === interactiveArtifact.id;

  useEffect(() => {
    const refresh = () => setLink(readArtifactShare(artifactId));
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [artifactId]);

  if (!artifact || !link || link.token !== token) return <main className="af-shared-view">
    <h1>Share link unavailable</h1>
    <p>Ask the artifact owner for a new link.</p>
  </main>;

  const postComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = comment.trim();
    if (!text) {
      setCommentError('Enter a comment.');
      return;
    }
    try {
      const updated = addArtifactComment(artifactId, token, text);
      if (!updated) {
        setCommentError('Comments are no longer available for this link.');
        return;
      }
      setLink(updated);
      setComment('');
      setCommentError('');
    } catch {
      setCommentError('Couldn’t post your comment. Try again.');
    }
  };

  const title = interactive ? readInteractiveArtifactTitle() : artifact.title;
  return <main className="af-shared-view">
    <h1>{title}</h1>
    {!viewing ? <>
      <Button variant="default" onClick={() => setViewing(true)}>Continue to preview</Button>
    </> : <>
      {interactive ? <img src={maintenancePreview} alt="Maintenance notice preview" width={1204} height={832} /> : <p>{artifact.description}</p>}
      {interactive && link.showSource && <details><summary>Source code</summary><pre><code>{artifactHtml}</code></pre></details>}
      {link.allowComments && <section className="af-shared-comments" aria-labelledby="af-comments-heading">
        <h2 id="af-comments-heading">Comments</h2>
        <ul aria-live="polite">{link.comments.map(item => <li key={item.id}>{item.text}</li>)}</ul>
        <form onSubmit={postComment} noValidate>
          <label htmlFor="af-comment">Add a comment</label>
          <Textarea id="af-comment" rows={3} required maxLength={2000} value={comment} aria-invalid={Boolean(commentError)}
            aria-describedby={commentError ? 'af-comment-error' : undefined} onChange={event => { setComment(event.target.value); setCommentError(''); }} />
          {commentError && <p id="af-comment-error" role="alert">{commentError}</p>}
          <Button variant="default" type="submit">Post comment</Button>
        </form>
      </section>}
    </>}
  </main>;
}
