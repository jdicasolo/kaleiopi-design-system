import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { ProgressBar } from '../ProgressBar';
import { cx } from '../../utils/cx';

interface QuizQuestionBase {
  id: string | number;
  question: string;
  /** Groups the results breakdown, e.g. "Scheduling". */
  topic?: string | null;
  /** Shown once answered. */
  explanation?: string | null;
  /** The passage of the student's notes the question came from. */
  sourceExcerpt?: string | null;
}

export interface MultipleChoiceQuestion extends QuizQuestionBase {
  type: 'multiple_choice';
  choices: string[];
  correctIndex: number;
}

export interface ShortAnswerQuestion extends QuizQuestionBase {
  type: 'short_answer';
  /** Any of these phrasings counts; the first is shown as the expected answer. */
  acceptedAnswers: string[];
}

export type QuizQuestion = MultipleChoiceQuestion | ShortAnswerQuestion;

export type QuizAnswer =
  | { type: 'multiple_choice'; selected: number; correct: boolean }
  | { type: 'short_answer'; text: string; correct: boolean };

export interface QuizResult {
  score: number;
  total: number;
  /** One entry per question, in order. */
  answers: { questionId: QuizQuestion['id']; answer: QuizAnswer }[];
  missed: QuizQuestion[];
}

export interface QuizProps {
  title: string;
  questions: QuizQuestion[];
  /** AI quizzes show the "just practice" note and the review actions on the results. */
  aiGenerated?: boolean;
  /** Called on reaching the results, e.g. to log attempts for spaced repetition. */
  onComplete?: (result: QuizResult) => void;
  /** "📇 Add missed as flashcards". Return a promise; the button shows progress, then "✓ Added". */
  onAddMissedAsFlashcards?: (missed: QuizQuestion[]) => Promise<unknown> | void;
  /** "🔁 Follow-up quiz on missed topics". */
  onFollowUpQuiz?: (missed: QuizQuestion[]) => Promise<unknown> | void;
  /** Shows Close on the results (and in the header, when `showHeader`). */
  onClose?: () => void;
  /** Grades short answers; defaults to the app's lenient word-overlap match. */
  checkAnswer?: (answer: string, accepted: string[]) => boolean;
  /** Pause before revealing right/wrong, so answering feels considered. */
  revealDelayMs?: number;
  /** Hide when a surrounding Modal already shows the title. */
  showHeader?: boolean;
  className?: string;
}

// ---- Short-answer matching (the app's fuzzyMatch) -------------------------

const normalize = (s: string) => s.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
const tokens = (s: string) => new Set(normalize(s).split(' ').filter(Boolean));

/** True when the answer matches any accepted phrasing exactly, contains or is
 * contained by it, or shares enough words (Jaccard ≥ threshold). */
export function isAnswerCorrect(answer: string, accepted: string[], threshold = 0.55): boolean {
  const norm = normalize(answer);
  if (!norm) return false;
  const mine = tokens(answer);
  return accepted.some((a) => {
    const target = normalize(a);
    if (!target) return false;
    if (norm === target) return true;
    if (target.length > 3 && (norm.includes(target) || target.includes(norm))) return true;
    const theirs = tokens(a);
    let shared = 0;
    for (const t of mine) if (theirs.has(t)) shared++;
    const union = mine.size + theirs.size - shared;
    return union > 0 && shared / union >= threshold;
  });
}

// ---- Component -------------------------------------------------------------

const correctAnswerText = (q: QuizQuestion) => (q.type === 'multiple_choice' ? q.choices[q.correctIndex] : q.acceptedAnswers[0]) ?? '';

function SourceExcerpt({ text }: { text: string }) {
  return <p className="text-xs text-gray-400 italic mt-1">From your notes: “{text}”</p>;
}

function Verdict({ correct }: { correct: boolean }) {
  const Icon = correct ? Check : X;
  return (
    <span className={cx('inline-flex items-center gap-1 font-semibold', correct ? 'text-emerald-700' : 'text-red-700')}>
      <Icon aria-hidden="true" className="w-4 h-4" strokeWidth={3} />
      {correct ? 'Correct' : 'Not quite'}
    </span>
  );
}

type ActionState = 'idle' | 'busy' | 'done';

/** Taking a quiz from the study room: one question at a time, feedback after
 * each answer, then a score with a per-topic breakdown and a full review. */
