import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { eventsOnDay } from './Calendar';
import { CalendarSources, StudyHabitsCard } from './CalendarSources';
import { DayAgenda } from './DayAgenda';
import { EVENTS, SOURCES, TODAY } from '../../stories/calendarMocks';

const meta = {
  title: 'Calendar & Schedule/Sidebar',
  component: DayAgenda,
  args: { date: TODAY, events: eventsOnDay(EVENTS, TODAY) },
  decorators: [(Story) => <div style={{ width: 320 }}><Story /></div>],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof DayAgenda>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The selected day's events. Sessions can be exported or removed from My Calendar;
 * the user's own events can be deleted; class times have no actions. */
export const SelectedDay: Story = {
  args: {
    eventActions: (e) =>
      e.source.includes('session') ? { onExport: fn(), onRemove: fn() } : e.source === 'Class schedule' ? {} : { onDelete: fn() },
  },
};

/** A skipped occurrence of a recurring session is dimmed. */
export const SkippedSession: Story = { args: { date: new Date(2026, 9, 23), events: eventsOnDay(EVENTS, new Date(2026, 9, 23)) } };

export const NothingThisDay: Story = { args: { events: [] } };

/** "My calendars", with re-sync for subscribed feeds. */
export const MyCalendars: Story = { render: () => <CalendarSources sources={SOURCES} onImport={fn()} onSync={fn()} onRemove={fn()} /> };
export const NoImportedCalendars: Story = { render: () => <CalendarSources sources={[]} onImport={fn()} /> };

export const StudyHabits: Story = { render: () => <StudyHabitsCard onLearnMore={fn()} /> };
