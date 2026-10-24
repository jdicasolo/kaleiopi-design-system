import { useEffect, useRef, useState, type DragEvent } from 'react';
import { CALENDAR_COLORS } from './calendarColors';
import { WEEKDAYS, dateKey, formatHour, formatTime, mondayIndex, sameDay } from './calendarUtils';
import type { PlacedEvent } from './types';
import { cx } from '../../utils/cx';

export interface TimeGridViewProps {
  /** One day (day view) or seven (week view). */
  days: Date[];
  events: PlacedEvent[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  today?: Date;
  /** Drag down empty space to block off time. Minutes are after local midnight of `day`. */
  onBlockTime?: (day: Date, startMinute: number, endMinute: number) => void;
  /** Drag a `movable` event to a new slot. Its duration is kept. */
  onReschedule?: (event: PlacedEvent, start: Date, end: Date) => void;
  startHour?: number;
  endHour?: number;
  /** Pixel height of one hour. */
  hourHeight?: number;
}

const SLOTS_PER_HOUR = 4; // 15-minute snapping

function atMinute(day: Date, minute: number): Date {
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  d.setMinutes(minute);
  return d;
}

/** Day and week views: all-day row, an hourly grid, and events placed by time. */
export function TimeGridView({
  days,
  events,
  selectedDate,
  onSelectDate,
  today = new Date(),
  onBlockTime,
  onReschedule,
  startHour = 6,
  endHour = 24,
  hourHeight = 48,
}: TimeGridViewProps) {
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const totalSlots = hours.length * SLOTS_PER_HOUR;
  const slotHeight = hourHeight / SLOTS_PER_HOUR;
  const slotMinute = (slot: number) => startHour * 60 + slot * (60 / SLOTS_PER_HOUR);

  const [block, setBlock] = useState<{ day: Date; from: number; to: number } | null>(null);
  const [dragged, setDragged] = useState<PlacedEvent | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const blockRef = useRef(block);
  blockRef.current = block;

  // Finish a block drag wherever the mouse is released.
  useEffect(() => {
    if (!block) return;
    const finish = () => {
      const b = blockRef.current;
      setBlock(null);
      if (b && onBlockTime) onBlockTime(b.day, slotMinute(Math.min(b.from, b.to)), slotMinute(Math.max(b.from, b.to) + 1));
    };
    window.addEventListener('mouseup', finish);
    return () => window.removeEventListener('mouseup', finish);
  }, [block !== null]);

  const placement = (e: PlacedEvent, day: Date) => {
    const gridStart = atMinute(day, startHour * 60).getTime();
    const totalMin = hours.length * 60;
    const startMin = Math.max(0, (e.startDate.getTime() - gridStart) / 60000);
    const rawEnd = e.endDate ? (e.endDate.getTime() - gridStart) / 60000 : startMin + 30;
    const endMin = Math.min(totalMin, Math.max(rawEnd, startMin + 15));
    return { top: (startMin / 60) * hourHeight, height: Math.max(((endMin - startMin) / 60) * hourHeight, 18) };
  };

  const drop = (day: Date, slot: number, ev: DragEvent) => {
    ev.preventDefault();
    setDropTarget(null);
    const e = dragged;
    setDragged(null);
    if (!e || !onReschedule) return;
    const duration = e.endDate ? e.endDate.getTime() - e.startDate.getTime() : 30 * 60000;
    const start = atMinute(day, slotMinute(slot));
    onReschedule(e, start, new Date(start.getTime() + duration));
  };

  const isWeek = days.length > 1;

  return (
    <div>
      {(onBlockTime || onReschedule) && (
        <p className="text-xs text-gray-400 mb-2">
          <span aria-hidden="true">💡 </span>
          {onReschedule && 'Drag any study session, activity, or blocked-off time to a different day or time to reschedule it.'}
          {onReschedule && onBlockTime && ' '}
          {onBlockTime && 'Drag down an empty stretch to block off time.'}
        </p>
      )}

      {isWeek && (
        <div className="flex mb-1">
          <div className="w-12 flex-shrink-0" />
          {days.map((d) => {
            const selected = sameDay(d, selectedDate);
            const isToday = sameDay(d, today);
            return (
              <button
                key={dateKey(d)}
                type="button"
                onClick={() => onSelectDate(d)}
                aria-pressed={selected}
                aria-current={isToday ? 'date' : undefined}
                aria-label={d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                className={cx('flex-1 text-center text-xs font-semibold pb-2 rounded-t-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400', selected && 'bg-kaleiopi-purple-50')}
              >
                <span className="block text-gray-400">{WEEKDAYS[mondayIndex(d)]}</span>
                <span className={cx('mx-auto mt-0.5 w-6 h-6 flex items-center justify-center rounded-full', isToday ? 'bg-kaleiopi-purple-600 text-white' : 'text-gray-700')}>{d.getDate()}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex border-b border-gray-100 pb-1.5 mb-1">
        <div className="w-12 flex-shrink-0 text-[10px] text-gray-400 pt-0.5">All day</div>
        {days.map((d) => (
          <div key={dateKey(d)} className="flex-1 px-0.5 space-y-0.5 min-w-0">
            {events.filter((e) => e.allDay && sameDay(e.startDate, d)).map((e) => (
              <div key={e.id} className={cx('text-[10px] text-white rounded px-1 py-0.5 truncate', CALENDAR_COLORS[e.color].bg)} title={e.title}>{e.title}</div>
            ))}
          </div>
        ))}
      </div>

      <div className="flex">
        <div className="w-12 flex-shrink-0" aria-hidden="true">
          {hours.map((h) => (
            <div key={h} className="relative" style={{ height: hourHeight }}>
              {h > startHour && <span className="absolute -top-2 right-1 text-[10px] text-gray-400">{formatHour(h)}</span>}
            </div>
          ))}
        </div>
        {days.map((d) => {
          const blocking = block && sameDay(block.day, d);
          const lo = blocking ? Math.min(block.from, block.to) : -1;
          const hi = blocking ? Math.max(block.from, block.to) : -1;
          const dayEvents = events.filter((e) => !e.allDay && sameDay(e.startDate, d));
          return (
            <div key={dateKey(d)} className="flex-1 relative border-l border-gray-50 select-none min-w-0" style={{ height: hourHeight * hours.length }}>
              {hours.map((h) => <div key={h} className="absolute left-0 right-0 border-t border-gray-100" style={{ top: (h - startHour) * hourHeight }} />)}
              {(onBlockTime || onReschedule) && Array.from({ length: totalSlots }, (_, slot) => (
                <div
                  key={slot}
                  onMouseDown={onBlockTime ? (ev) => { if (ev.button === 0) setBlock({ day: d, from: slot, to: slot }); } : undefined}
                  onMouseEnter={() => blockRef.current && sameDay(blockRef.current.day, d) && setBlock({ ...blockRef.current, to: slot })}
                  onDragOver={(ev) => { if (!dragged) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; setDropTarget(`${dateKey(d)}:${slot}`); }}
                  onDrop={(ev) => drop(d, slot, ev)}
                  className={cx(
                    'absolute left-0 right-0',
                    onBlockTime && 'cursor-pointer hover:bg-gray-100/70',
                    slot >= lo && slot <= hi && 'bg-gray-300/60',
                    dropTarget === `${dateKey(d)}:${slot}` && 'bg-kaleiopi-purple-200/70',
                  )}
                  style={{ top: slot * slotHeight, height: slotHeight }}
                />
              ))}
              {dayEvents.map((e) => {
                const { top, height } = placement(e, d);
                const movable = e.movable && !!onReschedule;
                return (
                  <div
                    key={e.id}
                    draggable={movable}
                    onDragStart={(ev) => { ev.dataTransfer.effectAllowed = 'move'; setDragged(e); }}
                    onDragEnd={() => { setDragged(null); setDropTarget(null); }}
                    title={`${e.title} · ${formatTime(e.startDate)}${e.endDate ? `–${formatTime(e.endDate)}` : ''}${movable ? ' · drag to move' : ''}`}
                    className={cx(
                      'absolute left-0.5 right-0.5 rounded px-1 overflow-hidden text-white text-[10px] leading-tight',
                      CALENDAR_COLORS[e.color].bg,
                      movable ? 'cursor-move' : 'pointer-events-none',
                      e.skipped && 'opacity-50',
                      dragged?.id === e.id && 'opacity-40',
                    )}
                    style={{ top, height }}
                  >
                    <div className="font-medium truncate">{e.title}</div>
                    {height >= 34 && <div className="truncate opacity-90">{formatTime(e.startDate)}</div>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
