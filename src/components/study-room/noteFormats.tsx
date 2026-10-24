import type { CSSProperties, ReactElement, ReactNode } from 'react';

// Note "paper" colors. Deliberately outside the brand palette: notes read as
// ink on paper, with a red pen for cues and a highlighter for the key idea.
export const NOTE_INK = '#1B2A4A';
export const NOTE_PAPER = '#FAF9F5';
export const NOTE_RULE = '#D8D3C4';
export const NOTE_HIGHLIGHT = '#FFD166';
export const NOTE_PEN = '#B23A48';
export const NOTE_SUBTLE = '#6B6456';

// The app loads Caveat and Fraunces from Google Fonts; both fall back cleanly.
const HANDWRITING: CSSProperties = { fontFamily: "'Caveat', 'Bradley Hand', 'Segoe Print', cursive" };
const DISPLAY: CSSProperties = { fontFamily: "'Fraunces', Georgia, serif" };

export type NoteFormat = 'cornell' | 'outline' | 'mapping' | 'charting' | 'boxing' | 'blank';

export interface NoteFormatMeta {
  id: NoteFormat;
  name: string;
  tag: string;
  blurb: string;
}

export const NOTE_FORMATS: NoteFormatMeta[] = [
  { id: 'cornell', name: 'Cornell', tag: 'Lecture-heavy', blurb: 'Cues on the side, notes in the middle, summary at the bottom.' },
  { id: 'outline', name: 'Outline', tag: 'Structured lectures', blurb: "Nested topics and subtopics, mirroring the lecture's own structure." },
  { id: 'mapping', name: 'Mapping', tag: 'Interconnected ideas', blurb: 'A central concept branching into related ideas and connections.' },
  { id: 'charting', name: 'Charting', tag: 'Comparisons & timelines', blurb: 'Columns for categories, rows filled in as the lecture moves.' },
  { id: 'boxing', name: 'Boxing', tag: 'Problem sets', blurb: 'Related information grouped into boxes as topics shift.' },
  { id: 'blank', name: 'Blank Page', tag: 'No structure', blurb: 'A clean page with nothing pre-filled — write however you think, format as you go.' },
];

export interface CornellContent { pairs: { cue: string; note: string }[]; summary: string }
export interface OutlineContent { rows: { depth: number; text: string }[] }
export interface MappingContent { center: string; branches: { label: string; note: string }[] }
export interface ChartingContent { columns: string[]; rows: string[][] }
export interface BoxingContent { boxes: { heading: string; content: string }[] }
/** Free text in a small Markdown subset: **bold**, *italic*, # and ## headings, - and 1. lists. */
export interface BlankContent { text: string }

export type NoteContent = CornellContent | OutlineContent | MappingContent | ChartingContent | BoxingContent | BlankContent;

function Cue({ children }: { children: ReactNode }) {
  return <span style={{ ...HANDWRITING, color: NOTE_PEN, fontSize: '1.05rem', lineHeight: 1.1 }}>{children}</span>;
}

// ---- Blank page Markdown --------------------------------------------------
// Parsed into elements, never HTML, so shared free-form notes can't inject markup.

function inline(text: string, key: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
    .filter((p) => p !== '')
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) return <strong key={`${key}-${i}`}>{part.slice(2, -2)}</strong>;
      if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) return <em key={`${key}-${i}`}>{part.slice(1, -1)}</em>;
      return part;
    });
}

