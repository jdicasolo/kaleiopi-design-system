import { useId, useState } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from '../Modal';
import { WEEKDAYS, WEEKDAY_NAMES, minuteLabel } from './calendarUtils';
import { sectionStyle, type ScheduleSection } from './scheduleSections';
import { cx } from '../../utils/cx';

export interface ScheduleCourse {
  id: string | number;
  /** "CMPSC 473" — becomes the block's label. */
  code: string;
  name: string;
}

export interface ScheduleBlockTag {
  courseId: ScheduleCourse['id'] | null;
  label: string;
}

export interface ScheduleBlockDialogProps {
  open: boolean;
  section: ScheduleSection;
  /** 0 = Monday. Preselected in "Repeat on". */
  day: number;
  startMinute: number;
  endMinute: number;
  /** Class blocks pick one of these, or "Other" with a typed label. */
  courses?: ScheduleCourse[];
  onConfirm: (days: number[], tag: ScheduleBlockTag) => void;
  onCancel: () => void;
}

const COPY = {
  classes: { title: 'Which class is this?', placeholder: 'e.g. Lab, recitation' },
  busy: { title: 'Label this commitment', placeholder: 'e.g. Part-time job, soccer practice' },
  study: { title: 'Label this study block', placeholder: 'e.g. Library group, dorm study room' },
};

/** Names a block just dragged on the schedule and repeats it on other days. */
export function ScheduleBlockDialog({ open, section, day, startMinute, endMinute, courses = [], onConfirm, onCancel }: ScheduleBlockDialogProps) {
  const id = useId();
  const style = sectionStyle(section);
  const isClass = section === 'classes';
  const [choice, setChoice] = useState<'course' | 'other'>(isClass && courses.length > 0 ? 'course' : 'other');
  const [courseId, setCourseId] = useState(courses[0]?.id ?? null);
  const [label, setLabel] = useState('');
  const [days, setDays] = useState(() => new Set([day]));

  const toggleDay = (d: number) => setDays((prev) => {
    const next = new Set(prev);
    if (next.has(d)) next.delete(d);
    else next.add(d);
    return next;
  });

  // Class blocks need a course or a typed label; other blocks' labels are optional.
  const canSave = days.size > 0 && (!isClass || (choice === 'course' ? courseId !== null : label.trim().length > 0));
  const save = () => {
    if (!canSave) return;
    const sortedDays = [...days].sort();
    if (isClass && choice === 'course') {
      const course = courses.find((c) => c.id === courseId);
      if (course) onConfirm(sortedDays, { courseId: course.id, label: course.code });
    } else {
      onConfirm(sortedDays, { courseId: null, label: label.trim() });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={COPY[section].title}
      dismissOnBackdrop={false}
      footer={
        <>
          <Button variant="ghost" className="text-gray-500 hover:bg-gray-50" onClick={onCancel}>Cancel</Button>
          <button type="button" onClick={save} disabled={!canSave} className={cx('px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-kaleiopi-purple-400', style.button)}>
            Save block
          </button>
        </>
      }
    >
      <p className="text-xs text-gray-400 mb-4">{WEEKDAY_NAMES[day]} · {minuteLabel(startMinute)} – {minuteLabel(endMinute)}</p>

      {isClass && (
        <fieldset className="mb-3">
          <legend className="sr-only">Course</legend>
          <div className="space-y-1.5 max-h-40 overflow-y-auto border border-gray-100 rounded-lg p-2">
            {courses.length === 0 && <p className="text-xs text-gray-400 px-1 py-1">No courses added yet — use "Other" below, or add courses first from My Courses.</p>}
            {courses.map((c) => (
              <label key={c.id} className="flex items-center gap-2 px-1 py-1 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input type="radio" name={`${id}-course`} checked={choice === 'course' && courseId === c.id} onChange={() => { setChoice('course'); setCourseId(c.id); }} className="accent-kaleiopi-blue-700" />
                <span className="font-mono text-xs font-semibold text-gray-800">{c.code}</span>
                <span className="text-xs text-gray-500 truncate">{c.name}</span>
              </label>
            ))}
            <label className="flex items-center gap-2 px-1 py-1 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input type="radio" name={`${id}-course`} checked={choice === 'other'} onChange={() => setChoice('other')} className="accent-kaleiopi-blue-700" />
              <span className="text-xs font-semibold text-gray-800">Other</span>
            </label>
          </div>
        </fieldset>
      )}

      {(!isClass || choice === 'other') && (
        <div>
          <label htmlFor={`${id}-label`} className="block text-xs font-semibold text-gray-500 mb-1.5">{isClass ? 'Label' : 'Label (optional)'}</label>
          <Input id={`${id}-label`} autoFocus value={label} onChange={(e) => setLabel(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder={COPY[section].placeholder} />
        </div>
      )}

      <p className="text-xs font-semibold text-gray-500 mt-4 mb-1.5" id={`${id}-days`}>Repeat on</p>
      <div className="flex gap-1.5 flex-wrap" role="group" aria-labelledby={`${id}-days`}>
        {WEEKDAYS.map((name, d) => (
          <button
            key={name}
            type="button"
            aria-pressed={days.has(d)}
            aria-label={WEEKDAY_NAMES[d]}
            onClick={() => toggleDay(d)}
            className={cx('w-11 py-1.5 rounded-lg text-xs font-semibold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400', days.has(d) ? style.dayOn : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300')}
          >
            {name}
          </button>
        ))}
      </div>
    </Modal>
  );
}
