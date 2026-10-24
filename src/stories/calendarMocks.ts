// Sample data for the Calendar & Schedule stories: the week of Oct 19, 2026, as Maya Patel.
import type { CalendarEvent, CalendarSource, ScheduleCourse, WeeklySchedule } from '../components/calendar';

/** Stories pin "today" so the sample week always lines up. Wednesday. */
export const TODAY = new Date(2026, 9, 21);

const at = (day: number, h: number, m = 0) => new Date(2026, 9, day, h, m);

export const EVENTS: CalendarEvent[] = [
  // Class schedule (blue), Mon/Wed/Fri lecture + Tue lab.
  ...[19, 21, 23].map((d) => ({ id: `cls-473-${d}`, title: 'CMPSC 473', start: at(d, 10, 10), end: at(d, 11, 0), color: 'blue' as const, source: 'Class schedule', location: 'Westgate E201', recurring: true })),
  { id: 'cls-lab', title: 'CMPSC 473 Lab', start: at(20, 13, 35), end: at(20, 15, 30), color: 'blue', source: 'Class schedule', location: 'Westgate W135', recurring: true },
  ...[20, 22].map((d) => ({ id: `cls-stat-${d}`, title: 'STAT 318', start: at(d, 9, 0), end: at(d, 10, 15), color: 'blue' as const, source: 'Class schedule', location: 'Thomas 102', recurring: true })),
  // Study sessions (purple).
  { id: 'sess-1', title: 'Midterm review', start: at(21, 19, 0), end: at(21, 20, 30), color: 'purple', source: '👥 Midterm Crew session', location: 'Pattee Library 203', hasAgenda: true, href: '#chat-12' },
  { id: 'sess-2', title: 'Weekly problem set', start: at(23, 15, 0), end: at(23, 16, 30), color: 'purple', source: '👥 Midterm Crew session', recurring: true, skipped: true, href: '#chat-12' },
  // Study plan (teal) and activities (gold), movable.
  { id: 'plan-1', title: 'CMPSC 473 · flashcards', start: at(19, 16, 0), end: at(19, 16, 30), color: 'teal', source: 'Study plan', movable: true },
  { id: 'plan-2', title: 'CMPSC 473 · deep work', start: at(22, 14, 0), end: at(22, 14, 50), color: 'teal', source: 'Study plan', movable: true },
  { id: 'act-1', title: 'Practice quiz: deadlock', start: at(24, 11, 0), end: at(24, 11, 30), color: 'gold', source: 'Study activities', movable: true },
  // Blocked time and imported calendars.
  { id: 'block-1', title: 'Shift at the HUB', start: at(22, 17, 0), end: at(22, 21, 0), color: 'gray', source: 'Blocked time', movable: true },
  { id: 'canvas-1', title: 'Project 2 due', start: '2026-10-23', allDay: true, color: 'pink', source: 'Canvas' },
  { id: 'canvas-2', title: 'Quiz 6 opens', start: '2026-10-21', allDay: true, color: 'pink', source: 'Canvas' },
  { id: 'gcal-1', title: 'Dentist', start: at(21, 8, 0), end: at(21, 8, 45), color: 'navy', source: 'Google Calendar', location: 'State College Dental' },
  // A busy day later in the month, for "+N more".
  ...[9, 11, 13, 15].map((h, i) => ({ id: `busy-${i}`, title: ['Office hours', 'Lab report', 'Reading', 'Club meeting'][i], start: at(28, h), end: at(28, h + 1), color: (['purple', 'teal', 'gold', 'navy'] as const)[i], source: 'Study plan' })),
];

export const SOURCES: CalendarSource[] = [
  { id: 'sessions', name: 'Study sessions', color: 'purple', eventCount: 2 },
  { id: 'classes', name: 'Class schedule', color: 'blue', eventCount: 6, removable: true },
  { id: 'plan', name: 'Study plan', color: 'teal', eventCount: 2, removable: true },
  { id: 'activities', name: 'Study activities', color: 'gold', eventCount: 1, removable: true },
  { id: 'canvas', name: 'Canvas', color: 'pink', eventCount: 2, syncable: true, removable: true },
  { id: 'gcal', name: 'Google Calendar', color: 'navy', eventCount: 1, syncable: true, removable: true },
];

export const COURSES: ScheduleCourse[] = [
  { id: 1, code: 'CMPSC 473', name: 'Operating Systems' },
  { id: 2, code: 'STAT 318', name: 'Elementary Probability' },
  { id: 3, code: 'ENGL 202C', name: 'Technical Writing' },
];

const h = (hour: number, min = 0) => hour * 60 + min;

export const SCHEDULE: WeeklySchedule = {
  classes: [
    ...[0, 2, 4].map((day) => ({ day, startMinute: h(10, 15), endMinute: h(11), label: 'CMPSC 473', courseId: 1 })),
    { day: 1, startMinute: h(13, 30), endMinute: h(15, 30), label: 'CMPSC 473', courseId: 1 },
    ...[1, 3].map((day) => ({ day, startMinute: h(9), endMinute: h(10, 15), label: 'STAT 318', courseId: 2 })),
  ],
  busy: [
    { day: 3, startMinute: h(17), endMinute: h(21), label: 'HUB shift' },
    { day: 5, startMinute: h(10), endMinute: h(14), label: 'HUB shift' },
  ],
  study: [
    ...[0, 2].map((day) => ({ day, startMinute: h(14), endMinute: h(17), label: 'Library' })),
    { day: 1, startMinute: h(19), endMinute: h(21) },
    { day: 6, startMinute: h(13), endMinute: h(16), label: 'Library' },
  ],
};
