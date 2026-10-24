import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button';
import { Card } from '../Card';
import { Modal } from '../Modal';
import { Quiz, type QuizQuestion } from './Quiz';

const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    type: 'multiple_choice',
    topic: 'Scheduling',
    question: 'Which scheduling algorithm minimizes average waiting time when all burst lengths are known?',
    choices: ['First-come, first-served', 'Shortest job first', 'Round robin', 'Priority scheduling'],
    correctIndex: 1,
    explanation: 'Running the shortest jobs first means fewer processes wait behind long ones.',
    sourceExcerpt: 'SJF is provably optimal for average wait — but needs to know burst lengths ahead of time.',
  },
  {
    id: 2,
    type: 'short_answer',
    topic: 'Memory',
    question: 'What is the name of the cache that stores recent virtual-to-physical address translations?',
    acceptedAnswers: ['Translation lookaside buffer', 'TLB'],
    explanation: 'A TLB hit skips the page-table walk entirely.',
  },
  {
    id: 3,
    type: 'multiple_choice',
    topic: 'Memory',
    question: 'With 4 KiB pages, how many bits of a virtual address are the page offset?',
    choices: ['10', '12', '16', '32'],
    correctIndex: 1,
    explanation: '4 KiB = 4096 = 2¹² bytes, so 12 bits address a byte within the page.',
  },
  {
    id: 4,
    type: 'short_answer',
    topic: 'Deadlock',
    question: 'Name the deadlock condition that ordering lock acquisition prevents.',
    acceptedAnswers: ['Circular wait'],
    explanation: 'If every thread takes locks in the same global order, no cycle of waiting can form.',
    sourceExcerpt: 'Break any one of the four conditions — ordering resources breaks circular wait.',
  },
];

const meta = {
  title: 'Study Room Artifacts/Quiz',
  component: Quiz,
  args: { title: 'Midterm warm-up', questions: QUESTIONS, onComplete: fn(), onClose: fn() },
  decorators: [(Story) => <Card padding="lg" elevation="raised" style={{ maxWidth: 512 }}><Story /></Card>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Quiz>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Answer each question to see feedback; the last one leads to results. */
export const Default: Story = {};

/** AI-generated quizzes add the "just practice" note and, on results, the review actions. */
export const AiGenerated: Story = {
  args: {
    title: 'Lecture 14 · Virtual memory',
    aiGenerated: true,
    onAddMissedAsFlashcards: fn(() => new Promise((r) => setTimeout(r, 600))),
    onFollowUpQuiz: fn(() => new Promise((r) => setTimeout(r, 600))),
  },
};

/** The whole flow: a right answer, a lenient short-answer match, two wrong answers, then results and a review action. */
export const TakeTheQuiz: Story = {
  args: { ...AiGenerated.args, revealDelayMs: 50 },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    // 1. Multiple choice, correct.
    await userEvent.click(canvas.getByRole('button', { name: 'Shortest job first' }));
    await expect(await canvas.findByText('Correct')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));

    // 2. Short answer: extra words around an accepted phrasing still count.
    await userEvent.type(canvas.getByRole('textbox', { name: 'Your answer' }), 'a translation lookaside buffer{Enter}');
    await expect(await canvas.findByText('Correct')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));

    // 3. Multiple choice, wrong.
    await userEvent.click(canvas.getByRole('button', { name: '16' }));
    await expect(await canvas.findByText('Not quite')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));

    // 4. Short answer, wrong: shows the expected answer.
    await userEvent.type(canvas.getByRole('textbox', { name: 'Your answer' }), 'mutual exclusion{Enter}');
    await expect(await canvas.findByText('Expected: Circular wait')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'See results' }));

    await expect(canvas.getByRole('heading', { name: 'You scored 2 / 4' })).toBeInTheDocument();
    await expect(args.onComplete).toHaveBeenCalledWith(expect.objectContaining({ score: 2, total: 4 }));
    await userEvent.click(canvas.getByRole('button', { name: /Add missed as flashcards/ }));
    await expect(await canvas.findByRole('button', { name: /Added as flashcards/ })).toBeDisabled();
    await expect(args.onAddMissedAsFlashcards).toHaveBeenCalledWith([QUESTIONS[2], QUESTIONS[3]]);
  },
};

/** A review action that fails shows its error and can be retried. */
export const ReviewActionFails: Story = {
  args: {
    aiGenerated: true,
    revealDelayMs: 0,
    questions: [QUESTIONS[2]],
    onAddMissedAsFlashcards: fn(() => Promise.reject(new Error('offline'))),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '32' }));
    await userEvent.click(await canvas.findByRole('button', { name: 'See results' }));
    await userEvent.click(canvas.getByRole('button', { name: /Add missed as flashcards/ }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Could not create a flashcard deck');
    await expect(canvas.getByRole('button', { name: /Add missed as flashcards/ })).toBeEnabled();
  },
};

/** A single-topic quiz skips the by-topic breakdown. */
export const OneTopic: Story = { args: { questions: QUESTIONS.filter((q) => q.topic === 'Memory') } };

export const NoQuestions: Story = { args: { questions: [] } };

/** How the study room shows it: in a Modal, which supplies the title and Close. */
export const InModal: Story = {
  decorators: [(Story) => <Story />],
  parameters: { layout: 'centered' },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button pill size="sm" onClick={() => setOpen(true)}><span aria-hidden="true">📝</span> Take quiz</Button>
        <Modal open={open} onClose={() => setOpen(false)} title={args.title} icon="📝" size="md" showClose>
          <div className="pt-2">
            <Quiz {...args} showHeader={false} onClose={() => setOpen(false)} />
          </div>
        </Modal>
      </>
    );
  },
};
