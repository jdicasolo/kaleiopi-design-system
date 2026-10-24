import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Modal } from '../Modal';
import { ScheduleBlockDialog, type ScheduleBlockTag, type ScheduleCourse } from './ScheduleBlockDialog';
import { WEEKDAYS, WEEKDAY_NAMES, minuteLabel } from './calendarUtils';
import { SCHEDULE_SECTIONS, SCHEDULE_TIPS, sectionStyle, type ScheduleSection } from './scheduleSections';
import { cx } from '../../utils/cx';

export interface ScheduleBlock {
  /** 0 = Monday … 6 = Sunday. */
  day: number;
  /** Minutes after midnight. */
  startMinute: number;
  endMinute: number;
  label?: string;
  courseId?: ScheduleCourse['id'] | null;
}

export type WeeklySchedule = Record<ScheduleSection, ScheduleBlock[]>;

export const EMPTY_SCHEDULE: WeeklySchedule = { classes: [], busy: [], study: [] };

export interface WeeklyScheduleEditorProps {
  /** Controlled schedule; or start from `defaultValue`. */
  value?: WeeklySchedule;
  defaultValue?: WeeklySchedule;
  onChange?: (schedule: WeeklySchedule) => void;
  /** Courses offered when labelling a class block. */
  courses?: ScheduleCourse[];
  /** "Save schedule". Return a promise to show Saving… then Saved!; reject to keep the button enabled. */
  onSave?: (schedule: WeeklySchedule) => Promise<unknown> | void;
  /** "📆 Import to Calendar", shown on the class tab once it has blocks. */
  onImportToCalendar?: () => void;
  /** Controlled tab; or start from `defaultSection`. */
  section?: ScheduleSection;
  defaultSection?: ScheduleSection;
  onSectionChange?: (section: ScheduleSection) => void;
  /** Shown above the grid, e.g. a load error or "✓ Added 9 class events". */
  notice?: ReactNode;
  startHour?: number;
  endHour?: number;
  className?: string;
}

const SLOT_MIN = 15;
type Tag = ScheduleBlockTag | null;
interface Grid { on: boolean[][]; tags: Tag[][] }

const sameTag = (a: Tag, b: Tag) => (a?.courseId ?? null) === (b?.courseId ?? null) && (a?.label ?? '') === (b?.label ?? '');

function toGrid(blocks: ScheduleBlock[], base: number, slots: number): Grid {
  const on = Array.from({ length: 7 }, () => Array<boolean>(slots).fill(false));
  const tags = Array.from({ length: 7 }, () => Array<Tag>(slots).fill(null));
  for (const b of blocks) {
    const tag = b.courseId != null || b.label ? { courseId: b.courseId ?? null, label: b.label ?? '' } : null;
    for (let s = Math.round((b.startMinute - base) / SLOT_MIN); s < Math.round((b.endMinute - base) / SLOT_MIN); s++) {
      if (s >= 0 && s < slots) { on[b.day][s] = true; tags[b.day][s] = tag; }
    }
  }
  return { on, tags };
}

/** Merges runs of same-tag cells back into blocks. */
function toBlocks({ on, tags }: Grid, base: number): ScheduleBlock[] {
  const blocks: ScheduleBlock[] = [];
  on.forEach((row, day) => {
    let start: number | null = null;
    let tag: Tag = null;
    for (let s = 0; s <= row.length; s++) {
      const cell = s < row.length && row[s];
      if (cell && start !== null && sameTag(tags[day][s], tag)) continue;
      if (start !== null) {
        blocks.push({ day, startMinute: base + start * SLOT_MIN, endMinute: base + s * SLOT_MIN, ...(tag?.label && { label: tag.label }), ...(tag?.courseId != null && { courseId: tag.courseId }) });
        start = null;
      }
      if (cell) { start = s; tag = tags[day][s]; }
    }
  });
  return blocks;
}

const hours = (slots: number) => (slots / (60 / SLOT_MIN)).toFixed(1).replace(/\.0$/, '');

