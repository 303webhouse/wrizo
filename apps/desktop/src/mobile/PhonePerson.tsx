// A PLACE'S OWN PAGE TOO (next-wave-3-brief-dec24.md, part 7: "the same shape: its picture or its spot on the map, its facts, every line that names it").
// HER PEOPLE ON THE PHONE (MOBILE-B; Fable, Dec 24, 1:59 pm: "A person's Card on a People Board opens as a page of its own: the figure (drawn from the kept names, the drawing loaded only then), their facts, their
// family, and every line about them in the Pages that are already on the phone, each a press from its Page. To read, not to change."). The figure first; the lines are read after the page stands, so a long book never
// holds the rest back. Every reader is the desk's own: the family chart's, and Where Did I Say That?'s. Nothing is written.
import { useEffect, useState, type ReactNode } from 'react';
import type { Box, Stroke } from '../types';
import { getJournalEntries, getJournalEntry, subscribe } from '../store/persistence';
import { nameKey } from '../store/cardNames';
import { placeSign } from '../store/placeSigns';
import { liveBoxes } from '../store/boxTombstones';
import { firstPlainLine } from '../store/entryText';
import { kindedCards } from '../store/storyBible';
import { peopleChart } from '../store/peopleChart';
import { faceOf, keptOf } from '../store/keptPerson';
import { isPictureField } from '../store/peoplePickers';
import { cardForms, linesOf, mentionsOf, type Line } from '../store/mentions';
import { saidScope } from '../reorg/whereSaidRead';
import { KeptFigure } from '../reorg/KeptFigure';
import type { DeskTermId } from '../store/deskLexicon';
import { cardFacts } from './phonePage';
import { PRINTS_OTHERWISE, shown } from './phoneMarks';
import { PhoneLand } from './PhoneLand';
import { wantLine } from './wantLine';
import { scrolledTo, scrollPageTo } from './panes';
import { Face, pictureOf } from './faces';

type T = (term: DeskTermId) => string;

/** The name and kind of a Card that has a page of its own (a Person or a Place), else null: it opens as a Card. */
export function ownPage(boardId: string, boxes: Box[], cardId: string): { name: string; kind: 'person' | 'place' } | null {
  const c = kindedCards({ id: boardId, name: '', boxes }).find((x) => x.card.id === cardId);
  return c && (c.kind === 'person' || c.kind === 'place') ? { name: c.name, kind: c.kind } : null;
}

/** Where a Place stands on a map: on its own Board's land, else on a land in the same Project that holds a Place of the same name. */
function spotOf(boardId: string, boxes: Box[], card: Box, name: string): { live: Box[]; strokes?: Stroke[]; id: string } | null {
  if (placeSign(boxes, card)) return { live: boxes, strokes: getJournalEntry(boardId)?.strokes, id: card.id };
  const project = getJournalEntry(boardId)?.projectId;
  if (!project) return null;
  for (const e of getJournalEntries()) {
    if (e.id === boardId || e.pageType !== 'board' || e.projectId !== project || e.deletedAt || e.purgedAt) continue;
    const there = liveBoxes(e.boxes);
    const hit = there.find((b) => nameKey(firstPlainLine(b.text ?? '')) === nameKey(name) && placeSign(there, b));
    if (hit) return { live: there, strokes: e.strokes, id: hit.id };
  }
  return null;
}

// A drawing is fetched once, quietly, when the phone first holds a kept person or a kept face, so it is there with no signal (public/m/sw.js keeps a built file the first time it passes). Each only
// where a kept value has one: the Silhouettes' for a person, the Faces' for a face.
const fetched = { person: false, face: false };
export function keepTheDrawing(): void {
  if (!navigator.serviceWorker || (fetched.person && fetched.face)) return;
  const kept = getJournalEntries().flatMap((e) => (e.pageType === 'board' ? liveBoxes(e.boxes).flatMap((b) => Object.values(b.fields ?? {})) : []));
  const take = (which: 'person' | 'face', load: () => Promise<unknown>) => { fetched[which] = true; void navigator.serviceWorker.ready.then(load).catch(() => { fetched[which] = false; }); };
  if (!fetched.person && kept.some((v) => keptOf(v))) take('person', () => Promise.all([import('../studio/people/draw'), import('../studio/people/kept')]));
  if (!fetched.face && kept.some((v) => faceOf(v))) take('face', () => import('../studio/faces/faceBitmap'));
}

