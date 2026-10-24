import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MaterialsPanel, type StudyMaterial } from './MaterialsPanel';
import { CURRENT_USER_ID, MATERIALS, MAYA } from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Materials',
  component: MaterialsPanel,
  args: { materials: MATERIALS, currentUserId: CURRENT_USER_ID, onPost: fn(), onDelete: fn(), onDownload: fn(), onAddNotes: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 768 }}><Story /></div>],
  parameters: { layout: 'padded', backgrounds: { default: 'light' } },
} satisfies Meta<typeof MaterialsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Links, downloads, and "Add notes" for annotatable files. Only Maya's own post shows Delete. */
export const Default: Story = {};

/** Posting adds the material to the top of the list. */
export const PostAMaterial: Story = {
  render: function Render(args) {
    const [materials, setMaterials] = useState(args.materials);
    return (
      <MaterialsPanel
        {...args}
        materials={materials}
        onPost={async (draft) => {
          args.onPost?.(draft);
          await new Promise((r) => setTimeout(r, 400));
          const item: StudyMaterial = { id: Date.now(), title: draft.title, description: draft.description || null, link: draft.link || null, fileName: draft.file?.name ?? null, author: MAYA, createdAt: new Date().toISOString() };
          setMaterials((m) => [item, ...m]);
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Share a note, link, or file with the class/ }));
    await expect(canvas.getByRole('button', { name: 'Post' })).toBeDisabled();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Title' }), 'Practice exam answers');
    await userEvent.click(canvas.getByRole('button', { name: 'Post' }));
    await expect(await canvas.findByRole('heading', { name: 'Practice exam answers' })).toBeInTheDocument();
  },
};

export const EmptyClassSpace: Story = { args: { materials: [] } };
export const EmptyPersonalSpace: Story = { args: { materials: [], space: { type: 'individual' } } };
export const EmptyGroupSpace: Story = { args: { materials: [], space: { type: 'group', name: 'Midterm Crew' } } };
export const Loading: Story = { args: { loading: true } };

/** Read-only: no composer when `onPost` isn't passed. */
export const ReadOnly: Story = { args: { onPost: undefined, onDelete: undefined } };

export const WithTourButton: Story = { args: { onReplayTour: fn() } };
