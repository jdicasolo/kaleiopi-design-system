import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button';
import { NotesPanel } from './NotesPanel';
import { NoteFormatView, type NoteFormat } from './noteFormats';
import { CURRENT_USER_ID, MAYA, NOTES } from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Notes',
  component: NotesPanel,
  args: { notes: NOTES, currentUserId: CURRENT_USER_ID, onSelectFormat: fn(), onDelete: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof NotesPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The format gallery, then notes laid out in Cornell, charting, and blank-page formats. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Write in Outline format' }));
    await expect(args.onSelectFormat).toHaveBeenCalledWith('outline');
  },
};

/** The app's NoteComposer replaces the gallery while open. */
export const ComposerOpen: Story = {
  args: {
    composer: (
      <div className="space-y-3">
        <p className="text-sm font-semibold text-gray-900">New Cornell note</p>
        <p className="text-sm text-gray-500">(The app's NoteComposer renders here.)</p>
        <div className="flex justify-end gap-2"><Button variant="secondary">Cancel</Button><Button>Save note</Button></div>
      </div>
    ),
  },
};

export const Empty: Story = { args: { notes: [] } };
export const EmptyGroupSpace: Story = { args: { notes: [], space: { type: 'group', name: 'Midterm Crew' } } };
export const Loading: Story = { args: { loading: true } };

const ALL_FORMATS: { format: NoteFormat; title: string; content: object }[] = [
  { format: 'cornell', title: 'Cornell', content: NOTES[0].content as object },
  { format: 'outline', title: 'Outline', content: { rows: [{ depth: 0, text: 'Processes' }, { depth: 1, text: 'States' }, { depth: 2, text: 'new, ready, running, waiting, terminated' }, { depth: 1, text: 'Context switch' }, { depth: 2, text: 'Save/restore registers and PC' }] } },
  { format: 'mapping', title: 'Mapping', content: { center: 'Synchronization', branches: [{ label: 'Mutex', note: 'One holder at a time' }, { label: 'Semaphore', note: 'Counter + wait queue' }, { label: 'Monitor', note: 'Lock + condition variables' }, { label: 'Spinlock', note: 'Busy-wait; short sections' }] } },
  { format: 'charting', title: 'Charting', content: NOTES[1].content as object },
  { format: 'boxing', title: 'Boxing', content: { boxes: [{ heading: 'Paging', content: 'Fixed-size pages; no external fragmentation.' }, { heading: 'Segmentation', content: 'Variable-size segments by logical unit.' }, { heading: 'TLB', content: 'Caches recent translations.' }, { heading: 'Thrashing', content: 'Working set > frames.' }] } },
  { format: 'blank', title: 'Blank page', content: JSON.parse(NOTES[2].content as string) },
];

/** `NoteFormatView` on its own, once per format. */
export const EveryFormat: Story = {
  render: () => (
    <div className="space-y-6">
      {ALL_FORMATS.map((n) => (
        <section key={n.format}>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">{n.title}</h3>
          <NoteFormatView format={n.format} content={n.content as never} />
        </section>
      ))}
    </div>
  ),
};

/** Bad JSON from the API shows a message instead of breaking the list. */
export const UnreadableNote: Story = {
  args: { notes: [{ id: 99, title: 'Corrupted note', format: 'cornell', content: '{not json', author: MAYA, createdAt: '2026-10-22T10:00:00' }] },
};