const FAMILY_FIELDS = new Set(['parent', 'parent2', 'partner', 'house']);
type Kin = { id: string; name: string; what: DeskTermId };

function kinOf(boardId: string, boxes: Box[], cardId: string): Kin[] {
  const chart = peopleChart(boxes, boardId);
  const names = new Map(boxes.filter((b) => b.kind === 'text').map((b) => [b.id, firstPlainLine(b.text ?? '')]));
  const pick = (ids: string[], what: DeskTermId): Kin[] => [...new Set(ids)].flatMap((id) => (names.get(id) ? [{ id, name: names.get(id)!, what }] : []));
  return [
    ...pick(chart.lines.filter((l) => l.kind === 'parent' && l.to === cardId).map((l) => l.from), 'peopleFieldParent'),
    ...pick(chart.lines.filter((l) => l.kind === 'partner' && (l.from === cardId || l.to === cardId)).map((l) => (l.from === cardId ? l.to : l.from)), 'peopleFieldPartner'),
    ...pick(chart.lines.filter((l) => l.kind === 'parent' && l.from === cardId).map((l) => l.to), 'whoChild'),
    ...pick(chart.houses.filter((h) => h.people.includes(cardId)).map((h) => h.card), 'peopleKindHouse'),
  ];
}

interface Said { lines: Array<Line & { where: string }>; pages: number }

/** Every line that names this person, as Where Did I Say That? finds them, in reading order. */
function saidOf(boardId: string, cardId: string, untitled: string): Said {
  const scope = saidScope(boardId, untitled);
  const found = scope ? cardForms(scope.boards, boardId, cardId) : null;
  if (!scope || !found) return { lines: [], pages: 0 };
  const lines = linesOf(mentionsOf({ name: found.card.name, also: found.card.also }, scope.pages, [...found.others, ...(found.card.parts ?? [])])).map((line) => {
    const page = scope.pages.find((p) => p.id === line.page);
    const section = page?.sections.find((s) => s.id === line.section);
    return { ...line, where: [page?.name, page && page.sections.length > 1 ? section?.name : ''].filter(Boolean).join(' · ') };
  });
  return { lines, pages: new Set(lines.map((l) => l.page)).size };
}

/** A stretch of a sentence as it shows: no marks, no cites, no note numbers. */
const plain = (sentence: string, a: number, b: number): string => shown(sentence, a, b).replace(PRINTS_OTHERWISE, '');

function Sentence({ line }: { line: Line }): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of [...line.marks].sort((x, y) => x[0] - y[0])) {
    if (a < at) continue;
    out.push(plain(line.sentence, at, a), <b key={a}>{plain(line.sentence, a, b)}</b>);
    at = b;
  }
  out.push(plain(line.sentence, at, line.sentence.length));
  return <>{out}</>;
}

/** Where she was on a person's page before she pressed a line, so Back puts her there. */
const left = new Map<string, number>();

