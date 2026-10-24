import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MindMapsPanel } from './MindMapsPanel';
import { MIND_MAPS } from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Mind Maps',
  component: MindMapsPanel,
  args: { mindMaps: MIND_MAPS, onCreate: fn(), onGenerate: fn(), onOpen: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof MindMapsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two-column grid; each card opens the map in the editor. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Process lifecycle/ }));
    await expect(args.onOpen).toHaveBeenCalledWith(MIND_MAPS[1]);
  },
};

/** While the blank map is being created. */
export const Creating: Story = { args: { creating: true } };
export const Empty: Story = { args: { mindMaps: [] } };
export const EmptyPersonalSpace: Story = { args: { mindMaps: [], space: { type: 'individual' } } };
export const Loading: Story = { args: { loading: true } };
