export type MemoryEntry = {
  id: string;
  title: string;
  detail: string;
} & ({ date: string; category?: never } | { category: string; date?: never });

export type PersonalMemory = {
  version: 1;
  generateFromChats: boolean;
  summary: string;
  entries: MemoryEntry[];
};

const storageKey = 'n1-prototype-personal-memory';
const initialMemory: PersonalMemory = {
  version: 1,
  generateFromChats: true,
  summary: 'You are a university student at the University of Maryland, studying computer programming. You use AI for coursework and to create personal agents. You prefer concise, step-by-step guidance with practical examples. Recently, you have been working on Algebra Essentials and an interactive JavaScript quiz. You tend to test solutions incrementally and value explanations that help you understand the reasoning.',
  entries: [
    { id: 'portugal-trip', title: 'Portugal trip', detail: 'Researched top vacation landmarks and route outlines for an upcoming trip to Portugal.', date: '2024-06-12' },
    { id: 'study-focus', title: 'Study focus', detail: 'Studying psychology with a focus on attention, learning, and memory.', date: '2024-06-12' },
    { id: 'javascript-quiz', title: 'JavaScript quiz', detail: 'Working on an interactive JavaScript quiz for a programming course.', date: '2024-06-12' },
    { id: 'algebra-practice', title: 'Algebra practice', detail: 'Practising algebra with worked examples that explain each step.', date: '2024-06-12' },
    { id: 'artifact-display', title: 'Artifact display', detail: 'Prefers dark mode as the default for artifacts.', category: 'Preferences' },
    { id: 'study-planning', title: 'Study planning', detail: 'Break revision into 25-minute sessions with short breaks.', category: 'Study' },
    { id: 'response-style', title: 'Response style', detail: 'Start with a short summary, then explain the details with a practical example.', category: 'Personal' },
    { id: 'writing-preference', title: 'Writing preference', detail: 'Use Australian English and keep the tone clear and conversational.', category: 'Personal' },
  ],
};

type BaseEntry = Pick<MemoryEntry, 'id' | 'title' | 'detail'>;
function isBaseEntry(value: unknown): value is BaseEntry {
  if (!value || typeof value !== 'object') return false;
  const { id, title, detail } = value as Partial<BaseEntry>;
  return typeof id === 'string' && !!id.trim() && typeof title === 'string' && !!title.trim()
    && typeof detail === 'string' && !!detail.trim();
}

function isEntry(value: unknown): value is MemoryEntry {
  if (!isBaseEntry(value)) return false;
  const { date, category } = value as Partial<MemoryEntry>;
  if (typeof category === 'string') return !!category.trim() && date === undefined;
  if (category !== undefined || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function hasUniqueIds(entries: BaseEntry[]) {
  return new Set(entries.map(entry => entry.id)).size === entries.length;
}

export function parseMemory(data: unknown): PersonalMemory | null {
  if (!data || typeof data !== 'object') return null;
  const { version, generateFromChats, summary, entries } = data as Partial<PersonalMemory>;
  if (version !== 1 || typeof generateFromChats !== 'boolean' || typeof summary !== 'string'
    || !Array.isArray(entries) || !entries.every(isEntry) || !hasUniqueIds(entries)) return null;
  return { version, generateFromChats, summary, entries };
}

export function loadMemory(): PersonalMemory {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === null) return initialMemory;
    const data: unknown = JSON.parse(stored);
    if (Array.isArray(data) && data.every(isBaseEntry) && hasUniqueIds(data)) {
      return { ...initialMemory, summary: '', entries: data.map(entry => ({ ...entry, category: 'Personal' })) };
    }
    return parseMemory(data) ?? initialMemory;
  } catch {
    return initialMemory;
  }
}

export function saveMemory(memory: PersonalMemory) {
  localStorage.setItem(storageKey, JSON.stringify(memory));
}
