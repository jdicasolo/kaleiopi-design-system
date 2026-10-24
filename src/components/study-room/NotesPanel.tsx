import type { ReactNode } from 'react';
import { Badge } from '../Badge';
import { Card } from '../Card';
import { NOTE_FORMATS, NoteFormatGallery, NoteFormatView, type NoteContent, type NoteFormat } from './noteFormats';
import {
  AuthorRow,
  EmptyState,
  ItemAction,
  LoadingState,
  ReplayTourButton,
  SHARED_SPACE,
  isOwner,
  type StudyAuthor,
  type StudyId,
  type StudyPanelBaseProps,
} from './shared';

export interface StudyNote {
  id: StudyId;
  title: string;
  format: NoteFormat;
  /** Parsed content, or the JSON string the API stores. */
  content: NoteContent | string;
  author: StudyAuthor;
  createdAt: string;
}

export interface NotesPanelProps extends StudyPanelBaseProps {
  notes: StudyNote[];
  /** Picking a format in the gallery; the app opens its NoteComposer in that format. */
  onSelectFormat?: (format: NoteFormat) => void;
  /** The open composer. Replaces the format gallery while set. */
  composer?: ReactNode;
  onDelete?: (note: StudyNote) => void;
}

const formatName = (format: NoteFormat) => NOTE_FORMATS.find((f) => f.id === format)?.name ?? format;

/** ✍️ Notes tab: pick a research-backed format to write in, then read the
 * room's notes laid out in their format. */
export function NotesPanel({ notes, space = SHARED_SPACE, currentUserId, loading, onSelectFormat, composer, onDelete, onReplayTour, className }: NotesPanelProps) {
  return (
    <div className={className}>
      {onReplayTour && <ReplayTourButton label="Replay the notes tour" onClick={onReplayTour} />}
      {composer ? (
        <Card padding="sm" className="mb-6">{composer}</Card>
      ) : (
        onSelectFormat && <NoteFormatGallery onSelect={onSelectFormat} />
      )}

      {loading ? (
        <LoadingState>Loading notes…</LoadingState>
      ) : notes.length === 0 ? (
        <EmptyState
          space={space}
          copy={{
            icon: '✍️',
            shared: ['No notes shared yet.', 'Try one of the research-backed formats for this class.'],
            individual: ['Your personal space is empty.', 'Write notes here using a format that fits this class.'],
            group: (name) => [`No notes in ${name} yet.`, 'Write notes for just this group.'],
          }}
        />
      ) : (
        <ul className="space-y-4">
          {notes.map((n) => (
            <li key={n.id}>
              <Card>
                <AuthorRow
                  author={n.author}
                  time={n.createdAt}
                  actions={onDelete && isOwner(n.author, currentUserId) && <ItemAction tone="danger" label={`Delete ${n.title}`} onClick={() => onDelete(n)}>Delete</ItemAction>}
                />
                <div className="mt-3 mb-2">
                  <Badge tone="brand" size="sm" className="font-semibold">{formatName(n.format)}</Badge>
                </div>
                <h3 className="font-semibold text-gray-900 mb-3">{n.title}</h3>
                <NoteFormatView format={n.format} content={n.content} />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
