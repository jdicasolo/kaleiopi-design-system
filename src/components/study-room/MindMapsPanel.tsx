import { Badge } from '../Badge';
import { Card } from '../Card';
import {
  ComposerPrompt,
  EmptyState,
  GeneratePrompt,
  LoadingState,
  ReplayTourButton,
  SHARED_SPACE,
  formatStudyTime,
  plural,
  type StudyAuthor,
  type StudyId,
  type StudyPanelBaseProps,
} from './shared';

export interface StudyMindMap {
  id: StudyId;
  title: string;
  nodeCount: number;
  /** Generated from notes by AI, or built by hand. */
  source: 'ai' | 'manual';
  author: StudyAuthor;
  updatedAt: string;
}

export interface MindMapsPanelProps extends StudyPanelBaseProps {
  mindMaps: StudyMindMap[];
  /** Creates a blank map; the app then opens it in the editor. */
  onCreate?: () => void;
  /** Disables the create button while the blank map is being made. */
  creating?: boolean;
  /** Opens the AI generator. */
  onGenerate?: () => void;
  /** Opens a map in the editor. */
  onOpen?: (mindMap: StudyMindMap) => void;
}

/** 🧠 Mind Maps tab: make a map by hand or from notes, then open it to edit. */
export function MindMapsPanel({ mindMaps, space = SHARED_SPACE, loading, onCreate, creating, onGenerate, onOpen, onReplayTour, className }: MindMapsPanelProps) {
  return (
    <div className={className}>
      {onReplayTour && <ReplayTourButton label="Replay the mind maps tour" onClick={onReplayTour} />}
      {(onCreate || onGenerate) && (
        <Card padding="sm" className="mb-6 space-y-2">
          {onCreate && <ComposerPrompt onClick={onCreate} disabled={creating}>{creating ? 'Creating…' : '+ Create a mind map manually…'}</ComposerPrompt>}
          {onGenerate && <GeneratePrompt onClick={onGenerate}>✨ Generate a mind map from your notes</GeneratePrompt>}
        </Card>
      )}

      {loading ? (
        <LoadingState>Loading mind maps…</LoadingState>
      ) : mindMaps.length === 0 ? (
        <EmptyState
          space={space}
          copy={{
            icon: '🧠',
            shared: ['No mind maps shared yet.', 'Create one manually or generate one from your notes.'],
            individual: ['Your personal space is empty.', 'Create one manually or generate one from your notes.'],
            group: (name) => [`No mind maps in ${name} yet.`, 'Create one manually or generate one from your notes.'],
          }}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {mindMaps.map((m) => {
            const body = (
              <>
                <span className="flex items-center gap-2">
                  <Badge tone="brand" size="sm" className="font-semibold">
                    <span aria-hidden="true">🧠</span> {plural(m.nodeCount, 'node')}
                  </Badge>
                  <span className="text-xs text-gray-400">{m.source === 'ai' ? '✨ AI' : '✍️ Manual'}</span>
                </span>
                <span className="block font-semibold text-gray-900 mt-2 truncate">{m.title}</span>
                <span className="block text-xs text-gray-400 mt-2">{m.author.name} · Updated {formatStudyTime(m.updatedAt)}</span>
              </>
            );
            return (
              <li key={m.id}>
                {onOpen ? (
                  <button
                    type="button"
                    onClick={() => onOpen(m)}
                    className="w-full text-left bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400"
                  >
                    {body}
                  </button>
                ) : (
                  <Card>{body}</Card>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
