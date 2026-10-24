import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Alert } from '../Alert';
import { Button } from '../Button';
import { Calendar, eventsOnDay } from './Calendar';
import { CalendarSources, StudyHabitsCard } from './CalendarSources';
import { DayAgenda } from './DayAgenda';
import { minuteLabel } from './calendarUtils';
import type { CalendarEvent } from './types';
import { EVENTS, SOURCES, TODAY } from '../../stories/calendarMocks';

const meta = {
  title: 'Calendar & Schedule/Calendar',
  component: Calendar,
  args: { events: EVENTS, today: TODAY, onSelectDate: fn(), onViewChange: fn() },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Week view: classes, sessions, plan blocks, and all-day Canvas deadlines. Today is Wednesday. */
export const Week: Story = {};

export const Day: Story = { args: { defaultView: 'day' } };

/** Up to three events a day, then "+N more". */
export const Month: Story = {
  args: { defaultView: 'month' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'October 2026' })).toBeInTheDocument();
    // Oct 21 and Oct 28 each have four events.
    await expect(canvas.getAllByText('+1 more')).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(canvas.getByRole('heading', { name: 'November 2026' })).toBeInTheDocument();
  },
};

/** The week view's auto-generate button, and the notice after it runs. */
export const AutoGenerate: Story = {
  args: {
    actions: (view) => view === 'week' && <Button size="sm" pill variant="ghost" className="bg-kaleiopi-purple-50 font-semibold">✨ Auto-generate study schedule</Button>,
    notice: <Alert tone="success" title="✓ Added 6 study sessions to your calendar." />,
  },
};

export const Empty: Story = { args: { events: [] } };

/** Drag down empty space to block off time; drag a plan block or activity to move it. */
export const Interactive: Story = {
  render: function Render(args) {
    const [events, setEvents] = useState<CalendarEvent[]>(args.events);
    const [log, setLog] = useState('Drag down an empty stretch, or drag a teal or gold block.');
    return (
      <div className="space-y-3">
        <p role="status" className="text-sm text-gray-600">{log}</p>
        <Calendar
          {...args}
          events={events}
          onBlockTime={(day, from, to) => {
            setEvents((all) => [...all, { id: `blk-${Date.now()}`, title: 'Blocked', start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, from), end: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, to), color: 'gray', source: 'Blocked time', movable: true }]);
            setLog(`Blocked ${day.toLocaleDateString([], { weekday: 'long' })} ${minuteLabel(from)} – ${minuteLabel(to)}.`);
          }}
          onReschedule={(event, start, end) => {
            setEvents((all) => all.map((e) => (e.id === event.id ? { ...e, start, end } : e)));
            setLog(`Moved "${event.title}" to ${start.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}.`);
          }}
        />
      </div>
    );
  },
};

/** The /calendar page: calendar plus the sidebar (habits, selected day, my calendars). */
export const CalendarPage: Story = {
  parameters: { layout: 'fullscreen' },
  render: function Render(args) {
    const [selected, setSelected] = useState(TODAY);
    const [events, setEvents] = useState(args.events);
    const remove = (id: string) => setEvents((all) => all.filter((e) => e.id !== id));
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-start justify-between gap-3 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
            <Button>+ New</Button>
          </div>
          <p className="text-gray-500 text-sm mb-6">
            Study sessions scheduled from your chats, plus anything you import or add yourself — showing <span className="font-semibold text-gray-700">Fall 2026</span>.
          </p>
          <div className="flex flex-col lg:flex-row gap-6">
            <Calendar
              {...args}
              events={events}
              className="flex-1 min-w-0"
              selectedDate={selected}
              onSelectDate={setSelected}
              onBlockTime={fn()}
              onReschedule={(event, start, end) => setEvents((all) => all.map((e) => (e.id === event.id ? { ...e, start, end } : e)))}
              actions={(view) => view === 'week' && <Button size="sm" pill variant="ghost" className="bg-kaleiopi-purple-50 font-semibold">✨ Auto-generate study schedule</Button>}
            />
            <aside className="w-full lg:w-80 flex-shrink-0 space-y-6">
              <StudyHabitsCard onLearnMore={fn()} />
              <DayAgenda
                date={selected}
                events={eventsOnDay(events, selected)}
                eventActions={(e) =>
                  e.source.includes('session')
                    ? { onExport: fn(), onRemove: () => remove(e.id) }
                    : e.source === 'Class schedule' ? {} : { onDelete: () => remove(e.id) }
                }
              />
              <CalendarSources sources={SOURCES} onImport={fn()} onSync={fn()} onRemove={fn()} />
            </aside>
          </div>
        </main>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Wednesday is selected: its all-day deadline and the evening session are listed.
    await expect(canvas.getByRole('heading', { name: 'Wednesday, October 21' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: /Midterm review/ })).toBeInTheDocument();
    // Picking Friday in the week header updates the sidebar.
    await userEvent.click(canvas.getByRole('button', { name: 'Friday, October 23' }));
    await expect(canvas.getByRole('heading', { name: 'Friday, October 23' })).toBeInTheDocument();
    await expect(canvas.getByText('🙈 Skipping')).toBeInTheDocument();
  },
};
