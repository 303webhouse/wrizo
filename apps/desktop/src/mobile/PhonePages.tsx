// PAGES, ON THE NEW PHONE (MOBILE-B; Fable's phone brief, Dec 26, section 5): the Page she worked in last, with its last lines; then her Projects, Pages standing and Boards lying. A press opens the thing.
import type { ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { getJournalEntry } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { isNotePageId } from './notePages';
import { Cards } from './PhoneOpen';
import { Faces, hasFaces } from './faces';
import { docLines, onDeskDoc, pageLines, pinnedLines, projectContents, projectLines, unfiledLines } from './shelf';

type Sheaf = { key: string; name: string; project?: string; docs: { id: string; name: string }[]; boards: { id: string; name: string }[] };

/** The end of the Page: its last lines, as she left them; none where she has written nothing. */
function lastLines(lines: string[]): string[] {
  const last = lines.slice(-2).join('\n');
  if (last.length <= 260) return last ? last.split('\n') : [];
  // cut where a sentence begins, in the first half of what is kept; else where a word does
  const tail = last.slice(-260), sentence = tail.slice(0, 160).search(/[.!?…"”’)]\s+\S/), word = tail.indexOf(' ');
  const from = sentence >= 0 ? sentence + tail.slice(sentence).search(/\s\S/) + 1 : word + 1;
  return ((sentence >= 0 ? '' : '\u2026') + tail.slice(from)).split('\n');
}

export function PhonePages({ t, words, rail, onDoc, onBoard, onProject, empty }: {
  t: (term: DeskTermId) => string; words: { untitled: string; notebook: string; root: string };
  /** her pins, as the account holds them */ rail: unknown; onDoc: (id: string) => void; onBoard: (id: string) => void; onProject: (id: string) => void; /** nothing yet: the blank thing and one press */ empty: ReactNode;
}): ReactNode {
  const pages = docLines(words.untitled).filter((d) => !isNotePageId(d.id));
  const sheaves: Sheaf[] = projectLines(words.notebook, words.root).map((p) => {
    const c = projectContents(p.id, words.untitled);
    return { key: p.id, project: p.id, name: p.name, docs: c.docs.filter((d) => !isNotePageId(d.id)), boards: c.boards };
  });
  const loose = unfiledLines(words.untitled), docs = loose.docs.filter((d) => !isNotePageId(d.id));
  if (docs.length + loose.boards.length) sheaves.push({ key: 'none', name: t('olNotIn'), docs, boards: loose.boards });
  // her pinned Projects stand first, in her order, as on the Desk of before; the Page on her desk says so
  const pins = pinnedLines(rail, words.notebook, words.root).map((p) => p.id), place = (s: Sheaf): number => { const i = s.project ? pins.indexOf(s.project) : -1; return i < 0 ? pins.length : i; };
  const shown = sheaves.filter((s) => s.docs.length + s.boards.length).sort((a, b) => place(a) - place(b));
  const desk = onDeskDoc(words.untitled)?.id;
  const last = [...pages].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  if (!last && !shown.length) return <div className="mc-body">{empty}</div>;
  const home = last ? shown.find((s) => s.docs.some((d) => d.id === last.id)) : undefined;
  return (
    <div className="mc-body mc-pages">
      {last && (
        <button type="button" className="mc-lastpage" data-last-page={last.id} onClick={() => onDoc(last.id)}>
          <span className="mc-lp-head"><b>{last.name}</b>{last.id === desk ? <span data-on-desk="">{t('mobileOnDesk')}</span> : home?.project && <span>{home.name}</span>}</span>
          {lastLines(pageLines(last.id)).map((line, i) => <span key={i} className="mc-lp-line">{line}</span>)}
        </button>
      )}
      {shown.map((s) => (
        <section key={s.key} data-sheaf={s.key}>
          {s.project ? <button type="button" className="mc-pt" onClick={() => onProject(s.project!)}>{s.name}</button> : <h2 className="mc-pt">{s.name}</h2>}
          <div className="mc-shelfrow">
            {s.docs.map((d) => (
              <button key={d.id} type="button" className="mc-stand" data-page={d.id} onClick={() => onDoc(d.id)}>
                <span className="mc-pcs"><span className="mc-tiny">{pageLines(d.id).join('\n').slice(0, 260)}</span></span>
                <span className="mc-under-name">{d.name}</span>
                {d.id === desk && <span className="mc-on-desk" data-on-desk="">{t('mobileOnDesk')}</span>}
              </button>
            ))}
            {s.boards.map((b) => {
              const cards = liveBoxes(getJournalEntry(b.id)?.boxes ?? []).filter((c) => c.kind === 'text' || c.kind === 'ink' || c.kind === 'page-pin');
              return (
                <button key={b.id} type="button" className="mc-lie" data-board={b.id} onClick={() => onBoard(b.id)}>
                  <span className="mc-pcs">{hasFaces(liveBoxes(getJournalEntry(b.id)?.boxes ?? [])) ? <Faces boxes={liveBoxes(getJournalEntry(b.id)?.boxes ?? [])} of={b.id} /> : !!cards.length && <Cards cards={cards} />}</span>
                  <span className="mc-under-name">{b.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
