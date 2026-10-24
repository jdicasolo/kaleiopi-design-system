export type ScheduleSection = 'classes' | 'busy' | 'study';

export interface ScheduleSectionStyle {
  key: ScheduleSection;
  label: string;
  /** Instructions in the banner above the grid. */
  description: string;
  dot: string;
  /** Selected tab and banner. */
  banner: string;
  /** Cell color while this section is being edited. */
  activeCell: string;
  /** Cell color while another section is being edited. */
  inactiveCell: string;
  /** Empty cell hover while editing this section. */
  hoverCell: string;
  /** Text color for a block's label inside the grid. */
  cellText: string;
  chip: string;
  tipButton: string;
  /** Day toggles and primary button in the block dialog. */
  dayOn: string;
  button: string;
}

// Classes are blue, other commitments gold, study availability teal. Literal
// class strings so Tailwind generates them. Labels on light cells use navy text.
export const SCHEDULE_SECTIONS: ScheduleSectionStyle[] = [
  {
    key: 'classes',
    label: 'Class schedule',
    description: "Drag to block off when a class meets — you'll be asked which course, and can apply it to other days at once.",
    dot: 'bg-kaleiopi-blue-700',
    banner: 'bg-kaleiopi-blue-50 border-kaleiopi-blue-200 text-kaleiopi-blue-800',
    activeCell: 'bg-kaleiopi-blue-700',
    inactiveCell: 'bg-kaleiopi-blue-300',
    hoverCell: 'hover:bg-kaleiopi-blue-100',
    cellText: 'text-white',
    chip: 'bg-kaleiopi-blue-50 text-kaleiopi-blue-800',
    tipButton: 'bg-white border-kaleiopi-blue-200 text-kaleiopi-blue-800 hover:bg-kaleiopi-blue-100',
    dayOn: 'bg-kaleiopi-blue-700 border-kaleiopi-blue-700 text-white',
    button: 'bg-kaleiopi-blue-700 hover:bg-kaleiopi-blue-800 text-white',
  },
  {
    key: 'busy',
    label: 'Other commitments',
    description: "Drag to block off work, sports, or anything else that makes you unavailable — you'll be asked to label it and can apply it to other days at once.",
    dot: 'bg-kaleiopi-gold-500',
    banner: 'bg-kaleiopi-gold-50 border-kaleiopi-gold-200 text-kaleiopi-gold-900',
    activeCell: 'bg-kaleiopi-gold-400',
    inactiveCell: 'bg-kaleiopi-gold-200',
    hoverCell: 'hover:bg-kaleiopi-gold-100',
    cellText: 'text-kaleiopi-navy',
    chip: 'bg-kaleiopi-gold-50 text-kaleiopi-gold-900',
    tipButton: 'bg-white border-kaleiopi-gold-200 text-kaleiopi-gold-900 hover:bg-kaleiopi-gold-100',
    dayOn: 'bg-kaleiopi-gold-400 border-kaleiopi-gold-400 text-kaleiopi-navy',
    button: 'bg-kaleiopi-gold-400 hover:bg-kaleiopi-gold-500 text-kaleiopi-navy',
  },
  {
    key: 'study',
    label: 'Study availability',
    description: "Drag to block off windows when you're open to meet with a study partner — you'll be asked to label it and can apply it to other days at once.",
    dot: 'bg-kaleiopi-teal-700',
    banner: 'bg-kaleiopi-teal-50 border-kaleiopi-teal-200 text-kaleiopi-teal-900',
    activeCell: 'bg-kaleiopi-teal-700',
    inactiveCell: 'bg-kaleiopi-teal-100',
    hoverCell: 'hover:bg-kaleiopi-teal-50',
    cellText: 'text-kaleiopi-navy',
    chip: 'bg-kaleiopi-teal-50 text-kaleiopi-teal-900',
    tipButton: 'bg-white border-kaleiopi-teal-200 text-kaleiopi-teal-900 hover:bg-kaleiopi-teal-100',
    dayOn: 'bg-kaleiopi-teal-800 border-kaleiopi-teal-800 text-white',
    button: 'bg-kaleiopi-teal-800 hover:bg-kaleiopi-teal-900 text-white',
  },
];

export const sectionStyle = (key: ScheduleSection) => SCHEDULE_SECTIONS.find((s) => s.key === key)!;

/** The app's one-time tips for the commitments and study tabs. */
export const SCHEDULE_TIPS: Partial<Record<ScheduleSection, { icon: string; title: string; message: string }>> = {
  busy: {
    icon: '💡',
    title: 'Keep this list to steady commitments',
    message: 'Only block off things that happen every week — a job shift, team practice, a recurring meeting — not one-off plans. The more you block here, the less availability you have left to match with people.',
  },
  study: {
    icon: '🎯',
    title: 'List as much availability as you can',
    message: "The more study time you mark, the more chances you have to match with someone whose schedule overlaps with yours. Try to include every window you could realistically meet, even if you won't use all of it.",
  },
};