/** "My Schedule": paint class times, other commitments, and study availability
 * onto a week of 15-minute slots. Drag to add a block (then label it); click or
 * drag over a block in the current section to erase it. */
export function WeeklyScheduleEditor({
  value,
  defaultValue = EMPTY_SCHEDULE,
  onChange,
  courses,
  onSave,
  onImportToCalendar,
  section: sectionProp,
  defaultSection = 'classes',
  onSectionChange,
  notice,
  startHour = 6,
  endHour = 24,
  className,
}: WeeklyScheduleEditorProps) {
  const base = startHour * 60;
  const slots = (endHour - startHour) * (60 / SLOT_MIN);
  const [own, setOwn] = useState(defaultValue);
  const schedule = value ?? own;
  const [ownSection, setOwnSection] = useState(defaultSection);
  const active = sectionProp ?? ownSection;
  const style = sectionStyle(active);

  const grids = useMemo(
    () => ({ classes: toGrid(schedule.classes, base, slots), busy: toGrid(schedule.busy, base, slots), study: toGrid(schedule.study, base, slots) }),
    [schedule, base, slots],
  );

  const [drag, setDrag] = useState<{ mode: 'add'; day: number; from: number; to: number } | { mode: 'erase' } | null>(null);
  const [pending, setPending] = useState<{ section: ScheduleSection; day: number; startMinute: number; endMinute: number } | null>(null);
  const [tipOpen, setTipOpen] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const dragRef = useRef(drag);
  dragRef.current = drag;

  const commit = (next: WeeklySchedule) => {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  const updateSection = (key: ScheduleSection, edit: (g: Grid) => void) => {
    const g = { on: grids[key].on.map((r) => [...r]), tags: grids[key].tags.map((r) => [...r]) };
    edit(g);
    commit({ ...schedule, [key]: toBlocks(g, base) });
  };

  const selectSection = (key: ScheduleSection) => {
    if (sectionProp === undefined) setOwnSection(key);
    onSectionChange?.(key);
  };

  // Higher sections can't paint over lower ones: commitments skip class time,
  // study availability skips both.
  const locked = (day: number, s: number) =>
    (active === 'busy' && grids.classes.on[day][s]) || (active === 'study' && (grids.classes.on[day][s] || grids.busy.on[day][s]));

  const erase = (day: number, s: number) => {
    if (!grids[active].on[day][s]) return;
    updateSection(active, (g) => { g.on[day][s] = false; g.tags[day][s] = null; });
  };

  const onDown = (day: number, s: number) => {
    if (locked(day, s)) return;
    if (grids[active].on[day][s]) {
      setDrag({ mode: 'erase' });
      erase(day, s);
    } else {
      setDrag({ mode: 'add', day, from: s, to: s });
    }
  };
  const onEnter = (day: number, s: number) => {
    const d = dragRef.current;
    if (!d) return;
    if (d.mode === 'erase') erase(day, s);
    else if (day === d.day) setDrag({ ...d, to: s });
  };

  useEffect(() => {
    if (!drag) return;
    const finish = () => {
      const d = dragRef.current;
      setDrag(null);
      if (d?.mode === 'add') {
        const lo = Math.min(d.from, d.to);
        const hi = Math.max(d.from, d.to) + 1;
        setPending({ section: active, day: d.day, startMinute: base + lo * SLOT_MIN, endMinute: base + hi * SLOT_MIN });
      }
    };
    window.addEventListener('mouseup', finish);
    return () => window.removeEventListener('mouseup', finish);
  }, [drag !== null, active, base]);

  const applyBlock = (days: number[], tag: ScheduleBlockTag) => {
    if (!pending) return;
    const lo = (pending.startMinute - base) / SLOT_MIN;
    const hi = (pending.endMinute - base) / SLOT_MIN;
    updateSection(pending.section, (g) => {
      for (const d of days) for (let s = lo; s < hi; s++) { g.on[d][s] = true; g.tags[d][s] = tag; }
    });
    setPending(null);
  };

  const save = async () => {
    if (!onSave) return;
    setSaveState('saving');
    try {
      await onSave(schedule);
      setSaveState('saved');
      setTimeout(() => setSaveState((s) => (s === 'saved' ? 'idle' : s)), 2500);
    } catch {
      setSaveState('idle');
    }
  };

  const preview = (day: number, s: number) => drag?.mode === 'add' && drag.day === day && s >= Math.min(drag.from, drag.to) && s <= Math.max(drag.from, drag.to);

  const owner = (day: number, s: number): ScheduleSection | null =>
    grids.classes.on[day][s] ? 'classes' : grids.busy.on[day][s] ? 'busy' : grids.study.on[day][s] ? 'study' : null;

  const cellClass = (day: number, s: number) => {
    if (preview(day, s)) return cx(style.inactiveCell, 'cursor-pointer');
    const who = owner(day, s);
    if (who) return cx(who === active ? sectionStyle(who).activeCell : sectionStyle(who).inactiveCell, who === active ? 'cursor-pointer' : 'cursor-default');
    if (locked(day, s)) return 'bg-gray-100 cursor-default';
    return cx('bg-gray-50 cursor-pointer', style.hoverCell);
  };

  // A block's label shows once, in its top cell.
  const blockStartLabel = (day: number, s: number) => {
    const who = owner(day, s);
    if (!who) return null;
    const tag = grids[who].tags[day][s];
    if (!tag?.label) return null;
    if (s > 0 && owner(day, s - 1) === who && sameTag(grids[who].tags[day][s - 1], tag)) return null;
    // Faded blocks from other sections are light, so their labels go navy.
    return { text: tag.label, color: who === active ? sectionStyle(who).cellText : 'text-kaleiopi-navy' };
  };

  const hoursByLabel = (key: ScheduleSection) => {
    const totals = new Map<string, number>();
    grids[key].on.forEach((row, day) => row.forEach((on, s) => {
      if (on) { const l = grids[key].tags[day][s]?.label || 'Unlabeled'; totals.set(l, (totals.get(l) ?? 0) + 1); }
    }));
    return [...totals];
  };
  const totalSlots = (key: ScheduleSection) => grids[key].on.flat().filter(Boolean).length;
  const tip = SCHEDULE_TIPS[active];
  const slotRows = Array.from({ length: slots }, (_, s) => s);

  return (
    <div className={className}>
      <div role="tablist" aria-label="Schedule section" className="flex flex-wrap gap-2 mb-6">
        {SCHEDULE_SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={active === s.key}
            onClick={() => selectSection(s.key)}
            className={cx(
              'flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400',
              active === s.key ? s.banner : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700',
            )}
          >
            <span aria-hidden="true" className={cx('w-2.5 h-2.5 rounded-full flex-shrink-0', s.dot)} />
            {s.label}
          </button>
        ))}
      </div>

      <div className={cx('rounded-xl border px-4 py-3 mb-5 flex items-start gap-3 flex-wrap', style.banner)}>
        <span aria-hidden="true" className={cx('w-3 h-3 rounded-sm mt-0.5 flex-shrink-0', style.dot)} />
        <div className="flex-1 min-w-[12rem]">
          <p className="font-semibold text-sm">{style.label}</p>
          <p className="text-sm opacity-90 mt-0.5">{style.description}</p>
        </div>
        {tip && (
          <button type="button" onClick={() => setTipOpen(true)} className={cx('flex-shrink-0 border text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap', style.tipButton)}>
            <span aria-hidden="true">{tip.icon} </span>Tip
          </button>
        )}
        {active === 'classes' && onImportToCalendar && totalSlots('classes') > 0 && (
          <button type="button" onClick={onImportToCalendar} className={cx('flex-shrink-0 border text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap', style.tipButton)}>
            <span aria-hidden="true">📆 </span>Import to Calendar
          </button>
        )}
      </div>

      {notice && <div className="mb-4">{notice}</div>}

      <div className="overflow-x-auto">
        <div className="overflow-y-auto max-h-[480px] rounded border border-gray-100">
          <table className="w-full text-xs border-collapse select-none">
            <caption className="sr-only">Weekly schedule from {minuteLabel(base)} to {minuteLabel(endHour * 60)}, in 15-minute slots. Drag with a mouse to add or erase time.</caption>
            <thead className="sticky top-0 bg-white z-10">
              <tr>
                <th className="w-14 border-b border-gray-100"><span className="sr-only">Time</span></th>
                {WEEKDAYS.map((d, i) => <th key={d} scope="col" abbr={WEEKDAY_NAMES[i]} className="text-center text-gray-500 font-semibold py-2 border-b border-gray-100">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {slotRows.map((s) => {
                const hourStart = s % (60 / SLOT_MIN) === 0;
                return (
                  <tr key={s}>
                    <th scope="row" className={cx('text-right pr-2 text-gray-400 font-normal w-14 align-middle leading-none', hourStart && 'border-t border-gray-200')}>
                      {hourStart ? minuteLabel(base + s * SLOT_MIN) : <span className="sr-only">{minuteLabel(base + s * SLOT_MIN)}</span>}
                    </th>
                    {WEEKDAYS.map((_, day) => {
                      const label = blockStartLabel(day, s);
                      const who = owner(day, s);
                      return (
                        <td
                          key={day}
                          title={who ? grids[who].tags[day][s]?.label || undefined : undefined}
                          onMouseDown={(e) => { if (e.button === 0) onDown(day, s); }}
                          onMouseEnter={() => onEnter(day, s)}
                          className={cx('relative border-l border-gray-100 h-3 transition-colors', hourStart && 'border-t border-gray-200', cellClass(day, s))}
                        >
                          {label && <span className={cx('absolute inset-x-0.5 top-0 text-[9px] leading-3 font-semibold truncate pointer-events-none', label.color)}>{label.text}</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-5 mt-4 text-xs text-gray-500 flex-wrap">
        {SCHEDULE_SECTIONS.map((s) => (
          <div key={s.key}>
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className={cx('w-3 h-3 rounded-sm inline-block', s.activeCell)} />
              {hours(totalSlots(s.key))}h {s.key === 'classes' ? 'classes' : s.label.toLowerCase()}
            </span>
            {active === s.key && hoursByLabel(s.key).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5 ml-4">
                {hoursByLabel(s.key).map(([label, n]) => (
                  <span key={label} className={cx('px-1.5 py-0.5 rounded-full text-[10px] font-mono', s.chip)}>{label} · {hours(n)}h</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {onSave && (
        <div className="flex justify-between items-center gap-3 mt-6 flex-wrap">
          <p className="text-xs text-amber-700">{active === 'study' && '⚠️ Changing your study availability may change your match results.'}</p>
          <div className="flex items-center gap-3 flex-shrink-0">
            <span role="status" className="text-sm text-emerald-700 font-medium">{saveState === 'saved' && 'Saved!'}</span>
            <Button className="px-6" onClick={save} loading={saveState === 'saving'} loadingLabel="Saving…">Save schedule</Button>
          </div>
        </div>
      )}

      {pending && (
        <ScheduleBlockDialog
          key={`${pending.section}-${pending.day}-${pending.startMinute}-${pending.endMinute}`}
          open
          section={pending.section}
          day={pending.day}
          startMinute={pending.startMinute}
          endMinute={pending.endMinute}
          courses={courses}
          onConfirm={applyBlock}
          onCancel={() => setPending(null)}
        />
      )}

      {tip && (
        <Modal open={tipOpen} onClose={() => setTipOpen(false)} icon={tip.icon} title={tip.title} footer={<Button onClick={() => setTipOpen(false)}>Got it</Button>}>
          {tip.message}
        </Modal>
      )}
    </div>
  );
}
