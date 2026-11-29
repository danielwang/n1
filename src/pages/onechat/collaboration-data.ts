import { workspaceChatId, workspaceTurns, type ChatTurn, type CollaboratorMessage } from './thread-data';

export type ChatRole = 'view-only' | 'collaborator';
export type ChatParticipant = { name?: string; email: string; role: ChatRole };

export const workspaceParticipants: ChatParticipant[] = [
  { name: 'Ben Davis', email: 'ben.davis@university.com', role: 'collaborator' },
  { name: 'Jules Garcia', email: 'jules.garcia@university.com', role: 'collaborator' },
  { name: 'Hannah Shaw', email: 'hannah.shaw@university.com', role: 'collaborator' },
  { name: 'Cindy Lim', email: 'cindy.lim@university.com', role: 'view-only' },
];

export function participantInitials(label: string) {
  return label.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase();
}

const contacts = [
  { name: 'John Smith', email: 'john.smith@university.com' },
  { name: 'Cindy Lim', email: 'cindy.lim@university.com' },
];

export function resolveParticipant(value: string): ChatParticipant | undefined {
  const email = value.toLowerCase();
  const contact = contacts.find(person => person.email === email || person.name.toLowerCase() === email);
  if (contact) return { ...contact, role: 'view-only' };
  if (/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email)) return { email, role: 'view-only' };
}

const sharingKey = (chatId: string) => `n1.chat-sharing.v1.${chatId}`;
type SavedTurn = ChatTurn & { collaborator?: CollaboratorMessage };

function isCollaboratorMessage(value: CollaboratorMessage) {
  return value && typeof value.name === 'string' && typeof value.text === 'string';
}

export function readChatWorkspace(chatId: string): { participants: ChatParticipant[]; turns: ChatTurn[] } | null {
  try {
    const stored = localStorage.getItem(sharingKey(chatId));
    if (!stored) return null;
    const value = JSON.parse(stored);
    if (!Array.isArray(value?.participants) || !Array.isArray(value.turns) || !value.turns.length || value.turns[0]?.id !== chatId) return null;
    if (!value.participants.every((item: ChatParticipant) => item && typeof item.email === 'string' &&
      (item.name === undefined || typeof item.name === 'string') && (item.role === 'view-only' || item.role === 'collaborator'))) return null;
    if (!value.turns.every((turn: SavedTurn) => turn && typeof turn.id === 'string' && typeof turn.prompt === 'string' &&
      typeof turn.timestamp === 'string' &&
      (turn.responses === undefined || (Array.isArray(turn.responses) && turn.responses.every(text => typeof text === 'string'))) &&
      (turn.precedingReply === undefined || typeof turn.precedingReply === 'string') &&
      (turn.collaborator === undefined || isCollaboratorMessage(turn.collaborator)) &&
      (turn.collaboratorMessages === undefined || (Array.isArray(turn.collaboratorMessages) && turn.collaboratorMessages.every(isCollaboratorMessage))))) return null;

    const turns: ChatTurn[] = value.turns.map(({ collaborator, ...turn }: SavedTurn) => {
      if (turn.collaboratorMessages) return turn;
      const seeded = chatId === workspaceChatId ? workspaceTurns.find(item => item.id === turn.id)?.collaboratorMessages : undefined;
      if (!collaborator) return seeded ? { ...turn, collaboratorMessages: seeded } : turn;
      return { ...turn, collaboratorMessages: [collaborator, ...(seeded?.filter(message => message.name !== collaborator.name) ?? [])] };
    });
    if (chatId === workspaceChatId) {
      const savedById = new Map(turns.map(turn => [turn.id, turn]));
      const seededIds = new Set(workspaceTurns.map(turn => turn.id));
      return {
        participants: value.participants,
        turns: [
          ...workspaceTurns.map(turn => {
            const saved = savedById.get(turn.id) ?? turn;
            return turn.responses ? saved : { ...saved, responses: undefined };
          }),
          ...turns.filter(turn => !seededIds.has(turn.id)),
        ],
      };
    }
    return { participants: value.participants, turns };
  } catch {
    return null;
  }
}

export function readSharedChat(chatId: string) {
  const workspace = readChatWorkspace(chatId);
  return workspace?.participants.length ? workspace : null;
}

export function writeSharedChat(chatId: string, participants: ChatParticipant[], turns: ChatTurn[]) {
  if (participants.length || chatId === workspaceChatId) localStorage.setItem(sharingKey(chatId), JSON.stringify({ participants, turns }));
  else localStorage.removeItem(sharingKey(chatId));
}
