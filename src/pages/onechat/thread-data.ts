export type CollaboratorMessage = { name: string; text: string };

export type ChatTurn = {
  id: string;
  prompt: string;
  attachment?: string;
  attachments?: string[];
  agents?: string[];
  skills?: string[];
  responses?: string[];
  timestamp: string;
  sentAt?: number;
  sample?: boolean;
  presentation?: 'onechat' | 'agent';
  precedingReply?: string;
  collaboratorMessages?: CollaboratorMessage[];
};

export const sampleTurn: ChatTurn = {
  id: 'sample',
  prompt: 'How can I compare how different news outlets cover the same story?',
  responses: [
    'Start by choosing one event and collecting coverage published within the same time window. For each article, note the headline, the facts presented first, who is quoted, and what evidence is linked. A simple table will help you see where outlets agree and where they emphasize different details. Record the publication time as well, since early reports may have less information than later updates.\n\nThen compare the language each outlet uses and flag claims that appear in only one report. Look for a primary source, such as an official statement or a public record, before drawing a conclusion about why the accounts differ.',
    'Build a comparison table with one row per outlet. Record its headline, publication time, key claim, named sources, and links to original evidence. Compare stories from the same stage of coverage so updates are easier to account for.\n\nSummarize where the outlets agree, where they frame the event differently, and which details still need corroboration.',
    'Choose one claim in the story and trace it across several outlets. Identify which articles report independently and which cite the same source. Look up the underlying statement, document, or interview when it is available.\n\nYou can then explain how each outlet framed the claim and which parts readers could verify themselves.',
  ],
  timestamp: 'June 25, 2026, 2:20 PM',
  sample: true,
};

export const sampleDraft = 'Can you turn that into a comparison checklist?';

export const sampleSources = [
  { name: 'NBC News — Breaking News & Top Stories', url: 'https://www.nbcnews.com/' },
  { name: 'CNN — Breaking News, Latest News and Videos', url: 'https://www.cnn.com/' },
  { name: 'CBS News — Breaking news, top stories & today’s latest headlines', url: 'https://www.cbsnews.com/' },
  { name: 'ABC News — Breaking News, Latest News and Videos', url: 'https://abcnews.com/' },
  { name: 'Yahoo News — Latest and Breaking News, Headlines and Live Updates', url: 'https://news.yahoo.com/' },
];

export const sampleSkills = ['Product requirements review', 'Research Helper', 'Advanced Math'];

export function getDemoResponses(prompt: string) {
  if (/checklist/i.test(prompt)) return [
    'Use this checklist for each article:\n\n1. Record the outlet, headline and publication time.\n2. Note the main claim and who is quoted.\n3. Follow links to the original evidence.\n4. Identify where coverage agrees or differs.\n5. Flag any claims that still need verification.',
    'Try a table with these columns: Outlet, Headline, Date, Main claim, Evidence, and Open questions. Fill in one row per article, then compare the claims and evidence across rows.',
  ];
  return [
    'Start by defining what you want to have at the end: a summary, a plan, or a decision. Gather the material you already have, mark any missing detail, and choose one part you can work through first.\n\nIf you share the intended audience or a specific constraint, you can use it to narrow your next step.',
    'Write down the outcome, the context you have, and one question you want to resolve first. Use those three notes to sketch a short plan and identify what evidence would change it.',
  ];
}

export const collaborationTurns: ChatTurn[] = [
  {
    id: 'group-research',
    prompt: 'How should we organise research for our group assignment?',
    responses: [
      'Start with a shared research question and agree on the boundaries of the assignment. Use the course materials to identify the concepts everyone needs to understand, then use a project to collect reading notes and questions. Give each person one topic to investigate and ask them to record the author, publication date, and main claim for every source they bring back.\nUse the artifacts library for summaries or comparison tables that the whole group can refer to. Keep disagreements in the notes so you can revisit them together. Keep the notes grouped by topic so collaborators can find the evidence they need when they start writing.\n\nAt your next meeting, look at which claims are supported by more than one source and where you still need evidence. Agree on the sections the group will draft first, who will write them, and when you will read each other’s work. Leave space for a final pass to check citations and make sure the sections answer the same research question.',
    ],
    presentation: 'onechat',
    timestamp: '',
  },
  {
    id: 'group-research-followup',
    prompt: 'Let’s use the group project to collect notes and divide the work before our meeting on Friday. Could you suggest a research plan that we can work through in the chat? We want each person to bring independent sources, compare the evidence, and flag where the findings are uncertain. Please include a way to review each other’s notes without duplicating the work. We also need a record of the questions we still have to answer.',
    responses: [
      'Before Friday, give each group member a different part of the research question. Ask each person to collect two relevant sources and add a short note for each one with the claim, the evidence behind it, and any limitations. Keep titles and publication dates in the notes so everyone can find the original material. If two people find the same paper, compare their interpretations before deciding which points to include.\n\nDuring the meeting, group the notes by claim and identify where the evidence agrees or differs. Assign a reviewer to each section, then record any open questions and agree on who will follow them up.',
      'Divide the research question into themes and assign a different person to each. Ask every contributor to bring a source from a different author or organisation, record the evidence in a shared table, and flag any uncertainty.\n\nUse Friday’s meeting to compare findings and assign a reviewer to each section.',
      'Make a shared table with columns for claim, source, evidence, limitations, and follow-up. Have each person review someone else’s entries before the meeting and use the discussion to resolve gaps or disagreements.',
    ],
    presentation: 'agent',
    timestamp: 'June 25, 2026, 2:20 PM',
  },
];

