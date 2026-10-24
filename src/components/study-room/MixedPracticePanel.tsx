import { useMemo, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Badge, type BadgeTone } from '../Badge';
import { Button } from '../Button';
import { Card } from '../Card';
import { LearningTips, MIXED_PRACTICE_TIPS, type LearningTipsProps } from './LearningTips';
import {
  ComposerPrompt,
  EmptyState,
  ItemAction,
  LoadingState,
  ReplayTourButton,
  SHARED_SPACE,
  isOwner,
  plural,
  type StudyAuthor,
  type StudyId,
  type StudyPanelBaseProps,
} from './shared';

export type PracticeDifficulty = 'easy' | 'medium' | 'hard';

export interface PracticeCard {
  id: StudyId;
  topic: string;
  /** The prompt. May contain $math$ if the app passes `renderText`. */
  content: string;
  answer?: string | null;
  difficulty?: PracticeDifficulty | null;
  author: StudyAuthor;
  createdAt: string;
}

export interface MixedPracticePanelProps extends StudyPanelBaseProps {
  cards: PracticeCard[];
  /** Shows "+ Add a practice card…". */
  onAdd?: () => void;
  /** The open PracticeCardComposer. Replaces the prompts while set. */
  composer?: ReactNode;
  /** Shows "🔀 Start mixed practice (N cards, M topics)" once there are cards. */
  onStart?: () => void;
  onEdit?: (card: PracticeCard) => void;
  onDelete?: (card: PracticeCard) => void;
  /** Renders card text, e.g. the app's KaTeX MathText. Defaults to plain text. */
  renderText?: (text: string) => ReactNode;
  tips?: false | Partial<LearningTipsProps>;
}

const DIFFICULTY_TONE: Record<PracticeDifficulty, BadgeTone> = { easy: 'success', medium: 'warning', hard: 'danger' };

/** 🔀 Mixed Practice tab: topic-tagged cards, grouped by topic, that a practice
 * session shuffles together (interleaving). */
export function MixedPracticePanel({
  cards,
  space = SHARED_SPACE,
  currentUserId,
  loading,
  onAdd,
  composer,
  onStart,
  onEdit,
  onDelete,
  onReplayTour,
  renderText = (text) => text,
  tips,
  className,
}: MixedPracticePanelProps) {
  // Topics in first-seen order, as the app lists them.
  const topics = useMemo(() => [...new Set(cards.map((c) => c.topic))], [cards]);

  return (
    <div className={className}>
      {tips !== false && <LearningTips {...MIXED_PRACTICE_TIPS} {...tips} />}
      {onReplayTour && <ReplayTourButton label="Replay the mixed practice tour" onClick={onReplayTour} />}
      {(composer || onAdd || (onStart && cards.length > 0)) && (
        <Card padding="sm" className="mb-6 space-y-3">
          {composer ?? (
            <>
              {onAdd && <ComposerPrompt onClick={onAdd}>+ Add a practice card…</ComposerPrompt>}
              {onStart && cards.length > 0 && (
                <Button fullWidth className="rounded-xl font-semibold" onClick={onStart}>
                  <span aria-hidden="true">🔀</span> Start mixed practice ({plural(cards.length, 'card')}, {plural(topics.length, 'topic')})
                </Button>
              )}
            </>
          )}
        </Card>
      )}

      {loading ? (
        <LoadingState>Loading practice cards…</LoadingState>
      ) : cards.length === 0 ? (
        <EmptyState
          space={space}
          copy={{
            icon: '🔀',
            shared: ['No practice cards shared yet.', 'Add cards tagged by topic, then mix them together for interleaved practice.'],
            individual: ['Your personal space is empty.', 'Add cards tagged by topic, then mix them together for interleaved practice.'],
            group: (name) => [`No practice cards in ${name} yet.`, 'Add cards tagged by topic, then mix them together for interleaved practice.'],
          }}
        />
      ) : (
        <div className="space-y-6">
          {topics.map((topic) => {
            const topicCards = cards.filter((c) => c.topic === topic);
            return (
              <section key={topic} aria-label={topic}>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{topic} · {topicCards.length}</h4>
                <ul className="space-y-3">
                  {topicCards.map((c) => (
                    <li key={c.id}>
                      <Card padding="sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Avatar name={c.author.name} src={c.author.avatarUrl} size="sm" />
                            {c.difficulty && <Badge tone={DIFFICULTY_TONE[c.difficulty]} size="sm" className="font-semibold capitalize">{c.difficulty}</Badge>}
                          </div>
                          {isOwner(c.author, currentUserId) && (onEdit || onDelete) && (
                            <div className="flex gap-3 flex-shrink-0">
                              {onEdit && <ItemAction label={`Edit card: ${c.content.slice(0, 40)}`} onClick={() => onEdit(c)}>Edit</ItemAction>}
                              {onDelete && <ItemAction tone="danger" label={`Delete card: ${c.content.slice(0, 40)}`} onClick={() => onDelete(c)}>Delete</ItemAction>}
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-gray-900 mt-2 whitespace-pre-wrap">{renderText(c.content)}</div>
                        {c.answer && (
                          <details className="mt-2">
                            <summary className="text-xs text-kaleiopi-purple-600 hover:underline cursor-pointer select-none rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400">Show answer</summary>
                            <div className="text-xs text-gray-600 mt-1 whitespace-pre-wrap">{renderText(c.answer)}</div>
                          </details>
                        )}
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
