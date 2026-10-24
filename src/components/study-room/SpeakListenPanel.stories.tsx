import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SpeakListenPanel } from './ResourcePanels';
import { CURRENT_USER_ID, SPEAK_LISTEN_SETS } from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Speak & Listen',
  component: SpeakListenPanel,
  args: { items: SPEAK_LISTEN_SETS, currentUserId: CURRENT_USER_ID, onCreate: fn(), onOpen: fn(), onDelete: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SpeakListenPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Phrase sets for shadowing; each card shows its language and phrase count. No AI generator here. */
export const Default: Story = {};
export const Empty: Story = { args: { items: [] } };
export const Loading: Story = { args: { loading: true } };
