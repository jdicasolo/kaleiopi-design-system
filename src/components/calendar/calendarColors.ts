export type CalendarColor = 'purple' | 'blue' | 'teal' | 'gold' | 'pink' | 'navy' | 'gray';

export interface CalendarColorClasses {
  /** Event blocks; white text on it meets AA. */
  bg: string;
  /** Pale chip with dark text, for source labels. */
  chip: string;
  /** Left accent on event cards. */
  border: string;
  /** Legend dot. */
  dot: string;
}

// Literal class strings so Tailwind generates them.
export const CALENDAR_COLORS: Record<CalendarColor, CalendarColorClasses> = {
  purple: { bg: 'bg-kaleiopi-purple-600', chip: 'bg-kaleiopi-purple-50 text-kaleiopi-purple-700', border: 'border-kaleiopi-purple-600', dot: 'bg-kaleiopi-purple-600' },
  blue: { bg: 'bg-kaleiopi-blue-700', chip: 'bg-kaleiopi-blue-50 text-kaleiopi-blue-800', border: 'border-kaleiopi-blue-700', dot: 'bg-kaleiopi-blue-700' },
  teal: { bg: 'bg-kaleiopi-teal-800', chip: 'bg-kaleiopi-teal-50 text-kaleiopi-teal-900', border: 'border-kaleiopi-teal-800', dot: 'bg-kaleiopi-teal-800' },
  gold: { bg: 'bg-kaleiopi-gold-800', chip: 'bg-kaleiopi-gold-50 text-kaleiopi-gold-900', border: 'border-kaleiopi-gold-800', dot: 'bg-kaleiopi-gold-600' },
  pink: { bg: 'bg-kaleiopi-pink-600', chip: 'bg-kaleiopi-pink-50 text-kaleiopi-pink-800', border: 'border-kaleiopi-pink-600', dot: 'bg-kaleiopi-pink-600' },
  navy: { bg: 'bg-kaleiopi-navy', chip: 'bg-kaleiopi-navy-50 text-kaleiopi-navy', border: 'border-kaleiopi-navy', dot: 'bg-kaleiopi-navy' },
  gray: { bg: 'bg-gray-600', chip: 'bg-gray-100 text-gray-700', border: 'border-gray-500', dot: 'bg-gray-500' },
};

/** The app's fixed category colors. Imported calendars rotate through IMPORTED_CALENDAR_COLORS. */
export const CALENDAR_CATEGORY_COLORS = {
  studySession: 'purple',
  classSchedule: 'blue',
  studyPlan: 'teal',
  studyActivities: 'gold',
} as const satisfies Record<string, CalendarColor>;

export const IMPORTED_CALENDAR_COLORS: CalendarColor[] = ['pink', 'navy', 'gray'];
