import type { ReactNode } from 'react';
import { CircleHelp } from 'lucide-react';
import { Avatar } from '../Avatar';
import { cx } from '../../utils/cx';

export type StudyId = string | number;

export interface StudyAuthor {
  id: StudyId;
  name: string;
  /** Photo URL; falls back to the first initial. */
  avatarUrl?: string;
}

/** Which space of the study room is showing: the whole class, the student's own
 * private space, or one study group. Only changes the empty-state wording. */
export type StudySpace = { type: 'shared' } | { type: 'individual' } | { type: 'group'; name: string };

/** Props every study room panel accepts. */
export interface StudyPanelBaseProps {
  /** Defaults to the shared class space. */
  space?: StudySpace;
  /** Items authored by this user show their Edit/Delete actions. */
  currentUserId?: StudyId;
  loading?: boolean;
  /** Shows a "?" button that replays this tab's guided tour. */
  onReplayTour?: () => void;
  className?: string;
}

export const SHARED_SPACE: StudySpace = { type: 'shared' };

/** "Oct 11, 3:42 PM". Timestamps without a zone are UTC, as the API sends them. */
export function formatStudyTime(iso: string): string {
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export const isOwner = (author: StudyAuthor, currentUserId?: StudyId) =>
  currentUserId !== undefined && String(author.id) === String(currentUserId);

/** Avatar, name, and time, with the owner's actions on the right. */
export function AuthorRow({ author, time, actions, size = 'md' }: { author: StudyAuthor; time?: string; actions?: ReactNode; size?: 'sm' | 'md' }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Avatar name={author.name} src={author.avatarUrl} size={size === 'sm' ? 'sm' : 'md'} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{author.name}</p>
          {time && <p className="text-xs text-gray-400">{formatStudyTime(time)}</p>}
        </div>
      </div>
      {actions && <div className="flex gap-3 flex-shrink-0">{actions}</div>}
    </div>
  );
}

/** The small grey "Edit" / "Delete" text actions on an item the user owns. */
export function ItemAction({ tone = 'neutral', label, children, onClick }: { tone?: 'neutral' | 'danger'; label: string; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cx(
        'text-xs text-gray-400 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400',
        tone === 'danger' ? 'hover:text-red-600' : 'hover:text-kaleiopi-purple-600',
      )}
    >
      {children}
    </button>
  );
}

/** The input-shaped "+ Create a …" button that opens a composer. */
export function ComposerPrompt({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 text-gray-400 hover:border-kaleiopi-purple-300 hover:text-gray-500 transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400"
    >
      {children}
    </button>
  );
}

/** The dashed "✨ Generate … from your notes" button. */
export function GeneratePrompt({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left px-4 py-3 rounded-xl border border-dashed border-kaleiopi-purple-200 text-kaleiopi-purple-500 hover:border-kaleiopi-purple-400 hover:text-kaleiopi-purple-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400"
    >
      {children}
    </button>
  );
}

export function ReplayTourButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="flex justify-end mb-1">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-gray-400 hover:text-kaleiopi-purple-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-kaleiopi-purple-400"
      >
        <CircleHelp className="w-5 h-5" />
      </button>
    </div>
  );
}

export function LoadingState({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="text-gray-400 text-center py-16">
      {children}
    </div>
  );
}

export interface EmptyCopy {
  /** Emoji for the class space; private and group spaces use 🔒 and 👥. */
  icon: string;
  shared: [title: string, hint: string];
  individual: [title: string, hint: string];
  group: (groupName: string) => [title: string, hint: string];
}

/** The centred emoji + message shown when a space has nothing in it yet. */
export function EmptyState({ space, copy }: { space: StudySpace; copy: EmptyCopy }) {
  const [title, hint] = space.type === 'group' ? copy.group(space.name) : copy[space.type];
  const icon = space.type === 'group' ? '👥' : space.type === 'individual' ? '🔒' : copy.icon;
  return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4" aria-hidden="true">{icon}</div>
      <p className="text-gray-600 font-medium">{title}</p>
      <p className="text-gray-400 text-sm mt-1">{hint}</p>
    </div>
  );
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
