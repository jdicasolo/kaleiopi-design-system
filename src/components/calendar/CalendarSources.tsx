import { RefreshCw, X } from 'lucide-react';
import { Card } from '../Card';
import { CALENDAR_COLORS, type CalendarColor } from './calendarColors';
import { cx } from '../../utils/cx';

export interface CalendarSource {
  id: string;
  name: string;
  color: CalendarColor;
  eventCount: number;
  /** Subscribed by URL, so it can be re-synced. */
  syncable?: boolean;
  /** Imported or generated, so it can be removed (not the user's own manual events). */
  removable?: boolean;
}

export interface CalendarSourcesProps {
  sources: CalendarSource[];
  /** Shows "+ Import". */
  onImport?: () => void;
  onSync?: (source: CalendarSource) => void;
  onRemove?: (source: CalendarSource) => void;
  className?: string;
}

/** "My calendars": each source's color, event count, and re-sync / remove. */
export function CalendarSources({ sources, onImport, onSync, onRemove, className }: CalendarSourcesProps) {
  return (
    <Card padding="sm" className={className}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">My calendars</h3>
        {onImport && <button type="button" onClick={onImport} className="text-sm text-kaleiopi-purple-600 hover:underline font-medium rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">+ Import</button>}
      </div>
      {sources.length === 0 ? (
        <p className="text-xs text-gray-400">No imported calendars yet.</p>
      ) : (
        <ul className="space-y-2">
          {sources.map((s) => (
            <li key={s.id} className="flex items-center gap-2 text-sm">
              <span aria-hidden="true" className={cx('w-2.5 h-2.5 rounded-full flex-shrink-0', CALENDAR_COLORS[s.color].dot)} />
              <span className="text-gray-700 flex-1 truncate">{s.name}</span>
              <span className="text-xs text-gray-400" aria-label={`${s.eventCount} events`}>{s.eventCount}</span>
              {s.syncable && onSync && (
                <button type="button" onClick={() => onSync(s)} title="Re-sync" aria-label={`Re-sync "${s.name}"`} className="p-0.5 rounded text-gray-400 hover:text-kaleiopi-purple-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
              {s.removable && onRemove && (
                <button type="button" onClick={() => onRemove(s)} title="Remove" aria-label={`Remove "${s.name}" calendar`} className="p-0.5 rounded text-gray-400 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export interface StudyHabitsCardProps {
  /** "Why these rules? →", which opens the study guide. */
  onLearnMore?: () => void;
  habits?: string[];
  className?: string;
}

export const STUDY_HABITS = [
  '2–3 hrs of study per hour of class',
  '25–35 min sessions for review/flashcards',
  '45–55 min sessions for deep work',
  'A 30 min break every 2 hours',
  "Spread sessions across the week — don't cram",
];

/** "📚 Smart study habits" rules of thumb beside the calendar. */
export function StudyHabitsCard({ onLearnMore, habits = STUDY_HABITS, className }: StudyHabitsCardProps) {
  return (
    <section className={cx('bg-kaleiopi-purple-50 rounded-2xl p-4', className)}>
      <h3 className="font-semibold text-kaleiopi-navy mb-2"><span aria-hidden="true">📚 </span>Smart study habits</h3>
      <ul className="space-y-1.5 text-sm text-kaleiopi-purple-800">
        {habits.map((h) => <li key={h} className="flex gap-1.5"><span aria-hidden="true">•</span>{h}</li>)}
      </ul>
      {onLearnMore && (
        <button type="button" onClick={onLearnMore} className="text-xs text-kaleiopi-purple-600 hover:underline font-medium mt-3 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">
          Why these rules? →
        </button>
      )}
    </section>
  );
}
