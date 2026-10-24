import type { CalendarColor } from './calendarColors';

export interface CalendarEvent {
  id: string;
  title: string;
  /** Date, ISO instant, or "YYYY-MM-DD" for all-day events. */
  start: Date | string;
  end?: Date | string | null;
  allDay?: boolean;
  color: CalendarColor;
  /** Which calendar it came from: "Study session", "👥 Midterm Crew session", "Canvas"… */
  source: string;
  location?: string | null;
  /** Part of a recurring series (shows 🔁). */
  recurring?: boolean;
  /** The user is skipping this occurrence (dimmed, "🙈 Skipping"). */
  skipped?: boolean;
  /** The session has a saved agenda ("📋 Agenda saved"). */
  hasAgenda?: boolean;
  /** Can be dragged to a new day or time: manual events, blocked time, study plans. */
  movable?: boolean;
  /** Opens on click, e.g. the session's chat. */
  href?: string;
}

export type CalendarView = 'day' | 'week' | 'month';

/** A resolved event with real Dates, used internally by the views. */
export interface PlacedEvent extends CalendarEvent {
  startDate: Date;
  endDate: Date | null;
}
