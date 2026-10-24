import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MixedPracticePanel } from './MixedPracticePanel';
import { CURRENT_USER_ID, PRACTICE_CARDS } from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Mixed Practice',
  component: MixedPracticePanel,
  args: { cards: PRACTICE_CARDS, currentUserId: CURRENT_USER_ID, onAdd: fn(), onStart: fn(), onEdit: fn(), onDelete: fn(), tips: { defaultCollapsed: true } },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof MixedPracticePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Cards grouped by topic with difficulty; the start button counts cards and topics. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Start mixed practice \(4 cards, 3 topics\)/ })).toBeInTheDocument();
    await userEvent.click(canvas.getAllByText('Show answer')[0]);
    await expect(canvas.getByText(/average 2/)).toBeVisible();
  },
};

export const TipsExpanded: Story = { args: { tips: {} } };

/** `renderText` lets the app plug in its KaTeX renderer for $math$. */
export const CustomTextRenderer: Story = {
  args: {
    cards: [{ ...PRACTICE_CARDS[2], content: 'With 4 KiB pages, the offset is $\\log_2 4096$ bits.' }],
    renderText: (text: string) => text.split(/(\$[^$]+\$)/g).map((part, i) => (part.startsWith('$') ? <code key={i} className="text-kaleiopi-purple-700">{part.slice(1, -1)}</code> : part)),
  },
};

export const Empty: Story = { args: { cards: [] } };
export const Loading: Story = { args: { loading: true } };