export function PhonePerson({ t, kind, boardId, boxes, card, untitled, photo, open }: { t: T; kind: 'person' | 'place'; boardId: string; boxes: Box[]; card: Box; untitled: string; photo: (file: string) => ReactNode; open: (...to: string[]) => void }): ReactNode {
  const [said, setSaid] = useState<Said | null>(null);
  useEffect(() => {
    setSaid(null);
    if (!left.has(card.id)) scrollPageTo(0);
    const read = () => setSaid(saidOf(boardId, card.id, untitled));
    const soon = window.setTimeout(read, 30);   // the figure and the facts stand first
    const off = subscribe(read);
    return () => { window.clearTimeout(soon); off(); };
  }, [boardId, card.id, untitled]);
  useEffect(() => {
    const y = said ? left.get(card.id) : undefined;
    if (y === undefined) return;
    left.delete(card.id);
    scrollPageTo(y);
  }, [said, card.id]);

  const facts = cardFacts(boxes, card, untitled);
  const portrait = facts.find((f) => isPictureField(f.id));
  const face = kind === 'person' && document.documentElement.hasAttribute('data-anew') ? pictureOf(boxes, card) : null;
  const kin = kind === 'person' ? kinOf(boardId, boxes, card.id) : [];
  const tied = new Set(kin.map((k) => k.id));
  // a tie the Family part names is not said twice; one it cannot name stays a fact
  const rest = facts.filter((f) => !isPictureField(f.id) && !(FAMILY_FIELDS.has(f.id) && tied.has((card.fields?.[f.id] as { b?: string } | undefined)?.b ?? '')));
  const [name = '', ...more] = (card.text ?? '').split('\n');
  const words = more.join('\n').trim();
  const spot = kind === 'place' ? spotOf(boardId, boxes, card, firstPlainLine(name)) : null;
  const initial = <span className="mc-kept" aria-hidden="true">{[...firstPlainLine(name)][0]?.toUpperCase() ?? ''}</span>;
  return (
    <div className="mc-person" data-mc-person="">
      {/* on the new phone her picture fills the Card's width, square, from its top, as on the wall (Fable, Dec 27, 7:05 am) */}
      {(card.file || portrait) && (
        <div className="mc-person-figure">
          {face ? <Face picture={face} card={card} of={boardId} own /> : portrait?.kept !== undefined ? <KeptFigure value={card.fields?.[portrait.id]} of={boardId} fallback={initial} /> : photo(portrait?.file ?? card.file ?? '')}
        </div>
      )}
      {spot && <PhoneLand t={t} boxes={spot.live} strokes={spot.strokes} only={spot.id} />}
      {words && <p className="mc-person-words">{words}</p>}
      {rest.length > 0 && <dl className="mc-facts">{rest.map((f) => <div key={f.id}><dt>{f.name}</dt><dd>{f.file ? photo(f.file) : f.text}</dd></div>)}</dl>}
      {kin.length > 0 && (
        <section>
          <h2 className="mc-h2">{t('chartFamily')}</h2>
          <ul className="mc-kin">
            {kin.map((k) => <li key={`${k.what} ${k.id}`} data-mc-kin=""><button type="button" onClick={() => open('card', boardId, k.id)}><span className="mc-kin-what">{t(k.what)}</span><span className="mc-kin-name">{k.name}</span></button></li>)}
          </ul>
        </section>
      )}
      {/* with no line there is nothing to show on the new phone: no head and no sentence */}
      {said && (said.lines.length > 0 || !document.documentElement.hasAttribute('data-anew')) && (
        <section className="mc-noshare">
          <h2 className="mc-h2">{t('whereSaidLines')}</h2>
          {said.lines.length === 0 && <p className="mc-person-none">{t('whereSaidNone').replace('{name}', firstPlainLine(name))}</p>}
          {said.lines.length > 0 && <p className="mc-person-count" data-mc-count="">{`${said.lines.length === 1 ? t('whereSaidOne') : t('whereSaidMany').replace('{n}', String(said.lines.length))} ${said.pages === 1 ? t('whereSaidOnOne') : t('whereSaidOnMany').replace('{n}', String(said.pages))}`}</p>}
          <ol className="mc-said">
            {said.lines.map((line, i) => (
              <li key={`${line.section} ${line.element ?? ''} ${line.from}`}>
                {(i === 0 || said.lines[i - 1].where !== line.where) && <h3 className="mc-said-where">{line.where}</h3>}
                <button type="button" data-mc-line="" onClick={() => { left.set(card.id, scrolledTo()); wantLine(line.section, line.sentence, line.marks[0]); open('doc', line.section, 'read', line.section); }}><Sentence line={line} /></button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
