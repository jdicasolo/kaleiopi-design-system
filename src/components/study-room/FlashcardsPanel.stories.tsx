import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button';
import { Input } from '../Input';
import { FlashcardsPanel } from './ResourcePanels';
import { CURRENT_USER_ID, FLASHCARD_DECKS } from '../../stories/studyRoomMocks';

// Quizzes and Speak & Listen share this layout; see their own story files.

const meta = {
  title: 'Study Room/Flashcards',
  component: FlashcardsPanel,
  args: { items: FLASHCARD_DECKS, currentUserId: CURRENT_USER_ID, onCreate: fn(), onGenerate: fn(), onOpen: fn(), onDelete: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FlashcardsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tips, the create and generate prompts, and the room's decks. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole('button', { name: /Study deck/ })[0]);
    await expect(args.onOpen).toHaveBeenCalledWith(FLASHCARD_DECKS[0]);
  },
};

/** The tips collapse to their title. */
export const TipsCollapsed: Story = { args: { tips: { defaultCollapsed: true } } };
export const WithoutTips: Story = { args: { tips: false } };

/** The app's StudyResourceComposer goes in the `composer` slot. */
export const ComposerOpen: Story = {
  args: {
    tips: { defaultCollapsed: true },
    composer: (
      <div className="space-y-3">
        <Input placeholder="Deck title" defaultValue="Lecture 15 · File systems" />
        <p className="text-sm text-gray-500">(The app's card editor renders here.)</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary">Cancel</Button>
          <Button>Save deck</Button>
        </div>
      </div>
    ),
  },
};

export const Empty: Story = { args: { items: [] } };
export const EmptyGroupSpace: Story = { args: { items: [], space: { type: 'group', name: 'Midterm Crew' } } };
export const Loading: Story = { args: { loading: true } };
