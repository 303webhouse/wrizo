// WHERE DID I SAY THAT?, IN FEEDBACK (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 3; the Wrizors' frames wrizors-dec23-continuity 1, 9 and 10). No AI, nothing sent, nothing saved.
// The list: her People and Places, those this Page names first, each with the lines that name them across her Project (store/mentions.ts). A press on a name: every line, grouped by the Page it is on, her whole
// sentence letter for letter with the name marked; a press on a line takes her to it. The list is worked out when she opens it or a name, never on a key.
//   PAGE IS PRIMARY: it lives in the Back menu and moves nothing. A line in another Section of this Page opens it as the Sections list would; a line on another Page opens it with Back to this one.
import { memo, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { cardForms, linesOf, mentionRows, mentionsOf, type Line, type SaidRow } from '../store/mentions';
import { editorPlainText } from '../store/lineRows';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { useProjectName } from './ReorgRail';
import { goOpenScript, openScriptPlace, wantJump } from './search/openScript';
import { startBoardTrip } from './split/fullTrip';
import { land, landWhenShown } from './StoryNamesTab';
import { saidScope, type SaidScope } from './whereSaidRead';
import { carrySaid, setSaid, shutSaid, useSaid } from './whereSaidState';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const lineKey = (l: Line): string => `${l.section} ${l.element ?? ''} ${l.from}`;
const initial = (name: string): string => Array.from(name.replace(/^the\s+/i, '').trim())[0]?.toUpperCase() ?? '';

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M13.5 8h-10M7 4.5L3.5 8 7 11.5" /></svg>);
const Said = () => (<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h16v11h-8l-5 4v-4H4z" /><path d="M8 9h8M8 12.5h5" /></svg>);
const CardMark = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

/** The door at the foot of Feedback's lenses. */
export function WhereSaidDoor() {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-said-doors" data-said-doors="">
      <div className="wz-tutor-h">{t('whereSaidProject')}</div>
      <button type="button" className="wz-said-door" data-said-door="" onMouseDown={holdFocus} onClick={() => setSaid({ open: true, card: null, cur: null, q: '', more: false, shut: [] })}>
        <Said /><span>{t('whereSaid')}</span><span className="wz-said-chev" aria-hidden="true">›</span>
      </button>
    </div>
  );
}

/** A sentence of hers with the name in it marked. */
function marked(line: Line): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  line.marks.forEach(([a, b], i) => {
    out.push(line.sentence.slice(at, a), <b key={i} className="wz-said-name">{line.sentence.slice(a, b)}</b>);
    at = b;
  });
  out.push(line.sentence.slice(at));
  return out;
}

