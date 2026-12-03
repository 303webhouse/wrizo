// THE "HOW THIS WAS WRITTEN" NOTE (TUTOR-B; Nick, Q2: a note she chooses to attach when she exports; Fable, Dec 2, 2:15 am: "the note's maker as a pure function ... Write it so the counters and the AI line
// slot in later as one row each. Stop before any export wiring that needs D7"). It says only what Wrizo recorded: a row appears when its fact exists and never otherwise. Nothing here reads the store, the clock
// or the Page's words. A new fact is one field on HowWrittenFacts and one line in ROWS.
// What the record can give today is less than the facts below allow (see factsFrom): struck words live only while the editor is open, and a sitting is tied to a Page only on an old sprint capture.
import type { DeskTermId } from './lexicon/terms';
import type { JournalEntry, SessionLog } from '../types';

export interface HowWrittenFacts {
  startedAt?: string;
  changedAt?: string;   // the record's last change of any kind, so the note never says "last written"
  importedAt?: string;
  sittings?: { count: number; minutes: number };
  struckWords?: number; // no record holds this yet
  ownLine?: string;     // typed by her for this note, optional
}
export type Words = (id: DeskTermId) => string;
export interface NoteRow { id: string; label: string; value: string }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Dec 2, 2026" in her own time zone; null when there is no readable date. */
function day(iso: string | undefined): string | null {
  const d = new Date(iso ?? '');
  return Number.isNaN(d.getTime()) ? null : `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
const row = (id: string, label: string, value: string | null): NoteRow | null => (value ? { id, label, value } : null);

const ROWS: ((f: HowWrittenFacts, w: Words) => NoteRow | null)[] = [
  (f, w) => row('started', w('howWrittenStarted'), f.importedAt ? null : day(f.startedAt)),   // an imported Page was not started here
  (f, w) => row('imported', w('howWrittenImported'), day(f.importedAt)),
  (f, w) => row('changed', w('howWrittenChanged'), day(f.changedAt)),
  (f, w) => row('sittings', w('howWrittenSittings'), f.sittings && f.sittings.count > 0 ? `${f.sittings.count} (${f.sittings.minutes} min)` : null),
  (f, w) => row('struck', w('howWrittenStruck'), f.struckWords !== undefined && f.struckWords > 0 ? String(f.struckWords) : null),
  (f, w) => row('own', w('howWrittenOwn'), (f.ownLine ?? '').replace(/\s+/g, ' ').trim()),
];

export function noteRows(facts: HowWrittenFacts, w: Words): NoteRow[] {
  return ROWS.map((make) => make(facts, w)).filter((r): r is NoteRow => r !== null);
}

/** The whole note, as it would travel. */
export function noteText(facts: HowWrittenFacts, w: Words): string {
  const rows = noteRows(facts, w).map((r) => `${r.label}: ${r.value}`);
  return [w('howWrittenTitle'), '', ...rows, ...(rows.length ? [''] : []), w('howWrittenLimit')].join('\n');
}

/** What the record really holds about one Page. Her own line is added by the preview. */
export function factsFrom(
  entry: Pick<JournalEntry, 'createdAt' | 'updatedAt' | 'importedAt' | 'sessionId'>,
  sessions: readonly Pick<SessionLog, 'id' | 'durationSec' | 'deletedAt'>[],
): HowWrittenFacts {
  const sat = entry.sessionId ? sessions.find((s) => s.id === entry.sessionId && !s.deletedAt) : undefined;
  return {
    startedAt: entry.createdAt,
    changedAt: entry.updatedAt,
    ...(entry.importedAt ? { importedAt: entry.importedAt } : {}),
    ...(sat ? { sittings: { count: 1, minutes: Math.round(sat.durationSec / 60) } } : {}),
  };
}
