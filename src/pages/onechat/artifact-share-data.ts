export const linkExpirationOptions = [7, 30, 90, 180] as const;
export type LinkExpiration = typeof linkExpirationOptions[number];

interface ArtifactComment {
  id: string;
  text: string;
}

export interface ArtifactShareLink {
  token: string;
  days: LinkExpiration;
  expiresAt: number;
  showSource: boolean;
  allowComments: boolean;
  comments: ArtifactComment[];
}

const day = 24 * 60 * 60 * 1000;

function storageKey(artifactId: string) {
  return `n1.artifact-share.v1.${artifactId}`;
}

export function readArtifactShare(artifactId: string): ArtifactShareLink | null {
  try {
    const raw = localStorage.getItem(storageKey(artifactId));
    if (!raw) return null;
    const link = JSON.parse(raw) as Partial<ArtifactShareLink> | null;
    if (
      link && typeof link.token === 'string' && link.token &&
      linkExpirationOptions.some(days => days === link.days) &&
      typeof link.expiresAt === 'number' && Number.isFinite(link.expiresAt) && link.expiresAt > Date.now() &&
      typeof link.showSource === 'boolean'
    ) return {
      token: link.token,
      days: link.days as LinkExpiration,
      expiresAt: link.expiresAt,
      showSource: link.showSource,
      allowComments: link.allowComments === true,
      comments: Array.isArray(link.comments) ? link.comments.filter(comment =>
        comment && typeof comment.id === 'string' && typeof comment.text === 'string') : [],
    };
  } catch {
    // Missing browser storage leaves the artifact private in this demo.
  }
  return null;
}

export function writeArtifactShare(artifactId: string, settings: Pick<ArtifactShareLink, 'days' | 'showSource' | 'allowComments'>) {
  const existing = readArtifactShare(artifactId);
  const link: ArtifactShareLink = {
    ...settings,
    token: existing?.token ?? crypto.randomUUID(),
    expiresAt: existing?.days === settings.days ? existing.expiresAt : Date.now() + settings.days * day,
    comments: existing?.comments ?? [],
  };
  localStorage.setItem(storageKey(artifactId), JSON.stringify(link));
  return link;
}

export function addArtifactComment(artifactId: string, token: string, text: string) {
  const link = readArtifactShare(artifactId);
  if (!link || link.token !== token || !link.allowComments) return null;
  const next = { ...link, comments: [...link.comments, { id: crypto.randomUUID(), text }] };
  localStorage.setItem(storageKey(artifactId), JSON.stringify(next));
  return next;
}

export function removeArtifactShare(artifactId: string) {
  localStorage.removeItem(storageKey(artifactId));
}
