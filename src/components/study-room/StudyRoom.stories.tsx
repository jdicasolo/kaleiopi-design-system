import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { LearningTips, QUIZ_TIPS } from './LearningTips';
import { MaterialsPanel, type StudyMaterial } from './MaterialsPanel';
import { MindMapsPanel } from './MindMapsPanel';
import { MixedPracticePanel } from './MixedPracticePanel';
import { NotesPanel } from './NotesPanel';
import { FlashcardsPanel, QuizzesPanel, SpeakListenPanel } from './ResourcePanels';
import { StudyRoomTabs, type StudyRoomTab } from './StudyRoomTabs';
import type { StudySpace } from './shared';
import {
  CURRENT_USER_ID,
  FLASHCARD_DECKS,
  MATERIALS,
  MAYA,
  MIND_MAPS,
  NOTES,
  PRACTICE_CARDS,
  QUIZZES,
  SPEAK_LISTEN_SETS,
} from '../../stories/studyRoomMocks';

const meta = {
  title: 'Study Room/Overview',
  component: StudyRoomTabs,
  args: { value: 'materials', onChange: fn() },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof StudyRoomTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The study room's main column: tab bar plus every panel, wired to local state.
 * Deleting your own items and posting materials work; the rest log to Actions. */
export const StudyRoomPage: Story = {
  parameters: { layout: 'fullscreen' },
  render: function Render() {
    const [tab, setTab] = useState<StudyRoomTab>('materials');
    const [space, setSpace] = useState<StudySpace['type']>('shared');
    const [materials, setMaterials] = useState(MATERIALS);
    const [decks, setDecks] = useState(FLASHCARD_DECKS);
    const [notes, setNotes] = useState(NOTES);
    const studySpace: StudySpace = space === 'group' ? { type: 'group', name: 'Midterm Crew' } : { type: space };
    const empty = space !== 'shared';
    const common = { space: studySpace, currentUserId: CURRENT_USER_ID, onReplayTour: fn() };
    const panelProps = { role: 'tabpanel', 'aria-labelledby': `study-room-tab-${tab}` } as const;

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-br from-kaleiopi-purple-500 to-kaleiopi-purple-700 px-4 sm:px-8 py-8 text-white">
          <div className="max-w-3xl mx-auto">
            <div className="font-mono text-sm opacity-80">CMPSC 473</div>
            <h1 className="text-3xl font-bold mt-1">Operating Systems</h1>
            <p className="text-white/80 text-sm mt-1">Penn State University · Fall 2026</p>
          </div>
        </div>
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="flex gap-2 mb-6" role="group" aria-label="Space">
            {(['shared', 'individual', 'group'] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={space === s}
                onClick={() => setSpace(s)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${space === s ? 'bg-kaleiopi-purple-600 border-kaleiopi-purple-600 text-white' : 'border-gray-200 text-gray-500 hover:border-kaleiopi-purple-300'}`}
              >
                {s === 'shared' ? '🏫 Class' : s === 'individual' ? '🔒 Just me' : '👥 Midterm Crew'}
              </button>
            ))}
          </div>
          <StudyRoomTabs value={tab} onChange={setTab} onReplayTour={fn()} />
          <div {...panelProps}>
            {tab === 'materials' && (
              <MaterialsPanel
                {...common}
                materials={empty ? [] : materials}
                onPost={(d) => setMaterials((m) => [{ id: Date.now(), title: d.title, description: d.description || null, link: d.link || null, fileName: d.file?.name ?? null, author: MAYA, createdAt: new Date().toISOString() } satisfies StudyMaterial, ...m])}
                onDelete={(m) => setMaterials((all) => all.filter((x) => x.id !== m.id))}
                onDownload={fn()}
                onAddNotes={fn()}
              />
            )}
            {tab === 'flashcards' && <FlashcardsPanel {...common} items={empty ? [] : decks} onCreate={fn()} onGenerate={fn()} onOpen={fn()} onDelete={(d) => setDecks((all) => all.filter((x) => x.id !== d.id))} />}
            {tab === 'quizzes' && <QuizzesPanel {...common} items={empty ? [] : QUIZZES} onCreate={fn()} onGenerate={fn()} onOpen={fn()} onDelete={fn()} />}
            {tab === 'language' && <SpeakListenPanel {...common} items={empty ? [] : SPEAK_LISTEN_SETS} onCreate={fn()} onOpen={fn()} onDelete={fn()} />}
            {tab === 'notes' && <NotesPanel {...common} notes={empty ? [] : notes} onSelectFormat={fn()} onDelete={(n) => setNotes((all) => all.filter((x) => x.id !== n.id))} />}
            {tab === 'practice' && <MixedPracticePanel {...common} cards={empty ? [] : PRACTICE_CARDS} onAdd={fn()} onStart={fn()} onEdit={fn()} onDelete={fn()} />}
            {tab === 'mindmaps' && <MindMapsPanel {...common} mindMaps={empty ? [] : MIND_MAPS} onCreate={fn()} onGenerate={fn()} onOpen={fn()} />}
          </div>
        </main>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /Quizzes/ }));
    await expect(canvas.getByRole('tab', { name: /Quizzes/ })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('heading', { name: 'Midterm warm-up' })).toBeInTheDocument();
    // Arrow keys move between tabs.
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: /Speak & Listen/ })).toHaveFocus();
    await expect(canvas.getByRole('heading', { name: 'Ordering at a café' })).toBeInTheDocument();
  },
};

/** The tab bar on its own. */
export const Tabs: Story = {
  render: function Render(args) {
    const [tab, setTab] = useState<StudyRoomTab>(args.value);
    return <StudyRoomTabs {...args} value={tab} onChange={(t) => { setTab(t); args.onChange(t); }} />;
  },
  args: { onReplayTour: fn() },
};

/** On a phone the tabs scroll sideways. */
export const TabsOnPhone: Story = {
  ...Tabs,
  decorators: [(Story) => <div style={{ width: 360, border: '1px dashed #ddd' }}><Story /></div>],
};

/** The collapsible tips panel; the app saves each tab's collapsed state. */
export const Tips: Story = {
  render: () => (
    <div style={{ maxWidth: 768 }}>
      <LearningTips {...QUIZ_TIPS} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: /What actually makes quizzes work/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  },
};
