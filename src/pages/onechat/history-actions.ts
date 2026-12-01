import type { Conversation } from './data';
import { collaborationTurns, getDemoResponses, sampleTurn, type ChatTurn } from './thread-data';

export const historyStorageKey = 'n1.chat-history.v1';
export const historyChangeEvent = 'onechat:history-change';

type HistoryChange = { title?: string; archived?: boolean; deleted?: boolean; activitySeen?: boolean };

export function readHistoryChanges(): Record<string, HistoryChange> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(historyStorageKey) ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([, change]) => (
      change && typeof change === 'object' &&
      (change.title === undefined || typeof change.title === 'string') &&
      (change.archived === undefined || typeof change.archived === 'boolean') &&
      (change.deleted === undefined || typeof change.deleted === 'boolean') &&
      (change.activitySeen === undefined || typeof change.activitySeen === 'boolean')
    )));
  } catch {
    return {};
  }
}

export function saveHistoryChange(id: string, change: HistoryChange) {
  const changes = readHistoryChanges();
  localStorage.setItem(historyStorageKey, JSON.stringify({ ...changes, [id]: { ...changes[id], ...change } }));
  window.dispatchEvent(new Event(historyChangeEvent));
}

export function getSampleConversationTurns(conversation: Conversation): ChatTurn[] {
  if (conversation.id === collaborationTurns[0].id) return collaborationTurns;
  if (conversation.id === sampleTurn.id) return [sampleTurn];
  return [{
    id: conversation.id,
    prompt: conversation.prompt,
    responses: getDemoResponses(conversation.prompt),
    timestamp: 'Sample conversation',
  }];
}

export function formatChatTranscript(turns: ChatTurn[], versions: Record<string, number> = {}) {
  return turns.map(turn => [
    turn.precedingReply ? `ONEchat: ${turn.precedingReply}` : '',
    `You: ${turn.prompt}`,
    turn.attachment ? `Attachment: ${turn.attachment}` : '',
    ...(turn.attachments?.map(file => 'Attachment: ' + file) ?? []),
    ...(turn.collaboratorMessages?.map(message => `${message.name}: ${message.text}`) ?? []),
    turn.responses?.length ? `AI Assistant: ${turn.responses[versions[turn.id] ?? 0]}` : '',
  ].filter(Boolean).join('\n')).join('\n\n');
}
