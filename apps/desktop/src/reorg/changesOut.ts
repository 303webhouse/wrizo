// HER CHANGES IN THE EXPORT WINDOW (EXPORT; the Wrizors' picture 4; TRUST's Track Changes): whether there are any, her words as they were kept, and the beginning of the Word file as it shows them.
// With Changes Shown is off each time the window opens and is never remembered: it is the one setting that sends the words she took out. THE ONE DOOR the kept copy leaves by, but Download Everything
// (the egress census, E6).
import { getJournalEntry } from '../store/persistence';
import { changesOf, readTrack } from '../store/track';
import { proseDocWithNotes, type Block, type Seg } from '../store/proseDoc';
import { trackedDoc } from '../store/trackedDoc';
import { readPublication, type PubDoc, type PubViewPart } from './publishing';
import type { PubPlan } from './publishingText';

/** A Section whose changes a Word file can show: her own words, on a Page Track Changes follows (never a list the app builds, a screenplay, a Board or a Title Page). */
function keptOf(p: PubViewPart): { words: string; changes: number } | null {
  if (p.plain || p.builds || p.index || p.titlePage) return null;
  const e = getJournalEntry(p.id), t = readTrack(e?.pageSettings);
  return e && t ? { words: t.words, changes: changesOf(t.words, e.text ?? '').length } : null;
}

/** `any`: this Doc has changes at all (the window shows its line only then); `going`: how many go with the Sections ticked. The same count her list says. */
export function changesFacts(doc: PubDoc, off: ReadonlySet<string>): { any: boolean; going: number } {
  let any = false, going = 0;
  for (const p of doc.parts) {
    const n = keptOf(p)?.changes ?? 0;
    any ||= n > 0;
    if (!off.has(p.id)) going += n;
  }
  return { any, going };
}

/** The Doc read again with each followed Section's words as they were kept: what the file compares against. */
export function keptDoc(entryId: string, doc: PubDoc): PubDoc | null {
  const kept = new Map(doc.parts.flatMap((p): Array<[string, string]> => { const k = keptOf(p); return k ? [[p.id, k.words]] : []; }));
  return kept.size ? readPublication(entryId, undefined, (id, text) => kept.get(id) ?? text) : null;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const stretch = (s: Seg): string => {
  if (s.cm) return '';
  let t = s.note ? `<sup>${s.note.id}</sup>` : esc(s.text).replace(/\n/g, '<br>');
  if (s.bold) t = `<strong>${t}</strong>`;
  if (s.italic) t = `<em>${t}</em>`;
  if (s.sup) t = `<sup>${t}</sup>`;
  return s.change ? `<${s.change}>${t}</${s.change}>` : t;
};
function said(b: Block): string {
  const lines = (b.figure ? b.figure.above : b.lines).map((l) => l.map(stretch).join('')).join('<br>');
  const words = b.figure && b.change ? `<${b.change}>${lines}</${b.change}>` : lines;
  if (b.heading) return `<h${Math.min(4, b.heading)}>${words}</h${Math.min(4, b.heading)}>`;
  if (b.quote) return `<blockquote><p>${words}</p></blockquote>`;
  return `<p>${b.num ? `${esc(b.num.label)} ` : b.bullet ? '• ' : ''}${words}</p>`;
}

/** The beginning of the file with her changes shown: the first ticked Section that has any, under its name, cut after `cap` characters. */
export function changesPreview(doc: PubDoc, kept: PubDoc, off: ReadonlySet<string>, plan: PubPlan | null, cap: number): string {
  const at = doc.parts.find((p) => !off.has(p.id) && (keptOf(p)?.changes ?? 0) > 0);
  const was = at && kept.parts.find((p) => p.id === at.id);
  if (!at || !was) return '';
  // a picture is no part of this beginning: its caption is (both sides read without one, so that none is told apart by it)
  const bare = (p: PubViewPart) => (p.figures ? { ...p, figures: p.figures.map((f) => ({ ...f, art: undefined })) } : p);
  const now = proseDocWithNotes(doc.title, [bare(at)], null, plan), before = proseDocWithNotes(doc.title, [bare(was)], null, plan);
  if (!now || !before) return '';
  let out = '';
  for (const b of trackedDoc(before, now).blocks) {
    if (out.length > cap) break;
    out += said(b);
  }
  return out;
}
