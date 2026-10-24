import { useRef, type KeyboardEvent } from 'react';
import { CircleHelp } from 'lucide-react';
import { cx } from '../../utils/cx';

export type StudyRoomTab = 'materials' | 'flashcards' | 'quizzes' | 'language' | 'notes' | 'practice' | 'mindmaps';

export const STUDY_ROOM_TABS: { value: StudyRoomTab; label: string; emoji: string }[] = [
  { value: 'materials', label: 'Materials', emoji: '📁' },
  { value: 'flashcards', label: 'Flashcards', emoji: '🃏' },
  { value: 'quizzes', label: 'Quizzes', emoji: '📝' },
  { value: 'language', label: 'Speak & Listen', emoji: '🗣️' },
  { value: 'notes', label: 'Notes', emoji: '✍️' },
  { value: 'practice', label: 'Mixed Practice', emoji: '🔀' },
  { value: 'mindmaps', label: 'Mind Maps', emoji: '🧠' },
];

export interface StudyRoomTabsProps {
  value: StudyRoomTab;
  onChange: (tab: StudyRoomTab) => void;
  /** Reorder or drop tabs; defaults to all seven. */
  tabs?: typeof STUDY_ROOM_TABS;
  /** Shows a "?" after the tabs that replays the whole study room tour. */
  onReplayTour?: () => void;
  /** Prefix for tab ids, so a panel can point back with `aria-labelledby={`${idPrefix}-${tab}`}`. */
  idPrefix?: string;
  className?: string;
}

/** The study room's underlined tab bar. Scrolls sideways on narrow screens;
 * arrow keys move between tabs. */
export function StudyRoomTabs({ value, onChange, tabs = STUDY_ROOM_TABS, onReplayTour, idPrefix = 'study-room-tab', className }: StudyRoomTabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const index = (next + tabs.length) % tabs.length;
    refs.current[index]?.focus();
    onChange(tabs[index].value);
  };

  return (
    <div className={cx('flex items-end gap-4 mb-6 border-b border-gray-200 overflow-x-auto [-webkit-overflow-scrolling:touch] pr-4', className)}>
      <div role="tablist" aria-label="Study materials" className="flex gap-4">
        {tabs.map((tab, i) => {
          const selected = tab.value === value;
          return (
            <button
              key={tab.value}
              ref={(el) => { refs.current[i] = el; }}
              id={`${idPrefix}-${tab.value}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cx(
                'pb-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors flex-shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400 rounded-t',
                selected ? 'border-kaleiopi-purple-600 text-kaleiopi-purple-700' : 'border-transparent text-gray-400 hover:text-gray-600',
              )}
            >
              <span aria-hidden="true">{tab.emoji} </span>
              {tab.label}
            </button>
          );
        })}
      </div>
      {onReplayTour && (
        <button
          type="button"
          onClick={onReplayTour}
          aria-label="Replay the Study Room tour"
          title="Replay the Study Room tour"
          className="min-w-11 min-h-11 flex-shrink-0 inline-flex items-center justify-center rounded-full text-gray-400 hover:text-kaleiopi-purple-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400"
        >
          <CircleHelp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
