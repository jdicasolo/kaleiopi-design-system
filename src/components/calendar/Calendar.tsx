import { useMemo, useState, type ReactNode } from 'react';
import { Card } from '../Card';
import { CalendarToolbar } from './CalendarToolbar';
import { MonthView } from './MonthView';
import { TimeGridView, type TimeGridViewProps } from './TimeGridView';
import { addDays, dateKey, toDate, weekDaysFor, weekRangeLabel } from './calendarUtils';
import type { CalendarEvent, CalendarView, PlacedEvent } from './types';

export interface CalendarProps {
  events: CalendarEvent[];
  /** Controlled view; or let the calendar manage it from `defaultView`. */
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** Controlled selected day (drives the sidebar agenda); or `defaultDate`. */
  selectedDate?: Date;
  defaultDate?: Date;
  onSelectDate?: (date: Date) => void;
  /** Fixes "today" for stories and tests. */
  today?: Date;
  onBlockTime?: TimeGridViewProps['onBlockTime'];
  onReschedule?: (event: CalendarEvent, start: Date, end: Date) => void;
  /** Right side of the toolbar, e.g. the auto-generate button. */
  actions?: ReactNode | ((view: CalendarView) => ReactNode);
  /** Shown under the toolbar, e.g. "✓ Added 6 study sessions" or a reschedule error. */
  notice?: ReactNode;
  startHour?: number;
  endHour?: number;
  className?: string;
}

/** Sorts a day's events for the agenda: all-day first, then by start time. */
export function eventsOnDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events
    .filter((e) => dateKey(toDate(e.start)) === dateKey(day))
    .sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || toDate(a.start).getTime() - toDate(b.start).getTime());
}

/** The Kaleiopi calendar: toolbar plus day, week, or month view, in a card. */
export function Calendar({
  events,
  view: viewProp,
  defaultView = 'week',
  onViewChange,
  selectedDate: selectedProp,
  defaultDate,
  onSelectDate,
  today = new Date(),
  onBlockTime,
  onReschedule,
  actions,
  notice,
  startHour,
  endHour,
  className,
}: CalendarProps) {
  const [ownView, setOwnView] = useState(defaultView);
  const [ownSelected, setOwnSelected] = useState(() => defaultDate ?? today);
  const view = viewProp ?? ownView;
  const selected = selectedProp ?? ownSelected;
  const [cursor, setCursor] = useState(selected);

  const select = (d: Date) => {
    if (selectedProp === undefined) setOwnSelected(d);
    onSelectDate?.(d);
  };
  const changeView = (v: CalendarView) => {
    if (v !== 'month') setCursor(selected);
    if (viewProp === undefined) setOwnView(v);
    onViewChange?.(v);
  };
  const step = (dir: 1 | -1) =>
    setCursor((c) => (view === 'month' ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : addDays(c, dir * (view === 'week' ? 7 : 1))));
  const goToday = () => {
    setCursor(today);
    select(today);
  };

  const placed = useMemo<PlacedEvent[]>(
    () => events.map((e) => ({ ...e, startDate: toDate(e.start), endDate: e.end ? toDate(e.end) : null })).sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
    [events],
  );
  const byDay = useMemo(() => {
    const map = new Map<string, PlacedEvent[]>();
    for (const e of placed) map.set(dateKey(e.startDate), [...(map.get(dateKey(e.startDate)) ?? []), e]);
    return map;
  }, [placed]);

  const week = weekDaysFor(cursor);
  const label =
    view === 'month' ? cursor.toLocaleDateString([], { month: 'long', year: 'numeric' })
    : view === 'day' ? cursor.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
    : weekRangeLabel(week);

  return (
    <Card className={className}>
      <CalendarToolbar
        label={label}
        view={view}
        onViewChange={changeView}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        onToday={goToday}
        actions={typeof actions === 'function' ? actions(view) : actions}
      />
      {notice && <div className="mb-4">{notice}</div>}
      {view === 'month' ? (
        <MonthView month={cursor} eventsByDay={byDay} selectedDate={selected} onSelectDate={select} today={today} />
      ) : (
        <TimeGridView
          days={view === 'day' ? [cursor] : week}
          events={placed}
          selectedDate={selected}
          onSelectDate={select}
          today={today}
          onBlockTime={onBlockTime}
          onReschedule={onReschedule}
          startHour={startHour}
          endHour={endHour}
        />
      )}
    </Card>
  );
}