export const workspaceChatId = 'group-research-workspace';
export const workspaceChatHash = '#/onechat/14ae3ea6-e1ac-46b4-84e8-7717b90b1839';
export const seminarChatId = 'seminar-rehearsal';
export const seminarTurns: ChatTurn[] = [
  {
    id: seminarChatId,
    prompt: 'Can you help us rehearse our ten-minute seminar on how social media shapes campus news?',
    collaboratorMessages: [
      { name: 'Ben Davis', text: 'I’ll open with the example from the student newspaper. Can we leave time for Hannah to explain what we found in the survey?' },
      { name: 'Hannah Shaw', text: 'Yes. I can cover the survey in three minutes if we limit the slides to the two strongest findings.' },
    ],
    responses: [
      'Give Ben two minutes for the opening example, then hand over to Hannah for three minutes on the survey. Use the next three minutes to compare the findings with the example. Leave two minutes for the conclusion and one audience question. During rehearsal, time the handover as well as the individual sections.',
    ],
    timestamp: 'June 22, 2026, 3:10 PM',
  },
];

export const workspaceTurns: ChatTurn[] = [
  {
    ...collaborationTurns[0],
    id: workspaceChatId,
    precedingReply: 'Your group has agreed on a research question and a Friday meeting.\n\nBefore the meeting, write down what you already know about the topic and where you’ll need evidence. That will give the group a starting point when you divide the reading.',
    collaboratorMessages: [
      {
        name: 'Ben Davis',
        text: 'Can we narrow the question to how time pressure affects who gets heard in a group decision? That gives us something specific to look for in the readings.',
      },
      {
        name: 'Jules Garcia',
        text: 'That works for me. Let’s keep the reading notes in one place so we can see which sources someone has already picked up.',
      },
      {
        name: 'Hannah Shaw',
        text: 'I’ve started a list of the terms authors use for participation. Some count how often people speak, while others look at whose suggestions the group adopts. I’ll keep those measures separate in the notes.',
      },
    ],
  },
  {
    ...collaborationTurns[1],
    responses: undefined,
    collaboratorMessages: [
      {
        name: 'Hannah Shaw',
        text: 'I’ll review studies that observe groups making decisions. Could someone cover the studies that use interviews or surveys? I’d like us to compare the two before Friday.',
      },
      {
        name: 'Ben Davis',
        text: 'I can take the interviews and surveys. I’ll flag cases where what people say about their decisions differs from what the observation studies report.',
      },
      {
        name: 'Jules Garcia',
        text: 'I’ll set up the comparison table in the project. If you find conflicting results, add both sources to the same row so we can discuss them on Friday.',
      },
    ],
  },
  {
    id: 'group-research-compare-findings',
    prompt: 'Hannah and Ben found different results. How should we explain that in the draft?',
    collaboratorMessages: [
      {
        name: 'Hannah Shaw',
        text: 'The observation studies followed groups working under time pressure. In those studies, the groups tended to settle on an answer quickly.',
      },
      {
        name: 'Ben Davis',
        text: 'The interview studies asked people how they usually make decisions. They described taking more time to hear everyone’s views. I’ve added a column for how each study measured participation.',
      },
      {
        name: 'Jules Garcia',
        text: 'I’ll put the two findings side by side and check whether either study measured both time pressure and participation.',
      },
    ],
    timestamp: 'June 26, 2026, 11:05 AM',
  },
  {
    id: 'group-research-review-draft',
    prompt: 'Can we agree on who reviews each section before we submit?',
    collaboratorMessages: [
      {
        name: 'Jules Garcia',
        text: 'I’ll check the evidence table against the draft and flag claims that need a citation.',
      },
      {
        name: 'Hannah Shaw',
        text: 'I’ll review Ben’s section for places where we’ve treated interview responses as observations.',
      },
      {
        name: 'Ben Davis',
        text: 'I’ll review Hannah’s section for claims that go beyond the timed tasks. I can then check that our conclusion answers the original research question.',
      },
    ],
    responses: [
      'Do the evidence and methods checks first. Then have everyone read the revised conclusion together. Each reviewer can leave a note with the section, the claim that needs attention, and the change they suggest. Resolve any comments about the evidence before you do the final citation and formatting pass.',
    ],
    presentation: 'agent',
    timestamp: 'June 26, 2026, 11:18 AM',
  },
];
