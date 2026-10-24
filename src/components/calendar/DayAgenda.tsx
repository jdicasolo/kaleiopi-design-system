import type { ReactNode } from 'react';
import { CalendarX2, Download, X } from 'lucide-react';
import { Card } from '../Card';
import { CALENDAR_COLORS } from './calendarColors';
import { formatTime, toDate } from './calendarUtils';
import type { CalendarEvent } from './types';
import { cx } from '../../utils/cx';

export interface EventActions {
  /** Delete an event the user owns (manual, blocked time, imported). */
  onDelete?: () => void;
  /** Download a study session as .ics for Google, Apple, or Outlook. */
  onExport?: () => void;
  /** Take a shared session (or its whole series) off the user's calendar only. */
  onRemove?: () => void;
}

export interface CalendarEventCardProps extends EventActions {
  event: CalendarEvent;
  /** Renders `href` events as links; pass your router's Link. Defaults to <a>. */
  renderLink?: (href: string, children: ReactNode) => ReactNode;
}

function IconAction({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); onClick(); }}
      className={cx('p-0.5 rounded text-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400', danger ? 'hover:text-red-600' : 'hover:text-kaleiopi-purple-600')}
    >
      {children}
    </button>
  );
}

/** One event in the day list: time, title, location, source chip, and status chips. */
export function CalendarEventCard({ event: e, onDelete, onExport, onRemove, renderLink }: CalendarEventCardProps) {
  const start = toDate(e.start);
  const end = e.end ? toDate(e.end) : null;
  const body = (
    <div className={cx('border-l-4 pl-3', CALENDAR_COLORS[e.color].border, e.skipped && 'opacity-50')}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-gray-400">{e.allDay ? 'All day' : `${formatTime(start)}${end ? ` – ${formatTime(end)}` : ''}`}</p>
        {(onExport || onRemove || onDelete) && (
          <div className="flex items-center gap-1 flex-shrink-0">
            {onExport && <IconAction label={`Export "${e.title}" to .ics`} onClick={onExport}><Download className="w-3.5 h-3.5" /></IconAction>}
            {onRemove && <IconAction danger label={e.recurring ? `Remove "${e.title}" series from My Calendar` : `Remove "${e.title}" from My Calendar`} onClick={onRemove}><CalendarX2 className="w-3.5 h-3.5" /></IconAction>}
            {onDelete && <IconAction danger label={`Delete "${e.title}"`} onClick={onDelete}><X className="w-3.5 h-3.5" /></IconAction>}
          </div>
        )}
      </div>
      <p className="text-sm font-medium text-gray-900">
        {e.recurring && <span title="Part of a recurring series">🔁 </span>}
        {e.title}
      </p>
      {e.location && <p className="text-xs text-gray-500 mt-0.5"><span aria-hidden="true">📍 </span>{e.location}</p>}
      <div className="flex items-center gap-1 mt-1 flex-wrap">
        <span className={cx('inline-block text-[10px] px-1.5 py-0.5 rounded-full', CALENDAR_COLORS[e.color].chip)}>{e.source}</span>
        {e.hasAgenda && <span className="inline-block text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700" title="This session has a saved agenda">📋 Agenda saved</span>}
        {e.skipped && <span className="inline-block text-[10px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800" title="You're skipping this occurrence">🙈 Skipping</span>}
      </div>
    </div>
  );
  if (!e.href) return body;
  if (renderLink) return <>{renderLink(e.href, body)}</>;
  return <a href={e.href} className="block hover:opacity-80 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">{body}</a>;
}

export interface DayAgendaProps {
  date: Date;
  /** The day's events, already sorted (all-day first, then by start). */
  events: CalendarEvent[];
  /** Which actions each event offers. */
  eventActions?: (event: CalendarEvent) => EventActions;
  renderLink?: CalendarEventCardProps['renderLink'];
  className?: string;
}

/** The sidebar card listing the selected day's events. */
export function DayAgenda({ date, events, eventActions, renderLink, className }: DayAgendaProps) {
  return (
    <Card padding="sm" className={className}>
      <h3 className="font-semibold text-gray-900 mb-3">{date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
      {events.length === 0 ? (
        <p className="text-sm text-gray-400">No events this day.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((e) => <li key={e.id}><CalendarEventCard event={e} renderLink={renderLink} {...eventActions?.(e)} /></li>)}
        </ul>
      )}
    </Card>
  );
}
