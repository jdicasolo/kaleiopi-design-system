import { useState, type FormEvent } from 'react';
import { Button } from '../Button';
import { Card } from '../Card';
import { Input, Textarea } from '../Input';
import {
  AuthorRow,
  ComposerPrompt,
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
import { cx } from '../../utils/cx';

export interface StudyMaterial {
  id: StudyId;
  title: string;
  description?: string | null;
  link?: string | null;
  /** Original name of the attached file, if any. */
  fileName?: string | null;
  /** The file can be opened in the annotation viewer (PDFs, images…). */
  annotatable?: boolean;
  author: StudyAuthor;
  createdAt: string;
}

export interface MaterialDraft {
  title: string;
  description: string;
  link: string;
  file: File | null;
}

export interface MaterialsPanelProps extends StudyPanelBaseProps {
  materials: StudyMaterial[];
  /** Posts the composer's draft. Return a promise to keep the form open until it settles; it clears only on success. */
  onPost?: (draft: MaterialDraft) => void | Promise<unknown>;
  onDelete?: (material: StudyMaterial) => void;
  onDownload?: (material: StudyMaterial) => void;
  /** Opens the annotation viewer; shown for annotatable files. */
  onAddNotes?: (material: StudyMaterial) => void;
  /** File types the picker offers. */
  accept?: string;
}

const FILE_ICONS: Record<string, string> = {
  pdf: '📕', doc: '📄', docx: '📄', ppt: '📊', pptx: '📊', xls: '📈', xlsx: '📈',
  png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', webp: '🖼️', zip: '🗜️', txt: '📃', md: '📃',
};
const fileIcon = (name: string) => FILE_ICONS[name.split('.').pop()?.toLowerCase() ?? ''] ?? '📎';

const chip = 'inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full max-w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400';
const brandChip = cx(chip, 'bg-kaleiopi-purple-50 text-kaleiopi-purple-700 hover:bg-kaleiopi-purple-100');

const EMPTY_DRAFT: MaterialDraft = { title: '', description: '', link: '', file: null };

function MaterialComposer({ placeholder, accept, onPost }: { placeholder: string; accept: string; onPost: NonNullable<MaterialsPanelProps['onPost']> }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [posting, setPosting] = useState(false);
  const set = <K extends keyof MaterialDraft>(key: K, value: MaterialDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const reset = () => { setDraft(EMPTY_DRAFT); setOpen(false); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || posting) return;
    setPosting(true);
    try {
      await onPost({ ...draft, title: draft.title.trim() });
      reset();
    } catch {
      // The app shows the error; keep the draft so nothing typed is lost.
    } finally {
      setPosting(false);
    }
  };

  if (!open) return <ComposerPrompt onClick={() => setOpen(true)}>{placeholder}</ComposerPrompt>;

  return (
    <form onSubmit={submit} className="space-y-3">
      <Input autoFocus aria-label="Title" placeholder="Title (e.g. Midterm study guide)" className="font-medium" value={draft.title} onChange={(e) => set('title', e.target.value)} />
      <Textarea aria-label="Description" placeholder="Add a description (optional)" rows={2} value={draft.description} onChange={(e) => set('description', e.target.value)} />
      <Input aria-label="Link" type="url" placeholder="Link (optional, e.g. https://…)" value={draft.link} onChange={(e) => set('link', e.target.value)} />
      <div className="flex items-center gap-3">
        <label className="text-sm text-kaleiopi-purple-600 hover:underline cursor-pointer focus-within:ring-2 focus-within:ring-kaleiopi-purple-400 rounded">
          <span aria-hidden="true">📎 </span>
          {draft.file ? draft.file.name : 'Attach a file (optional)'}
          <input type="file" className="sr-only" accept={accept} onChange={(e) => set('file', e.target.files?.[0] ?? null)} />
        </label>
        {draft.file && (
          <button type="button" onClick={() => set('file', null)} className="text-xs text-gray-400 hover:text-gray-600">
            Remove
          </button>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" className="text-gray-500 hover:bg-gray-50" onClick={reset}>Cancel</Button>
        <Button type="submit" disabled={!draft.title.trim()} loading={posting} loadingLabel="Posting…">Post</Button>
      </div>
    </form>
  );
}

/** 📁 Materials tab: post notes, links, and files to the room, then download,
 * annotate, or delete them. */
export function MaterialsPanel({
  materials,
  space = SHARED_SPACE,
  currentUserId,
  loading,
  onPost,
  onDelete,
  onDownload,
  onAddNotes,
  onReplayTour,
  accept = '.pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.gif,.webp',
  className,
}: MaterialsPanelProps) {
  const placeholder =
    space.type === 'shared' ? '+ Share a note, link, or file with the class…'
    : space.type === 'individual' ? '+ Add something to your personal space…'
    : `+ Share a note, link, or file with ${space.name}…`;

  return (
    <div className={className}>
      {onReplayTour && <ReplayTourButton label="Replay the materials tour" onClick={onReplayTour} />}
      {onPost && (
        <Card padding="sm" className="mb-6">
          <MaterialComposer placeholder={placeholder} accept={accept} onPost={onPost} />
        </Card>
      )}

      {loading ? (
        <LoadingState>Loading materials…</LoadingState>
      ) : materials.length === 0 ? (
        <EmptyState
          space={space}
          copy={{
            icon: '🗂️',
            shared: ['No materials shared yet.', 'Be the first to share something for this class.'],
            individual: ['Your personal space is empty.', 'Add notes or files here that only you can see.'],
            group: (name) => [`Nothing shared in ${name} yet.`, 'Share notes or files with just this group.'],
          }}
        />
      ) : (
        <ul className="space-y-4">
          {materials.map((m) => (
            <li key={m.id}>
              <Card>
                <AuthorRow
                  author={m.author}
                  time={m.createdAt}
                  actions={onDelete && isOwner(m.author, currentUserId) && <ItemAction tone="danger" label={`Delete ${m.title}`} onClick={() => onDelete(m)}>Delete</ItemAction>}
                />
                <h3 className="font-semibold text-gray-900 mt-3">{m.title}</h3>
                {m.description && <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{m.description}</p>}
                {(m.link || m.fileName) && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {m.link && (
                      <a href={m.link} target="_blank" rel="noopener noreferrer" className={brandChip}>
                        <span aria-hidden="true">🔗</span>
                        <span className="truncate">{m.link.length > 40 ? `${m.link.slice(0, 40)}…` : m.link}</span>
                      </a>
                    )}
                    {m.fileName && onDownload && (
                      <button type="button" onClick={() => onDownload(m)} className={cx(chip, 'bg-gray-100 text-gray-700 hover:bg-gray-200')}>
                        <span aria-hidden="true">{fileIcon(m.fileName)}</span>
                        <span className="truncate">{m.fileName} · Download</span>
                      </button>
                    )}
                    {m.fileName && m.annotatable && onAddNotes && (
                      <button type="button" onClick={() => onAddNotes(m)} className={brandChip}>
                        <span aria-hidden="true">📝</span> Add notes
                      </button>
                    )}
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
