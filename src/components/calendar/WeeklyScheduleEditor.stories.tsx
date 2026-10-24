import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Alert } from '../Alert';
import { Card } from '../Card';
import { ScheduleBlockDialog } from './ScheduleBlockDialog';
import { EMPTY_SCHEDULE, WeeklyScheduleEditor, type WeeklySchedule } from './WeeklyScheduleEditor';
import { COURSES, SCHEDULE } from '../../stories/calendarMocks';

const meta = {
  title: 'Calendar & Schedule/Weekly schedule',
  component: WeeklyScheduleEditor,
  args: { defaultValue: SCHEDULE, courses: COURSES, onChange: fn(), onSave: fn((_schedule: WeeklySchedule) => new Promise((r) => setTimeout(r, 500))), onImportToCalendar: fn() },
  decorators: [(Story) => <Card padding="lg" elevation="raised" style={{ maxWidth: 896 }}><Story /></Card>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof WeeklyScheduleEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The class tab: lectures and a lab, labelled by course, with hours per course. */
export const Classes: Story = {};

/** Commitments can't overlap class time (grey); classes show faded. */
export const OtherCommitments: Story = { args: { defaultSection: 'busy' } };

/** Study availability, with the match-results warning by Save. */
export const StudyAvailability: Story = { args: { defaultSection: 'study' } };

export const Empty: Story = { args: { defaultValue: EMPTY_SCHEDULE } };

export const WithNotice: Story = { args: { notice: <Alert tone="success" title="✓ Added 9 class events to your calendar." /> } };

/** Drag Thursday 2–3 PM on the class tab, name it, repeat it on Tuesday, then save. */
export const AddAClass: Story = {
  args: { defaultValue: EMPTY_SCHEDULE },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    // Rows are 15-minute slots from 6 AM: 2 PM is slot 32; Thursday is column 4.
    const cell = (slot: number) => canvas.getAllByRole('row')[slot + 1].querySelectorAll('td')[3];
    await userEvent.pointer([{ keys: '[MouseLeft>]', target: cell(32) }, { target: cell(35) }, { keys: '[/MouseLeft]', target: cell(35) }]);

    const dialog = within(await page.findByRole('dialog', { name: 'Which class is this?' }));
    await expect(dialog.getByText('Thursday · 2 PM – 3 PM')).toBeInTheDocument();
    await userEvent.click(dialog.getByRole('radio', { name: /ENGL 202C/ }));
    await userEvent.click(dialog.getByRole('button', { name: 'Tuesday' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Save block' }));

    await expect(canvas.getByText('2h classes')).toBeInTheDocument();
    await expect(canvas.getByText('ENGL 202C · 2h')).toBeInTheDocument();
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      classes: [
        { day: 1, startMinute: 840, endMinute: 900, label: 'ENGL 202C', courseId: 3 },
        { day: 3, startMinute: 840, endMinute: 900, label: 'ENGL 202C', courseId: 3 },
      ],
    }));

    await userEvent.click(canvas.getByRole('button', { name: 'Save schedule' }));
    await expect(await canvas.findByText('Saved!')).toBeInTheDocument();
  },
};

/** Parent owns the schedule, e.g. to warn about unsaved changes. */
export const Controlled: Story = {
  render: function Render(args) {
    const [schedule, setSchedule] = useState(SCHEDULE);
    const [dirty, setDirty] = useState(false);
    return (
      <WeeklyScheduleEditor
        {...args}
        value={schedule}
        onChange={(next) => { setSchedule(next); setDirty(true); args.onChange?.(next); }}
        onSave={async (s) => { await args.onSave?.(s); setDirty(false); }}
        notice={dirty && <Alert tone="warning" title="Unsaved changes" />}
      />
    );
  },
};

/** The dialog on its own: commitments and study blocks take an optional label. */
export const LabelDialog: Story = {
  decorators: [(Story) => <Story />],
  parameters: { layout: 'fullscreen' },
  render: () => <ScheduleBlockDialog open section="busy" day={3} startMinute={1020} endMinute={1260} onConfirm={fn()} onCancel={fn()} />,
};