export function renderBlankMarkdown(text: string): ReactElement {
  const lines = text.split('\n');
  const blocks: ReactElement[] = [];
  let i = 0;
  const list = (pattern: RegExp, Tag: 'ul' | 'ol', className: string) => {
    const start = i;
    const items: ReactElement[] = [];
    for (let m; i < lines.length && (m = lines[i].match(pattern)); i++) items.push(<li key={i}>{inline(m[1], `li-${i}`)}</li>);
    blocks.push(<Tag key={`${Tag}-${start}`} className={className}>{items}</Tag>);
  };
  while (i < lines.length) {
    const line = lines[i];
    const h2 = line.match(/^##\s+(.*)/);
    const h1 = line.match(/^#\s+(.*)/);
    if (h2) { blocks.push(<h3 key={i} className="text-base font-semibold mt-4 mb-1.5 first:mt-0">{inline(h2[1], `h-${i}`)}</h3>); i++; }
    else if (h1) { blocks.push(<h2 key={i} className="text-lg font-bold mt-4 mb-2 first:mt-0">{inline(h1[1], `h-${i}`)}</h2>); i++; }
    else if (/^[-*]\s+/.test(line)) list(/^[-*]\s+(.*)/, 'ul', 'list-disc pl-5 mb-2 space-y-0.5');
    else if (/^\d+\.\s+/.test(line)) list(/^\d+\.\s+(.*)/, 'ol', 'list-decimal pl-5 mb-2 space-y-0.5');
    else if (line.trim() === '') i++;
    else { blocks.push(<p key={i} className="mb-2 last:mb-0">{inline(line, `p-${i}`)}</p>); i++; }
  }
  return blocks.length ? <div>{blocks}</div> : <p className="italic text-gray-400">Empty page.</p>;
}

// ---- Rendered notes -------------------------------------------------------

function CornellView({ content }: { content: CornellContent }) {
  return (
    <div>
      <div className="space-y-3">
        {content.pairs.map((p, i) => (
          <div key={i} className="flex gap-4">
            <div className="w-[34%] flex-shrink-0"><Cue>{p.cue || '—'}</Cue></div>
            <div className="flex-1 text-[0.92rem]" style={{ color: NOTE_INK }}>{p.note}</div>
          </div>
        ))}
      </div>
      {content.summary && (
        <div className="pt-3 mt-3 border-t" style={{ borderColor: NOTE_RULE }}>
          <Cue>Summary —</Cue> <span className="text-[0.85rem]" style={{ color: NOTE_SUBTLE }}>{content.summary}</span>
        </div>
      )}
    </div>
  );
}

function OutlineView({ content }: { content: OutlineContent }) {
  return (
    <div className="text-[0.92rem] space-y-1.5" style={{ color: NOTE_INK }}>
      {content.rows.map((r, i) => (
        <div key={i} style={{ paddingLeft: `${Math.min(r.depth, 4) * 1.4}rem` }}>
          {r.depth === 0 ? <span className="font-semibold">{r.text}</span> : r.depth === 1 ? <span>— {r.text}</span> : <span style={{ color: NOTE_SUBTLE }}>· {r.text}</span>}
        </div>
      ))}
    </div>
  );
}

function MappingView({ content }: { content: MappingContent }) {
  return (
    <div>
      <div className="rounded-lg px-4 py-2.5 inline-block mb-4" style={{ background: `${NOTE_HIGHLIGHT}80` }}>
        <span className="font-semibold text-sm" style={{ color: NOTE_INK }}>{content.center || 'Central idea'}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {content.branches.filter((b) => b.label.trim()).map((b, i) => (
          <div key={i} className="rounded-lg px-3 py-2" style={{ border: `1.2px solid ${NOTE_INK}` }}>
            <div className="text-sm font-semibold" style={{ color: NOTE_INK }}>{b.label}</div>
            {b.note && <div className="text-xs mt-0.5" style={{ color: NOTE_SUBTLE }}>{b.note}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartingView({ content }: { content: ChartingContent }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[0.85rem] border-collapse" style={{ color: NOTE_INK }}>
        <thead>
          <tr>
            {content.columns.map((h, i) => <th key={i} scope="col" className="text-left pb-2 pr-2 border-b font-semibold" style={{ borderColor: NOTE_INK }}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {content.rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${NOTE_RULE}` }}>
              {r.map((c, j) => <td key={j} className="py-2 pr-2">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BoxingView({ content }: { content: BoxingContent }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {content.boxes.map((b, i) => (
        <div key={i} style={{ border: `1.2px solid ${NOTE_INK}`, borderRadius: 6, padding: '0.6rem 0.75rem' }}>
          <div className="text-[0.8rem] font-semibold mb-1" style={{ color: NOTE_PEN }}>{b.heading}</div>
          <div className="text-[0.8rem]" style={{ color: NOTE_SUBTLE }}>{b.content}</div>
        </div>
      ))}
    </div>
  );
}

export interface NoteFormatViewProps {
  format: NoteFormat;
  /** Parsed content, or the JSON string the API stores. */
  content: NoteContent | string;
}

function NoteBody({ format, content }: { format: NoteFormat; content: NoteContent }) {
  switch (format) {
    case 'cornell': return <CornellView content={content as CornellContent} />;
    case 'outline': return <OutlineView content={content as OutlineContent} />;
    case 'mapping': return <MappingView content={content as MappingContent} />;
    case 'charting': return <ChartingView content={content as ChartingContent} />;
    case 'boxing': return <BoxingView content={content as BoxingContent} />;
    case 'blank': return <div className="text-[0.92rem]" style={{ color: NOTE_INK }}>{renderBlankMarkdown((content as BlankContent).text ?? '')}</div>;
  }
}

/** A saved note drawn on "paper" in its format's layout. */
export function NoteFormatView({ format, content }: NoteFormatViewProps) {
  let parsed: NoteContent;
  try {
    parsed = typeof content === 'string' ? JSON.parse(content) : content;
  } catch {
    return <p className="text-sm text-gray-400 italic">Could not display this note.</p>;
  }
  return (
    <div className="rounded-md p-4" style={{ background: NOTE_PAPER, border: `1px solid ${NOTE_RULE}` }}>
      <NoteBody format={format} content={parsed} />
    </div>
  );
}

// ---- Format gallery -------------------------------------------------------
// Each card shows a filled-in sample of its format, scaled down.

const SAMPLES: Record<Exclude<NoteFormat, 'blank'>, NoteContent> = {
  cornell: {
    pairs: [
      { cue: 'What triggers a page fault?', note: 'Virtual memory lets a process address more memory than physically exists — OS maps pages to disk when RAM is full.' },
      { cue: 'Define "thrashing"', note: 'System spends more time swapping pages than executing — happens when working set exceeds available frames.' },
      { cue: 'Why LRU over FIFO?', note: 'LRU approximates future access with past behavior; FIFO evicts oldest regardless of relevance.' },
    ],
    summary: 'Virtual memory trades disk speed for address space; eviction policy determines thrashing risk.',
  },
  outline: {
    rows: [
      { depth: 0, text: 'Cellular Respiration' },
      { depth: 1, text: 'Glycolysis' },
      { depth: 2, text: 'Occurs in cytoplasm' },
      { depth: 2, text: 'Net gain: 2 ATP' },
      { depth: 1, text: 'Krebs Cycle' },
      { depth: 2, text: 'Produces NADH, FADH₂' },
      { depth: 1, text: 'Electron Transport Chain' },
      { depth: 2, text: 'Produces ~34 ATP' },
    ],
  },
  mapping: {
    center: 'French Revolution',
    branches: [
      { label: 'Causes', note: '' },
      { label: 'Key Figures', note: '' },
      { label: 'Timeline', note: '' },
      { label: 'Aftermath', note: '' },
    ],
  },
  charting: {
    columns: ['Date', 'Event', 'Significance'],
    rows: [
      ['1776', 'Declaration of Independence', 'Formalized break from Britain'],
      ['1789', 'Constitution ratified', 'Established federal framework'],
      ['1803', 'Louisiana Purchase', 'Doubled U.S. territory'],
    ],
  },
  boxing: {
    boxes: [
      { heading: 'Big-O Basics', content: 'O(1), O(log n), O(n), O(n²) — growth rate as input scales.' },
      { heading: 'Sorting', content: 'Merge sort: O(n log n), stable. Quicksort: avg O(n log n), in-place.' },
      { heading: 'Data Structures', content: 'Hash map: O(1) avg lookup. BST: O(log n) if balanced.' },
    ],
  },
};

function BlankSample() {
  return (
    <div className="h-full flex flex-col items-center justify-center pt-6">
      <div className="w-full space-y-2.5 opacity-40">
        {['70%', '85%', '45%'].map((w) => <div key={w} className="h-2 rounded-full mx-auto" style={{ background: NOTE_RULE, width: w }} />)}
      </div>
      <p className="mt-4" style={{ ...HANDWRITING, color: NOTE_PEN, fontSize: '1.1rem' }}>Just start typing…</p>
    </div>
  );
}

export interface NoteFormatGalleryProps {
  /** Picking a format opens the composer in it. */
  onSelect: (format: NoteFormat) => void;
  formats?: NoteFormatMeta[];
}

/** "Pick a format to start writing": one card per format with a sample. */
export function NoteFormatGallery({ onSelect, formats = NOTE_FORMATS }: NoteFormatGalleryProps) {
  return (
    <div className="mb-6">
      <p className="text-sm text-gray-500 mb-3">Pick a format to start writing — research-backed methods, matched to how a class is taught.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {formats.map((f) => (
          <div
            key={f.id}
            className="relative bg-white rounded-2xl border border-gray-200 p-4 hover:border-kaleiopi-purple-400 hover:shadow-md transition-all focus-within:ring-2 focus-within:ring-kaleiopi-purple-400"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              {/* The title's click area stretches over the whole card. */}
              <button
                type="button"
                onClick={() => onSelect(f.id)}
                aria-label={`Write in ${f.name} format`}
                className="text-left after:absolute after:inset-0 after:rounded-2xl focus:outline-none"
                style={{ ...DISPLAY, fontWeight: 600, fontSize: '1.05rem', color: NOTE_INK }}
              >
                {f.name}
              </button>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded flex-shrink-0" style={{ background: NOTE_HIGHLIGHT, color: NOTE_INK }}>{f.tag}</span>
            </div>
            <div aria-hidden="true" className="rounded-md overflow-hidden mb-2" style={{ background: NOTE_PAPER, border: `1px solid ${NOTE_RULE}`, height: 120 }}>
              <div style={{ transform: 'scale(0.42)', transformOrigin: 'top left', width: '238%', height: '238%', padding: '0.9rem' }}>
                {f.id === 'blank' ? <BlankSample /> : <NoteBody format={f.id} content={SAMPLES[f.id]} />}
              </div>
            </div>
            <p className="text-xs" style={{ color: NOTE_SUBTLE }}>{f.blurb}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
