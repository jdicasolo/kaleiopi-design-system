import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CalendarView } from './types';
import { cx } from '../../utils/cx';

export interface CalendarToolbarProps {
  /** "Oct 20 – 26, 2026", "October 2026", or "Thursday, October 22". */
  label: string;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  views?: CalendarView[];
  /** Extra actions on the right, e.g. "✨ Auto-generate study schedule". */
  actions?: ReactNode;
  className?: string;
}

const navButton = 'w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400';

/** Prev / range label / next, Today, and the Day · Week · Month switch. */
export function CalendarToolbar({ label, view, onViewChange, onPrev, onNext, onToday, views = ['day', 'week', 'month'], actions, className }: CalendarToolbarProps) {
  return (
    <div className={cx('flex flex-wrap items-center justify-between gap-3 mb-4', className)}>
      <div className="flex items-center gap-3">
        <button type="button" onClick={onPrev} aria-label={`Previous ${view}`} className={navButton}><ChevronLeft className="w-4 h-4" /></button>
        <h2 className="font-semibold text-gray-900 min-w-[11rem] text-center" aria-live="polite">{label}</h2>
        <button type="button" onClick={onNext} aria-label={`Next ${view}`} className={navButton}><ChevronRight className="w-4 h-4" /></button>
        <button type="button" onClick={onToday} className="text-sm text-kaleiopi-purple-600 hover:underline font-medium ml-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">Today</button>
      </div>
      <div role="group" aria-label="Calendar view" className="flex gap-1 bg-gray-100 rounded-lg p-1">
        {views.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => onViewChange(v)}
            className={cx(
              'px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400',
              view === v ? 'bg-white text-kaleiopi-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700',
            )}
          >
            {v}
          </button>
        ))}
      </div>
      {actions}
    </div>
  );
}