export function Quiz({
  title,
  questions,
  aiGenerated = false,
  onComplete,
  onAddMissedAsFlashcards,
  onFollowUpQuiz,
  onClose,
  checkAnswer = isAnswerCorrect,
  revealDelayMs = 700,
  showHeader = true,
  className,
}: QuizProps) {
  const total = questions.length;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(QuizAnswer | null)[]>(() => questions.map(() => null));
  const [draft, setDraft] = useState('');
  const [checking, setChecking] = useState(false);
  const [finished, setFinished] = useState(false);
  const [flashcards, setFlashcards] = useState<ActionState>('idle');
  const [followUp, setFollowUp] = useState<ActionState>('idle');
  const [actionError, setActionError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const questionHeading = useRef<HTMLParagraphElement>(null);
  const inputId = useId();

  useEffect(() => () => clearTimeout(timer.current), []);

  const question = questions[index];
  const current = answers[index];
  const answered = current !== null;
  const score = answers.filter((a) => a?.correct).length;
  const missed = questions.filter((_, i) => answers[i] && !answers[i]!.correct);

  const record = (answer: QuizAnswer) => {
    setChecking(true);
    timer.current = setTimeout(() => {
      setAnswers((prev) => prev.map((a, i) => (i === index ? answer : a)));
      setChecking(false);
    }, revealDelayMs);
  };

  const choose = (choice: number) => {
    if (answered || checking || question.type !== 'multiple_choice') return;
    record({ type: 'multiple_choice', selected: choice, correct: choice === question.correctIndex });
  };

  const submitShortAnswer = (e: FormEvent) => {
    e.preventDefault();
    if (answered || checking || !draft.trim() || question.type !== 'short_answer') return;
    record({ type: 'short_answer', text: draft, correct: checkAnswer(draft, question.acceptedAnswers) });
  };

  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setDraft('');
      requestAnimationFrame(() => questionHeading.current?.focus());
      return;
    }
    setFinished(true);
    onComplete?.({
      score,
      total,
      answers: questions.flatMap((q, i) => (answers[i] ? [{ questionId: q.id, answer: answers[i]! }] : [])),
      missed,
    });
    requestAnimationFrame(() => resultsHeading.current?.focus());
  };

  const restart = () => {
    setIndex(0);
    setAnswers(questions.map(() => null));
    setDraft('');
    setFinished(false);
    setFlashcards('idle');
    setFollowUp('idle');
    setActionError('');
  };

  const runAction = async (action: (m: QuizQuestion[]) => unknown, set: (s: ActionState) => void, failure: string) => {
    set('busy');
    setActionError('');
    try {
      await action(missed);
      set('done');
    } catch {
      set('idle');
      setActionError(failure);
    }
  };

  const topicStats = [...questions.reduce((map, q, i) => {
    const topic = q.topic || 'General';
    const s = map.get(topic) ?? { correct: 0, total: 0 };
    map.set(topic, { correct: s.correct + (answers[i]?.correct ? 1 : 0), total: s.total + 1 });
    return map;
  }, new Map<string, { correct: number; total: number }>())];

  return (
    <div className={className}>
      {showHeader && (
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-semibold text-gray-900"><span aria-hidden="true">📝 </span>{title}</h2>
          {onClose && (
            <button type="button" onClick={onClose} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">
              <X aria-hidden="true" className="w-4 h-4" />Close
            </button>
          )}
        </div>
      )}

      {aiGenerated && !finished && (
        <p className="text-xs text-kaleiopi-purple-700 bg-kaleiopi-purple-50 rounded-lg px-3 py-2 mb-3">
          Just practice — this isn't graded. Try to answer before you look for hints.
        </p>
      )}

      {total === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">This quiz has no questions yet.</p>
      ) : finished ? (
        <div>
          <div className="text-center py-4">
            <div className="text-5xl mb-3" aria-hidden="true">{score === total ? '🏆' : '📊'}</div>
            <h3 ref={resultsHeading} tabIndex={-1} className="font-semibold text-gray-900 text-lg focus:outline-none">You scored {score} / {total}</h3>
          </div>

          {topicStats.length > 1 && (
            <div className="space-y-2 mt-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">By topic</p>
              {topicStats.map(([topic, s]) => (
                <div key={topic} className="flex items-center gap-3">
                  <span className="text-sm text-gray-700 w-32 truncate">{topic}</span>
                  <ProgressBar value={s.correct} max={s.total} label={`${topic}: ${s.correct} of ${s.total} correct`} color="purple" showCount className="flex-1" />
                </div>
              ))}
            </div>
          )}

          <ol className="space-y-3 mt-4">
            {questions.map((q, i) => {
              const a = answers[i];
              const correct = a?.correct ?? false;
              const given = a?.type === 'multiple_choice' ? q.type === 'multiple_choice' && q.choices[a.selected] : a?.text;
              return (
                <li key={q.id} className={cx('border rounded-xl p-3 text-sm', correct ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50')}>
                  <p className="font-medium text-gray-900">{i + 1}. {q.question}</p>
                  <p className="mt-1 text-xs text-gray-600 flex items-center gap-1">
                    Your answer: {given || '(skipped)'}
                    {correct ? <Check aria-label="correct" className="w-3.5 h-3.5 text-emerald-700" strokeWidth={3} /> : <X aria-label="incorrect" className="w-3.5 h-3.5 text-red-700" strokeWidth={3} />}
                  </p>
                  {!correct && <p className="text-xs text-gray-600 mt-1">Answer: {correctAnswerText(q)}</p>}
                  {!correct && q.explanation && <p className="text-xs text-gray-600 mt-1">{q.explanation}</p>}
                  {!correct && q.sourceExcerpt && <SourceExcerpt text={q.sourceExcerpt} />}
                </li>
              );
            })}
          </ol>

          {aiGenerated && missed.length > 0 && (onAddMissedAsFlashcards || onFollowUpQuiz) && (
            <div className="border-t border-gray-100 mt-5 pt-4 space-y-2">
              <p className="text-xs text-gray-500">{missed.length} question{missed.length === 1 ? '' : 's'} to review further:</p>
              {actionError && <p role="alert" className="text-xs text-red-600">{actionError}</p>}
              <div className="flex flex-wrap gap-2">
                {onAddMissedAsFlashcards && (
                  <Button size="sm" pill variant="ghost" className="bg-kaleiopi-purple-50 font-semibold" disabled={flashcards !== 'idle'}
                    onClick={() => runAction(onAddMissedAsFlashcards, setFlashcards, 'Could not create a flashcard deck from the missed questions')}>
                    {flashcards === 'done' ? '✓ Added as flashcards' : flashcards === 'busy' ? 'Adding…' : '📇 Add missed as flashcards'}
                  </Button>
                )}
                {onFollowUpQuiz && (
                  <Button size="sm" pill variant="ghost" className="bg-kaleiopi-purple-50 font-semibold" disabled={followUp === 'busy'}
                    onClick={() => runAction(onFollowUpQuiz, setFollowUp, 'Could not generate a follow-up quiz')}>
                    {followUp === 'busy' ? 'Generating…' : '🔁 Follow-up quiz on missed topics'}
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-6">
            {onClose && <Button variant="secondary" onClick={onClose}>Close</Button>}
            <Button onClick={restart}>Retake quiz</Button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <p className="text-xs text-gray-400">Question {index + 1} of {total}</p>
            {question.topic && <Badge size="sm">{question.topic}</Badge>}
          </div>
          <p ref={questionHeading} tabIndex={-1} id={`${inputId}-q`} className="font-medium text-gray-900 mb-3 focus:outline-none">{question.question}</p>

          {question.type === 'short_answer' ? (
            <form onSubmit={submitShortAnswer}>
              <label htmlFor={inputId} className="sr-only">Your answer</label>
              <Input id={inputId} value={draft} onChange={(e) => setDraft(e.target.value)} disabled={answered || checking} placeholder="Type your answer…" autoFocus autoComplete="off" />
              {!answered && (
                <Button type="submit" fullWidth className="mt-2" disabled={!draft.trim()} loading={checking} loadingLabel="Checking…">Submit answer</Button>
              )}
            </form>
          ) : (
            <div role="group" aria-labelledby={`${inputId}-q`} className="space-y-2">
              {question.choices.map((choice, ci) => {
                const isCorrect = ci === question.correctIndex;
                const isPicked = current?.type === 'multiple_choice' && current.selected === ci;
                return (
                  <button
                    key={ci}
                    type="button"
                    onClick={() => choose(ci)}
                    disabled={answered || checking}
                    aria-pressed={isPicked || undefined}
                    className={cx(
                      'w-full text-left border rounded-lg px-3 py-2.5 text-sm transition-colors flex items-center justify-between gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400',
                      !answered ? 'border-gray-200 hover:border-kaleiopi-purple-300 disabled:cursor-wait' : isCorrect ? 'border-emerald-400 bg-emerald-50 text-gray-900' : isPicked ? 'border-red-400 bg-red-50 text-gray-900' : 'border-gray-100 text-gray-400',
                    )}
                  >
                    {choice}
                    {answered && isCorrect && <Check aria-label="correct answer" className="w-4 h-4 text-emerald-700 flex-shrink-0" strokeWidth={3} />}
                    {answered && isPicked && !isCorrect && <X aria-label="your answer" className="w-4 h-4 text-red-700 flex-shrink-0" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Announces checking and the verdict to screen readers. */}
          <div aria-live="polite">
            {checking && question.type === 'multiple_choice' && <p className="text-xs text-gray-400 mt-2">Checking…</p>}
            {current && (
              <div className={cx('mt-3 border rounded-lg p-3 text-sm', current.correct ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50')}>
                <Verdict correct={current.correct} />
                {!current.correct && question.type === 'short_answer' && question.acceptedAnswers[0] && (
                  <p className="text-xs text-gray-600 mt-1">Expected: {question.acceptedAnswers[0]}</p>
                )}
                {question.explanation && <p className="text-xs text-gray-600 mt-1">{question.explanation}</p>}
                {question.sourceExcerpt && <SourceExcerpt text={question.sourceExcerpt} />}
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <Button onClick={next} disabled={!answered}>{index + 1 >= total ? 'See results' : 'Next'}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
