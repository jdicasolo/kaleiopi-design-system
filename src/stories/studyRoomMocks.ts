// Sample data for the Study Room stories: CMPSC 473 (Operating Systems) at Penn State.
import type {
  PracticeCard,
  SpeakListenSet,
  StudyAuthor,
  StudyMaterial,
  StudyMindMap,
  StudyNote,
  StudySet,
} from '../components/study-room';

export const MAYA: StudyAuthor = { id: 'u-maya', name: 'Maya Patel' };
export const JORDAN: StudyAuthor = { id: 'u-jordan', name: 'Jordan Lee' };
export const DANA: StudyAuthor = { id: 'u-dana', name: 'Dana Whitfield' };
/** Stories render as Maya, so her items show Edit/Delete. */
export const CURRENT_USER_ID = MAYA.id;

export const MATERIALS: StudyMaterial[] = [
  {
    id: 1,
    title: 'Midterm study guide',
    description: 'Covers processes, threads, scheduling, and synchronization (lectures 1–12). Practice problems at the end.',
    fileName: 'CMPSC473-midterm-guide.pdf',
    annotatable: true,
    author: DANA,
    createdAt: '2026-10-20T14:05:00',
  },
  {
    id: 2,
    title: 'Great visual explainer on page tables',
    link: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf',
    author: JORDAN,
    createdAt: '2026-10-21T18:42:00',
  },
  {
    id: 3,
    title: 'My lecture 14 notes (virtual memory)',
    description: 'Typed up from today. Let me know if I missed anything on TLBs.',
    fileName: 'lecture14-notes.docx',
    author: MAYA,
    createdAt: '2026-10-22T16:10:00',
  },
];

export const FLASHCARD_DECKS: StudySet[] = [
  { id: 11, title: 'Scheduling algorithms', description: 'FCFS, SJF, round robin, MLFQ — when to use each.', itemCount: 18, author: MAYA, createdAt: '2026-10-19T20:15:00' },
  { id: 12, title: 'Lecture 14 · Virtual memory', itemCount: 24, author: JORDAN, createdAt: '2026-10-22T19:30:00', aiGenerated: true },
  { id: 13, title: 'Synchronization primitives', itemCount: 1, author: DANA, createdAt: '2026-10-15T09:00:00' },
];

export const QUIZZES: StudySet[] = [
  { id: 21, title: 'Midterm warm-up', description: 'Mixed questions across lectures 1–12.', itemCount: 15, author: DANA, createdAt: '2026-10-18T10:00:00' },
  { id: 22, title: 'Deadlock conditions', itemCount: 6, author: MAYA, createdAt: '2026-10-21T21:12:00', aiGenerated: true },
];

export const SPEAK_LISTEN_SETS: SpeakListenSet[] = [
  { id: 31, title: 'Ordering at a café', description: 'Everyday phrases from chapter 3.', language: 'Spanish', itemCount: 12, author: MAYA, createdAt: '2026-10-17T12:00:00' },
  { id: 32, title: 'Asking for directions', language: 'Spanish', itemCount: 8, author: JORDAN, createdAt: '2026-10-20T15:45:00' },
];

export const NOTES: StudyNote[] = [
  {
    id: 41,
    title: 'Lecture 14 — Virtual memory',
    format: 'cornell',
    content: {
      pairs: [
        { cue: 'What triggers a page fault?', note: 'Accessing a page whose valid bit is 0 — the OS loads it from disk and retries the instruction.' },
        { cue: 'TLB?', note: 'Small cache of recent virtual→physical translations. A hit skips the page table walk.' },
      ],
      summary: 'Paging gives each process its own address space; the TLB keeps translation fast.',
    },
    author: MAYA,
    createdAt: '2026-10-22T16:30:00',
  },
  {
    id: 42,
    title: 'Scheduling algorithms compared',
    format: 'charting',
    content: {
      columns: ['Algorithm', 'Preemptive?', 'Best for'],
      rows: [
        ['FCFS', 'No', 'Batch jobs of similar length'],
        ['SJF', 'Either', 'Minimizing average wait'],
        ['Round robin', 'Yes', 'Interactive systems'],
      ],
    },
    author: JORDAN,
    createdAt: '2026-10-19T11:20:00',
  },
  {
    id: 43,
    title: 'Deadlock — quick review',
    format: 'blank',
    content: JSON.stringify({ text: '# Four conditions\nAll must hold for deadlock:\n1. **Mutual exclusion**\n2. **Hold and wait**\n3. *No preemption*\n4. Circular wait\n\n## Prevention\n- Break any one condition\n- Ordering resources breaks circular wait' }),
    author: DANA,
    createdAt: '2026-10-16T08:45:00',
  },
];

export const PRACTICE_CARDS: PracticeCard[] = [
  { id: 51, topic: 'Scheduling', content: 'Three jobs arrive at t=0 with bursts 8, 4, 1. What is the average wait under SJF?', answer: 'Order 1, 4, 8 → waits 0, 1, 5 → average 2.', difficulty: 'medium', author: MAYA, createdAt: '2026-10-20T10:00:00' },
  { id: 52, topic: 'Scheduling', content: 'Why can round robin with a tiny quantum hurt throughput?', answer: 'Context-switch overhead dominates useful work.', difficulty: 'easy', author: JORDAN, createdAt: '2026-10-20T11:00:00' },
  { id: 53, topic: 'Memory', content: 'A system has 4 KiB pages and 32-bit addresses. How many bits are in the page offset?', answer: '12 bits (2^12 = 4096).', difficulty: 'easy', author: MAYA, createdAt: '2026-10-21T09:00:00' },
  { id: 54, topic: 'Deadlock', content: "Show that ordering lock acquisition prevents deadlock.", answer: 'A cycle would need some thread to wait on a lower-ordered lock while holding a higher one, which the ordering forbids.', difficulty: 'hard', author: DANA, createdAt: '2026-10-21T13:00:00' },
];

export const MIND_MAPS: StudyMindMap[] = [
  { id: 61, title: 'Virtual memory', nodeCount: 14, source: 'ai', author: MAYA, updatedAt: '2026-10-22T17:05:00' },
  { id: 62, title: 'Process lifecycle', nodeCount: 9, source: 'manual', author: JORDAN, updatedAt: '2026-10-18T13:40:00' },
  { id: 63, title: 'File systems — an unusually long title that truncates on one line', nodeCount: 1, source: 'manual', author: DANA, updatedAt: '2026-10-12T09:15:00' },
];
