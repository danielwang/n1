import { collaborationTurns, sampleTurn, seminarChatId, seminarTurns, workspaceChatId } from './thread-data';

export interface Conversation {
  id: string;
  title: string;
  group: 'Today' | 'Previous 7 days';
  prompt: string;
  archived?: boolean;
  activity?: 'Update ready' | 'New group messages';
}

// Local demonstration content replaces the reference's lorem ipsum titles.
export const conversations: Conversation[] = [
  { id: workspaceChatId, title: 'Group research workspace', group: 'Today', prompt: collaborationTurns[0].prompt, activity: 'New group messages' },
  { id: collaborationTurns[0].id, title: 'Plan our group research', group: 'Today', prompt: collaborationTurns[0].prompt },
  { id: sampleTurn.id, title: 'Compare news coverage', group: 'Today', prompt: sampleTurn.prompt, activity: 'Update ready' },
  { id: 'research', title: 'Plan a literature review', group: 'Today', prompt: 'Help me plan a literature review for my research project.', activity: 'Update ready' },
  { id: 'lecture', title: 'Summarise my lecture notes', group: 'Today', prompt: 'Help me turn my lecture notes into a concise study guide.' },
  { id: 'proposal', title: 'Refine my research proposal', group: 'Today', prompt: 'What should I consider when refining my research proposal?' },
  { id: 'sources', title: 'Compare primary and secondary sources', group: 'Today', prompt: 'Explain the difference between primary and secondary sources.' },
  { id: 'revision', title: 'Build a revision timetable', group: 'Today', prompt: 'Help me build a manageable revision timetable.' },
  { id: 'feedback', title: 'Review my essay structure', group: 'Today', prompt: 'What makes a clear and persuasive essay structure?' },
  { id: 'methods', title: 'Explore qualitative research methods', group: 'Previous 7 days', prompt: 'Compare common qualitative research methods.' },
  { id: 'citations', title: 'Understand citation styles', group: 'Previous 7 days', prompt: 'Help me understand when to use different citation styles.' },
  { id: seminarChatId, title: 'Rehearse our seminar', group: 'Previous 7 days', prompt: seminarTurns[0].prompt, activity: 'New group messages' },
  { id: 'presentation', title: 'Prepare for a seminar presentation', group: 'Previous 7 days', prompt: 'Help me prepare for a seminar presentation.' },
  { id: 'data', title: 'Interpret survey findings', group: 'Previous 7 days', prompt: 'What should I look for when interpreting survey findings?' },
  { id: 'questions', title: 'Develop interview questions', group: 'Previous 7 days', prompt: 'Help me develop open-ended research interview questions.' },
  { id: 'reading', title: 'Organise this week’s reading', group: 'Previous 7 days', prompt: 'Help me organise my reading for this week.' },
  { id: 'archive', title: 'First-year study planning', group: 'Previous 7 days', prompt: 'Help me plan my first year of study.', archived: true },
];