export const WhereSaid = memo(function WhereSaid({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const projectName = useProjectName();
  const look = useSaid();
  const untitled = t('reorgUntitled');   // a word, not `t`: `t` is new at every draw, and a reading hung on it would read again at every draw
  const which = look.card ? `${look.card.board} ${look.card.card}` : '';
  // read when the list or a name is opened, and on another Section: never on a key. In an effect, not in the draw: reading a script first asks its Page to save
  const [read, setRead] = useState<{ scope: SaidScope; rows: SaidRow[] } | null>(null);
  useEffect(() => {
    const scope = saidScope(entryId, untitled);
    setRead(scope ? { scope, rows: mentionRows(scope.boards, scope.pages, scope.here) } : null);
  }, [entryId, which, untitled]);
  // the name she opened, worked out once for each reading
  const opened = useMemo(() => {
    const card = look.card;
    const row = card && read ? read.rows.find((r) => r.board === card.board && r.card === card.card) ?? null : null;
    if (!row || !read) return null;
    const found = cardForms(read.scope.boards, row.board, row.card);
    return { row, card: found?.card ?? null, lines: found ? linesOf(mentionsOf(found.card, read.scope.pages, found.others)) : [] };
  }, [read, which]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!read) return null;
  const { scope, rows } = read;
  const fill = (s: string, parts: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => String(parts[k] ?? m));

  const openCard = (r: SaidRow) => {
    const board = getJournalEntry(r.board);
    if (!board) return;
    flushNow();
    startBoardTrip(entryId, r.board, openScriptPlace(entryId), false);
    navigate(routeForEntry(board), { state: { openCardId: r.card } });
  };

  const go = (line: Line, from: SaidScope) => {
    const to = getJournalEntry(line.section), here = getJournalEntry(entryId);
    if (!to || !here) return;
    setSaid({ cur: lineKey(line) });
    const place = { section: line.section, at: line.at, end: line.end };
    if (line.section === entryId) {
      const editor = document.querySelector<HTMLElement>('.forward-only-editor');
      if (line.element) goOpenScript(entryId, line.element);
      else if (editor) {
        // she may have written above it since the list was read: find her sentence where it stands now
        const now = editorPlainText(editor);
        const moved = now.slice(line.from, line.to) === line.sentence ? 0 : now.indexOf(line.sentence) - line.from;
        if (moved === 0 || now.indexOf(line.sentence) >= 0) land(editor, { ...place, at: place.at + moved, end: place.end + moved });
      }
      return;
    }
    flushNow();
    carrySaid(to.id);
    if (line.element) wantJump(to.id, line.element);
    const doc = partsOfDoc(here).doc;
    if (partsOfDoc(to).doc.id === doc.id) { movingToSection(to.id); navigate(routeForEntry(to)); }
    else navigate(routeForEntry(to), { state: { fromBoardId: entryId, fromBoardTitle: doc.name || untitled } });
    if (!line.element) {
      const text = from.pages.flatMap((p) => p.sections).find((s) => s.id === line.section)?.text ?? '';
      landWhenShown(place, text.slice(0, line.end));
    }
  };

  const head = (
    <div className="wz-said-head">
      <button type="button" className="wz-said-icon" data-said-back="" aria-label={t('whereSaidBack')} title={t('whereSaidBack')} onMouseDown={holdFocus} onClick={() => (look.card ? setSaid({ card: null, cur: null }) : shutSaid())}><Arrow /></button>
      <span className="wz-said-title">{t('whereSaid')}</span>
    </div>
  );

  if (opened) {
    const { row, card, lines } = opened;
    const pageCount = new Set(lines.map((l) => l.page)).size;
    const looked = card ? [...new Set([card.name, ...(card.also ?? []), ...(card.parts ?? [])])] : [];
    const names = looked.length > 1 ? fill(t('whereSaidAnd'), { a: looked.slice(0, -1).join(', '), b: looked[looked.length - 1] }) : looked[0] ?? '';
    // her lines come in the order of her Pages and Sections; a group is one Section's run
    const groups: { key: string; page: string; section: string; lines: Line[] }[] = [];
    for (const l of lines) {
      const last = groups[groups.length - 1];
      if (last && last.section === l.section && last.page === l.page) last.lines.push(l);
      else groups.push({ key: `${l.page} ${l.section}`, page: l.page, section: l.section, lines: [l] });
    }
    const nameOfGroup = (g: { page: string; section: string }): string => {
      const page = scope.pages.find((p) => p.id === g.page);
      if (!page) return untitled;
      return page.sections.length > 1 ? `${page.name} · ${page.sections.find((s) => s.id === g.section)?.name ?? untitled}` : page.name;
    };
    return (
      <div className="wz-said" data-said="card">
        {head}
        <div className="wz-said-who">
          <span className="wz-said-tile" aria-hidden="true">{initial(row.name)}</span>
          <span className="wz-said-whose">
            <span className="wz-said-whoname" data-said-who="">{row.name}</span>
            <span className="wz-said-count" data-said-count="">{lines.length === 1 ? t('whereSaidOne') : fill(t('whereSaidMany'), { n: lines.length })} {pageCount === 1 ? t('whereSaidOnOne') : fill(t('whereSaidOnMany'), { n: pageCount })}</span>
          </span>
          <button type="button" className="wz-said-icon" data-said-card="" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => openCard(row)}><CardMark /></button>
        </div>
        {lines.length === 0 && <p className="wz-said-none" data-said-none="">{fill(t('whereSaidNone'), { name: row.name })}</p>}
        {groups.map((g) => {
          const shut = look.shut.includes(g.key);
          return (
            <section key={g.key} className="wz-said-group" data-said-group="">
              <button type="button" className="wz-said-grouphead" aria-expanded={!shut} onMouseDown={holdFocus} onClick={() => setSaid({ shut: shut ? look.shut.filter((k) => k !== g.key) : [...look.shut, g.key] })}>
                <span className="wz-said-pagename" data-said-pagename="">{nameOfGroup(g)}</span>
                <span className="wz-said-num">{g.lines.length}</span>
                {g.page === scope.here && <span className="wz-said-thispage" data-said-thispage="">{t('whereSaidThisPage')}</span>}
                <span className="wz-said-chev" aria-hidden="true">{shut ? '▸' : '▾'}</span>
              </button>
              {!shut && (
                <ul className="wz-said-lines">
                  {g.lines.map((l) => (
                    <li key={lineKey(l)}><button type="button" className="wz-said-line" data-said-line="" data-part={l.part ? 'true' : undefined} aria-current={look.cur === lineKey(l) ? 'true' : undefined} onMouseDown={holdFocus} onClick={() => go(l, scope)}>{marked(l)}</button></li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
        <p className="wz-said-looks" data-said-looks="">{fill(t('whereSaidLooks'), { names })}</p>
      </div>
    );
  }

  const q = look.q.trim().toLowerCase();
  const fits = (r: SaidRow) => !q || [r.name, ...r.also].some((n) => n.toLowerCase().includes(q));
  const inPage = rows.filter((r) => r.firstHere !== null && fits(r)).sort((a, b) => (a.firstHere as number) - (b.firstHere as number));
  const more = rows.filter((r) => r.firstHere === null && fits(r)).sort((a, b) => b.lines - a.lines || a.name.localeCompare(b.name));
  const list = (items: SaidRow[]) => (
    <ul className="wz-said-rows">
      {items.map((r) => (
        <li key={`${r.board} ${r.card}`}>
          <button type="button" className="wz-said-row" data-said-row={r.name} onMouseDown={holdFocus} onClick={() => setSaid({ card: { board: r.board, card: r.card }, cur: null, shut: [] })}>
            <span className="wz-said-tile" aria-hidden="true">{initial(r.name)}</span>
            <span className="wz-said-rowname">{r.name}</span>
            <span className="wz-said-num" data-said-lines="">{r.lines}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  const openMore = look.more || !!q;
  return (
    <div className="wz-said" data-said="list">
      {head}
      {rows.length === 0 ? <p className="wz-said-none" data-said-none="">{t('whereSaidNoCards')}</p> : (<>
        <input className="wz-said-find" data-said-find="" type="search" value={look.q} placeholder={t('whereSaidFind')} aria-label={t('whereSaidFind')} onChange={(e) => setSaid({ q: e.target.value })} />
        {inPage.length > 0 && (<>
          <div className="wz-said-listhead" data-said-inpage=""><span>{t('whereSaidHere')} <span className="wz-said-num">{inPage.length}</span></span><span>{t('whereSaidLines')}</span></div>
          {list(inPage)}
        </>)}
        {more.length > 0 && (<>
          <button type="button" className="wz-said-grouphead wz-said-more" data-said-more="" aria-expanded={openMore} onMouseDown={holdFocus} onClick={() => setSaid({ more: !look.more })}>
            <span>{fill(t('whereSaidMore'), { name: projectName(scope.project) })}</span><span className="wz-said-num">{more.length}</span><span className="wz-said-chev" aria-hidden="true">{openMore ? '▾' : '▸'}</span>
          </button>
          {openMore && list(more)}
        </>)}
      </>)}
    </div>
  );
});
