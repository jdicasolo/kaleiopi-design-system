import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../utils/cx';

export interface LearningTip {
  /** Bold lead-in, e.g. "Try to answer before you flip." */
  lead: string;
  text?: string;
}

export interface LearningTipsContent {
  title: string;
  emoji?: string;
  intro?: string;
  /** One unheaded group, or several under headings like Why / How to use them / When. */
  sections: { heading?: string; tips: LearningTip[] }[];
}

export interface LearningTipsProps extends LearningTipsContent {
  /** Controlled state. The app remembers each tab's choice; pass it back here. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Free-form body in place of `intro` and `sections`. */
  children?: ReactNode;
  className?: string;
}

/** Collapsible "What actually makes … work" panel at the top of a study tab. */
export function LearningTips({ title, emoji, intro, sections, collapsed, defaultCollapsed = false, onCollapsedChange, children, className }: LearningTipsProps) {
  const bodyId = useId();
  const [own, setOwn] = useState(defaultCollapsed);
  const isCollapsed = collapsed ?? own;
  const toggle = () => {
    if (collapsed === undefined) setOwn(!isCollapsed);
    onCollapsedChange?.(!isCollapsed);
  };

  return (
    <section className={cx('bg-kaleiopi-purple-50 rounded-2xl mb-6 overflow-hidden', className)}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={!isCollapsed}
        aria-controls={bodyId}
        className="w-full flex items-center justify-between gap-3 p-4 text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-kaleiopi-purple-400"
      >
        <h3 className="font-semibold text-kaleiopi-navy">
          {emoji && <span aria-hidden="true">{emoji} </span>}
          {title}
        </h3>
        <ChevronDown aria-hidden="true" className={cx('w-4 h-4 text-kaleiopi-purple-400 flex-shrink-0 transition-transform duration-200', isCollapsed && '-rotate-90')} />
      </button>
      <div id={bodyId} className={cx('grid transition-[grid-template-rows] duration-200 ease-in-out', isCollapsed ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]')} inert={isCollapsed || undefined}>
        <div className="overflow-hidden">
          <div className="px-4 pb-4">
            {children ?? (
              <>
                {intro && <p className="text-sm text-kaleiopi-purple-700 mb-2">{intro}</p>}
                <div className="space-y-3">
                  {sections.map((section, i) => (
                    <div key={section.heading ?? i}>
                      {section.heading && <p className="text-xs font-semibold text-kaleiopi-navy uppercase tracking-wide mb-1">{section.heading}</p>}
                      <ul className="space-y-1.5 text-sm text-kaleiopi-purple-800">
                        {section.tips.map((tip) => (
                          <li key={tip.lead} className="flex gap-1.5">
                            <span aria-hidden="true">•</span>
                            <span><strong>{tip.lead}</strong>{tip.text && ` ${tip.text}`}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// The app's tip copy for each tab, verbatim.

export const FLASHCARD_TIPS: LearningTipsContent = {
  emoji: '🧠',
  title: 'What actually makes flashcards work',
  intro: 'Flashcards seem simple — but a few small habits make the difference between cards that stick and cards you forget by tomorrow.',
  sections: [
    {
      tips: [
        { lead: 'Try to answer before you flip.', text: 'Struggling to retrieve it — even briefly — builds a stronger memory than re-reading the answer (the "testing effect").' },
        { lead: 'Space reviews out.', text: 'Seeing a card once today and again in 3 days beats seeing it 4 times today — spacing is what makes it stick long-term.' },
        { lead: 'One fact per card.', text: 'Cards that test a single idea are recalled far more reliably than ones bundling two or three facts together.' },
        { lead: 'Rate yourself honestly.', text: 'Marking something "known" when it was a guess just means you\'ll forget it before the next review actually happens.' },
      ],
    },
  ],
};

export const QUIZ_TIPS: LearningTipsContent = {
  emoji: '🧠',
  title: 'What actually makes quizzes work',
  intro: "Nobody loves testing themselves — but it's one of the fastest ways to find out what you actually know.",
  sections: [
    {
      heading: 'Why',
      tips: [
        { lead: 'Recalling beats rereading.', text: 'Pulling an answer from memory — not just recognizing it — is what strengthens it (the "testing effect"). Struggling a bit is a good sign, not a bad one.' },
        { lead: 'Quizzes reveal real gaps.', text: 'Notes can feel familiar without you actually being able to recall them — a quiz tests the difference.' },
      ],
    },
    {
      heading: 'How to use them',
      tips: [
        { lead: 'Answer before you check.', text: 'The attempt is what builds the memory, even if you get it wrong.' },
        { lead: 'Review why, not just right or wrong', text: '— especially for anything you missed.' },
        { lead: 'Mix topics', text: 'instead of drilling one at a time — interleaving helps you tell similar ideas apart.' },
      ],
    },
    {
      heading: 'When',
      tips: [
        { lead: 'After a first pass at the material', text: "— quizzing on something you haven't learned yet is just frustrating." },
        { lead: 'Space it out:', text: 'a few hours after lecture, then a day later, then a few days later — better than one cram session the night before.' },
      ],
    },
  ],
};

export const SPEAK_LISTEN_TIPS: LearningTipsContent = {
  emoji: '🗣️',
  title: 'Why shadowing works',
  sections: [
    {
      tips: [
        { lead: 'Listen, then repeat immediately.', text: 'Saying a phrase right after hearing it — "shadowing" — is one of the most effective ways to train pronunciation.' },
        { lead: "A rough attempt isn't a failing grade.", text: 'Try again as many times as you want — only you ever see your attempts.' },
        { lead: 'v1 checks words, not accent.', text: 'This free version confirms you said the right words; real pronunciation/accent scoring is a planned upgrade.' },
      ],
    },
  ],
};

export const MIXED_PRACTICE_TIPS: LearningTipsContent = {
  emoji: '🔀',
  title: 'What actually makes mixed practice work',
  intro: "Jumping between topics can feel chaotic at first — that's exactly what makes it effective.",
  sections: [
    {
      heading: 'Why',
      tips: [
        { lead: "It's harder on purpose.", text: 'Shuffling topics forces your brain to figure out which concept applies before it can even answer — that extra effort (interleaving) builds deeper understanding than drilling one topic on repeat.' },
        { lead: 'It matches real exams.', text: 'Tests rarely group all the questions on one concept together — mixed practice trains you to recognize which idea applies, not just recall facts.' },
      ],
    },
    {
      heading: 'How to use it',
      tips: [
        { lead: "Don't worry if it feels slower.", text: "That's the interleaving effect working, not a sign you're behind." },
        { lead: 'When you miss one, ask why you picked the wrong concept', text: '— mixed practice is often more about telling similar ideas apart than the raw facts.' },
        { lead: 'Mix topics that are easy to confuse,', text: "not totally unrelated ones — that's where the real benefit is." },
      ],
    },
    {
      heading: 'When',
      tips: [
        { lead: 'After some individual practice on each topic', text: "— mixed practice connects ideas you've already started learning, not ones you're seeing for the first time." },
        { lead: 'Especially useful in the final stretch before a test,', text: "once you've covered the material and need practice telling related concepts apart." },
      ],
    },
  ],
};
