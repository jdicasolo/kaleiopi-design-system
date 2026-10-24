# Kaleiopi UI

Brand tokens and UI primitives for the [Kaleiopi](https://github.com/jdicasolo/kaleiopi) frontend, documented in Storybook.

React 19 · Tailwind CSS v4 · Storybook 10 · Node 20.19+

```sh
npm install
npm run storybook       # http://localhost:6007
npm run build           # dist/: ESM bundle, type declarations, theme.css
npm run tokens          # regenerate src/tokens/ from scripts/generate-tokens.mjs
```

## What's here

- **Foundations:** the seven brand colors from `kaleiopi/docs/brand-colors.md`, each with a generated 50–950 scale and WCAG contrast ratios.
- **Components:** Assistant, AssistantModal, Button, Input, Textarea, Select, PasswordInput, Field, Card, Badge, Alert, Modal, Avatar, AvatarStack, ProgressBar, StepIndicator, Logo.
- **Tables:** DataTable (TanStack Table: sorting, search, and a server mode with paging) and UserTable (the admin users list, built on DataTable). Build DataTable columns with `createDataTableColumns<Row>()`.
- **Study Room:** one panel per study-materials tab: MaterialsPanel, FlashcardsPanel, QuizzesPanel, SpeakListenPanel, NotesPanel, MixedPracticePanel, MindMapsPanel. Plus StudyRoomTabs, LearningTips, and the note format views (NoteFormatGallery, NoteFormatView). Panels take data and callbacks; the app's own editors (StudyResourceComposer, NoteComposer, PracticeCardComposer) go in each panel's `composer` slot. Notes use the Caveat and Fraunces fonts, which the app loads; they fall back to system cursive and serif.
- **Study Room Artifacts:** what the panels open. So far a sample Quiz: multiple-choice and short-answer questions with feedback, then a score, a per-topic breakdown, a review, and (for AI quizzes) "add missed as flashcards" and a follow-up quiz. Short answers are graded with `isAnswerCorrect`, the app's lenient matcher.
- **Calendar & Schedule:** the calendar page and My Schedule. `Calendar` (day, week, and month views with drag-to-block and drag-to-reschedule) built from CalendarToolbar, TimeGridView, and MonthView; the sidebar's DayAgenda, CalendarEventCard, CalendarSources ("My calendars"), and StudyHabitsCard; and `WeeklyScheduleEditor`, which paints class times, other commitments, and study availability in 15-minute slots, with ScheduleBlockDialog to label blocks and repeat them on other days. Colors come from `CALENDAR_COLORS` (sessions purple, classes blue, study plan teal, activities gold).

Each component is extracted from a pattern the app repeats inline today, recolored from Tailwind's `indigo` to the brand tokens.

## Using it in the app

Components ship as Tailwind class names, so the app's own Tailwind build styles them:

```css
@import 'tailwindcss';
@import 'kaleiopi-ui/theme.css';
@source '../node_modules/kaleiopi-ui/dist';
```
