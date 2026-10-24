import { CALENDAR_COLORS } from './calendarColors';
import { WEEKDAYS, dateKey, monthGridDays, sameDay } from './calendarUtils';
import type { PlacedEvent } from './types';
import { cx } from '../../utils/cx';

export interface MonthViewProps {
  /** Any date in the month to show. */
  month: Date;
  /** Events grouped by `dateKey(day)`. */
  eventsByDay: Map<string, PlacedEvent[]>;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  today?: Date;
  /** Events listed per day before "+N more". */
  maxPerDay?: number;
}

/** Six-week month grid, Monday first. Clicking a day selects it. */
export function MonthView({ month, eventsByDay, selectedDate, onSelectDate, today = new Date(), maxPerDay = 3 }: MonthViewProps) {
  return (
    <div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400 mb-1" aria-hidden="true">
        {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {monthGridDays(month).map((d) => {
          const inMonth = d.getMonth() === month.getMonth();
          const isToday = sameDay(d, today);
          const isSelected = sameDay(d, selectedDate);
          const events = eventsByDay.get(dateKey(d)) ?? [];
          const label = `${d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}${events.length ? `, ${events.length} event${events.length === 1 ? '' : 's'}` : ''}`;
          return (
            <button
              key={dateKey(d)}
              type="button"
              onClick={() => onSelectDate(d)}
              aria-label={label}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              className={cx(
                'text-left border rounded-lg p-1.5 h-28 overflow-hidden flex flex-col gap-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400',
                isSelected ? 'border-kaleiopi-purple-400 bg-kaleiopi-purple-50' : 'border-gray-100 hover:border-gray-200',
                !inMonth && 'opacity-40',
              )}
            >
              <span className={cx('text-xs font-medium', isToday ? 'bg-kaleiopi-purple-600 text-white rounded-full w-5 h-5 flex items-center justify-center' : 'text-gray-500')}>
                {d.getDate()}
              </span>
              <span className="flex-1 overflow-hidden space-y-0.5 block" aria-hidden="true">
                {events.slice(0, maxPerDay).map((e) => (
                  <span key={e.id} className={cx('block text-[10px] px-1 py-0.5 rounded truncate text-white', CALENDAR_COLORS[e.color].bg)}>{e.title}</span>
                ))}
                {events.length > maxPerDay && <span className="block text-[10px] text-gray-400 px-1">+{events.length - maxPerDay} more</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
