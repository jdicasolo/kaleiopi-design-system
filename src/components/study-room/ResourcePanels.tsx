import type { ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Card } from '../Card';
import { FLASHCARD_TIPS, LearningTips, QUIZ_TIPS, SPEAK_LISTEN_TIPS, type LearningTipsContent, type LearningTipsProps } from './LearningTips';
import {
  AuthorRow,
  ComposerPrompt,
  EmptyState,
  GeneratePrompt,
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

/** A flashcard deck, quiz, or speak & listen phrase set. */
export interface StudySet {
  id: StudyId;
  title: string;
  description?: string | null;
  /** Cards in a deck, questions in a quiz, or phrases in a set. */
  itemCount: number;
  author: StudyAuthor;
  createdAt: string;
  /** Made by the AI generator rather than by hand. */
  aiGenerated?: boolean;
}

export interface SpeakListenSet extends StudySet {
  /** Display name of the language, e.g. "Spanish". */
  language: string;
}

interface ResourcePanelBaseProps<T extends StudySet> extends StudyPanelBaseProps {
  items: T[];
  /** Opens the app's composer; shows the "+ Create a …" prompt. */
  onCreate?: () => void;
  /** The open composer (the app's StudyResourceComposer). Replaces the prompts while set. */
  composer?: ReactNode;
  /** Study the deck / take the quiz / practice the set. */
  onOpen?: (item: T) => void;
  onDelete?: (item: T) => void;
  /** Tip panel above the list. Pass `false` to hide it, or props to control collapsing. */
  tips?: false | Partial<LearningTipsProps>;
}

interface Kind {
  noun: string;
  nounPlural: string;
  emoji: string;
  action: string;
  count: (item: StudySet) => string;
  tips: LearningTipsContent;
  generate?: string;
  tour?: string;
}

function ResourcePanel<T extends StudySet>({
  kind,
  items,
  space = SHARED_SPACE,
  currentUserId,
  loading,
  onCreate,
  composer,
  onGenerate,
  onOpen,
  onDelete,
  onReplayTour,
  tips,
  className,
}: ResourcePanelBaseProps<T> & { kind: Kind; onGenerate?: () => void }) {
  const showPrompts = onCreate || (kind.generate && onGenerate);
  return (
    <div className={className}>
      {tips !== false && <LearningTips {...kind.tips} {...tips} />}
      {onReplayTour && <ReplayTourButton label={`Replay the ${kind.noun} tour`} onClick={onReplayTour} />}
      {(composer || showPrompts) && (
        <Card padding="sm" className="mb-6">
          {composer ?? (
            <div className="space-y-2">
              {onCreate && <ComposerPrompt onClick={onCreate}>+ Create a {kind.noun}…</ComposerPrompt>}
              {kind.generate && onGenerate && <GeneratePrompt onClick={onGenerate}>✨ {kind.generate}</GeneratePrompt>}
            </div>
          )}
        </Card>
      )}

      {loading ? (
        <LoadingState>Loading {kind.nounPlural}…</LoadingState>
      ) : items.length === 0 ? (
        <EmptyState
          space={space}
          copy={{
            icon: kind.emoji,
            shared: [`No ${kind.nounPlural} shared yet.`, `Create a ${kind.noun} for the class.`],
            individual: ['Your personal space is empty.', `Build your own ${kind.noun} to review.`],
            group: (name) => [`No ${kind.nounPlural} in ${name} yet.`, `Create a ${kind.noun} for just this group.`],
          }}
        />
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.id}>
              <Card>
                <AuthorRow
                  author={item.author}
                  time={item.createdAt}
                  actions={onDelete && isOwner(item.author, currentUserId) && <ItemAction tone="danger" label={`Delete ${item.title}`} onClick={() => onDelete(item)}>Delete</ItemAction>}
                />
                <div className="flex items-center gap-2 mt-3">
                  <Badge tone="brand" size="sm" className="font-semibold">
                    <span aria-hidden="true">{kind.emoji}</span> {kind.count(item)}
                  </Badge>
                  {item.aiGenerated && <span className="text-xs text-gray-400">✨ AI</span>}
                </div>
                <h3 className="font-semibold text-gray-900 mt-2">{item.title}</h3>
                {item.description && <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{item.description}</p>}
                {onOpen && (
                  <Button size="sm" pill className="mt-3 font-semibold" onClick={() => onOpen(item)}>
                    <span aria-hidden="true">{kind.emoji}</span> {kind.action}
                  </Button>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export interface FlashcardsPanelProps extends ResourcePanelBaseProps<StudySet> {
  /** Opens the AI generator; shows "✨ Generate flashcards from your notes". */
  onGenerate?: () => void;
}

const FLASHCARDS: Kind = {
  noun: 'flashcard deck',
  nounPlural: 'flashcard decks',
  emoji: '🃏',
  action: 'Study deck',
  count: (d) => plural(d.itemCount, 'card'),
  tips: FLASHCARD_TIPS,
  generate: 'Generate flashcards from your notes',
};

/** 🃏 Flashcards tab: create or generate decks, then study them. */
export function FlashcardsPanel(props: FlashcardsPanelProps) {
  return <ResourcePanel kind={FLASHCARDS} {...props} />;
}

export interface QuizzesPanelProps extends ResourcePanelBaseProps<StudySet> {
  /** Opens the AI generator; shows "✨ Generate a quiz from your notes". */
  onGenerate?: () => void;
}

const QUIZZES: Kind = {
  noun: 'quiz',
  nounPlural: 'quizzes',
  emoji: '📝',
  action: 'Take quiz',
  count: (q) => plural(q.itemCount, 'question'),
  tips: QUIZ_TIPS,
  generate: 'Generate a quiz from your notes',
};

/** 📝 Quizzes tab: create or generate quizzes, then take them. */
export function QuizzesPanel(props: QuizzesPanelProps) {
  return <ResourcePanel kind={QUIZZES} {...props} />;
}

export type SpeakListenPanelProps = ResourcePanelBaseProps<SpeakListenSet>;

const SPEAK_LISTEN: Kind = {
  noun: 'speak & listen set',
  nounPlural: 'speak & listen sets',
  emoji: '🗣️',
  action: 'Practice',
  count: (s) => `${(s as SpeakListenSet).language} · ${plural(s.itemCount, 'phrase')}`,
  tips: SPEAK_LISTEN_TIPS,
};

/** 🗣️ Speak & Listen tab: phrase sets for shadowing practice. */
export function SpeakListenPanel(props: SpeakListenPanelProps) {
  return <ResourcePanel kind={SPEAK_LISTEN} {...props} />;
}
