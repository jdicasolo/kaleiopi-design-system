import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { QuizzesPanel } from './ResourcePanels';
import { CURRENT_USER_ID, QUIZZES } from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Quizzes',
  component: QuizzesPanel,
  args: { items: QUIZZES, currentUserId: CURRENT_USER_ID, onCreate: fn(), onGenerate: fn(), onOpen: fn(), onDelete: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof QuizzesPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tips grouped as Why / How to use them / When, then the room's quizzes. */
export const Default: Story = {};
export const WithTourButton: Story = { args: { onReplayTour: fn(), tips: { defaultCollapsed: true } } };
export const Empty: Story = { args: { items: [] } };
export const EmptyPersonalSpace: Story = { args: { items: [], space: { type: 'individual' } } };
export const Loading: Story = { args: { loading: true } };
