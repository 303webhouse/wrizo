import { dayWord } from '../../store/dayWord';
import { useEffect, useMemo, useRef, useState } from 'react';
import { wantCard } from '../cardJump';
import { useNavigate } from 'react-router-dom';
import type { JournalEntry } from '../../types';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { getJournalEntry, subscribe } from '../../store/persistence';
import { firstLine } from '../../store/entryText';
import { routeForEntry } from '../../store/routeForEntry';
import { useProjectName } from '../ReorgRail';
import { partsOfDoc } from '../partsSeam';
import { REACHES, runSearch, snippet, type Hit, type HitGroup, type Reach } from './searchFind';
import { countLeft, placesLeft } from './elsewhere';
import { RenameElsewhere, type ElseDone } from './RenameElsewhere';
import { closeSearch, doReplace, doUndoReplace, openMore, setReplaceWith, setSearchCur, setSearchQ, setSearchReach, setTagQ, showTags, toggleReplace, getSearch, useSearch } from './searchStore';
import { TagList } from './TagList';
import { notesIn } from '../../store/notesGate';
import { useTheme } from '../../store/theme';
import { useSearchMarks } from './searchMarks';
import { scriptPlaceOf } from './scriptFind';
import { giveBack, noteBefore } from './searchBack';

// THE SEARCH MENU (the reorg's search, reorg/search/searchFind.ts for what it finds): it takes the whole Back menu's place, the tab row gone (the
// prototype's searchMenu, frames P3-26A and P3-26A2). A way back (to the tab she came from, or Close), the field with its count, one row of
// scopes and a line saying what that scope looks in, then the finds under their heads. Out in a Project a Doc shows two rows and a line for the
// rest (the find she is on is never hidden). The widen line sits under the finds. Enter: the next find in this Doc (Shift+Enter the one before),
// into another Part when this one has no more. A find in another Part opens it as moving between Parts does; a find in another Doc, or on a
// Board, opens it with the return chip. Esc closes the search.
// FIND AND REPLACE (reorg/search/replace.ts): its line is offered once the search finds something in the Doc she is in (and kept while there is
// a replace to undo); opened, a WITH field, replace all of this Doc's finds, Undo, and a Replace beside each find of this Doc (one by one).
// The finds are read again whenever the store changes, so a replace (or her own typing, saved) is never stale in the list.
// A FEW ROWS AT A TIME (Fable, Dec 25): a word found 3,500 times drew 3,500 rows at each letter, 0.8 s of them. The first stand, more come as she nears their end, and the find she is on always stands.

const REACH_WORD: Record<Reach, DeskTermId> = { doc: 'reorgSearchReachDoc', project: 'reorgSearchReachProject', all: 'reorgSearchReachAll' };
const LINE_WORD: Record<Reach, DeskTermId> = { doc: 'reorgSearchLineDoc', project: 'reorgSearchLineProject', all: 'reorgSearchLineAll' };
const fill = (s: string, vals: Record<string, string | number>): string => Object.entries(vals).reduce((acc, [k, v]) => acc.replace(`{${k}}`, String(v)), s);
/** the opening whose word the field has already selected: a later render on another page only puts the caret back */
let selectedFor = 0;
const ROWS = 100;

export function SearchMenu({ entry, open, backWord }: { entry: JournalEntry; open: boolean; backWord: string | null }) {
  const { t } = useDeskLexicon();
  const nameOf = useProjectName();
  const navigate = useNavigate();
  const s = useSearch();
  // the Tags tab (T3): with ?notes=1, in Machina; elsewhere the search is as it was
  const theme = useTheme();
  const tagsHere = notesIn(theme);
  const onTags = tagsHere && s.tags;
  const finding = onTags ? '' : s.q;
  const field = useRef<HTMLInputElement>(null);
  const withField = useRef<HTMLInputElement>(null);
  // R4 (POLISH's audit, Nov 22; Fable: after a replace the focus STAYS IN THE REPLACE FIELD): the button she pressed turns disabled once no finds are left, a row's Replace goes with its hit, and the page that took the new words
  // mounts its editor again, which hands the focus back to what held it before (that button). So the focus goes to the Replace field now, and again at each of these moments if it has dropped to the body meanwhile.
  const keepReplaceFocus = () => {
    const back = () => { const a = document.activeElement; const w = withField.current; if (w && w.isConnected && (!a || a === document.body)) w.focus({ preventScroll: true }); };
    withField.current?.focus({ preventScroll: true });
    [0, 60, 200, 500].forEach((ms) => window.setTimeout(back, ms));
  };
  const [stored, setStored] = useState(0);
  useEffect(() => subscribe(() => setStored((v) => v + 1)), []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const found = useMemo(() => runSearch(entry, finding, s.reach), [entry, finding, s.reach, stored]);
  // what the last Replace left on the Project's Cards and in her notes
  const replaced = s.said && (s.said.key === 'reorgReplacedOne' || s.said.key === 'reorgReplacedMany') ? { q: String(s.said.vals.q), put: String(s.said.vals.with) } : null;
  const left = useMemo(() => (replaced ? countLeft(placesLeft(entry, replaced.q)) : 0), [entry, replaced?.q, s.said, stored]);
  const [elseOpen, setElseOpen] = useState(false);
  const [elseDone, setElseDone] = useState<ElseDone | null>(null);
  useEffect(() => { setElseDone(null); setElseOpen(false); }, [entry.id, s.said]);
  const all = useMemo(() => found.groups.flatMap((g) => g.rows), [found]);
  const cur: Hit | null = (s.cur ? all.find((h) => h.key === s.cur) ?? found.here.find((h) => h.key === s.cur) : null)
    ?? found.here.find((h) => h.entryId === entry.id) ?? null;
  const onHere = cur && cur.entryId === entry.id && cur.boxId == null ? cur : null;
  const script = entry.pageType === 'script';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const inScript = useMemo(() => (script && onHere ? scriptPlaceOf(entry.id, onHere.at) : null), [script, entry.id, onHere?.at, stored]);
  useSearchMarks(found.q, onHere ? onHere.at : null, script, inScript);
  useState(() => noteBefore(entry));   // before anything here takes the keyboard or moves the page
  const leaving = useRef({ entry, find: onHere });
  leaving.current = { entry, find: s.cur && onHere?.key === s.cur ? onHere : null };
  useEffect(() => () => { if (!getSearch().open) giveBack(leaving.current.entry, leaving.current.find); }, []);   // (still open: she only went to another page)

  // the field takes the caret once the Back menu is open; the word is selected once for each opening, so typing replaces it
  useEffect(() => {
    if (!open) return;
    const i = field.current;
    if (!i) return;
    i.focus();
    if (selectedFor !== s.opened) { selectedFor = s.opened; i.select(); } else i.setSelectionRange(i.value.length, i.value.length);
  }, [open, s.opened]);

  const partIds = useMemo(() => new Set(partsOfDoc(entry).parts.map((p) => p.id)), [entry]);
  const go = (h: Hit) => {
    setSearchCur(h.key);
    if (h.entryId === entry.id) return;
    const to = getJournalEntry(h.entryId);
    if (!to) return;
    if (partIds.has(h.entryId)) { navigate(routeForEntry(to)); return; }
    if (h.boxId) wantCard(h.entryId, h.boxId);   // the Board opens the Card she pressed (reorg/cardJump.ts)
    navigate(routeForEntry(to), { state: { fromBoardId: entry.id, fromBoardTitle: firstLine(entry.text ?? '').trim() || t('reorgUntitled') } });
  };
  const step = (dir: 1 | -1) => {
    const list = found.here;
    if (!list.length) return;
    const at = cur ? list.findIndex((h) => h.key === cur.key) : -1;
    go(at === -1 ? list[dir > 0 ? 0 : list.length - 1] : list[(at + dir + list.length) % list.length]);
  };
  const widen: Reach | null = found.reach === 'doc' ? (found.project != null ? 'project' : 'all') : found.reach === 'project' ? 'all' : null;
  const count = found.reach === 'doc' ? fill(t('reorgSearchInDoc'), { n: found.total })
    : found.reach === 'project' ? fill(t('reorgSearchInProject'), { n: found.total, project: nameOf(found.project) }) : fill(t('reorgSearchEverywhere'), { n: found.total });
  const words = s.q.trim();
  const quiet = words.length === 1 ? t('reorgSearchTwo') : !found.q ? `${t('reorgSearchType')} ${t(LINE_WORD[found.reach])}.` : !found.total ? fill(t('reorgSearchNone'), { q: found.q }) : null;

  const head = (g: HitGroup): string => {
    if (g.kind === 'top') return `${nameOf(g.id === 'unfiled' ? null : g.id)} · ${g.n}`;
    if (g.kind === 'part') return `${g.called || fill(t('reorgSearchPart'), { n: g.name })} · ${g.n}`;   // a Section she named is called by it (the second-draft walk, Dec 26)
    const name = [g.begun && dayWord(g.begun, t), g.name || t('reorgUntitled')].filter(Boolean).join(', ');
    return `${fill(t(g.kind === 'board' ? 'reorgSearchBoardHead' : 'reorgSearchDocHead'), { name })} · ${g.n}`;
  };
  const rowsOf = (g: HitGroup): { rows: Hit[]; more: number } => {
    if (g.kind !== 'doc' || s.more[g.id] || g.rows.length <= 2) return { rows: g.rows, more: 0 };
    const first = cur && g.rows.indexOf(cur) > 1 ? [cur] : [];
    return { rows: [...first, ...g.rows.filter((h) => !first.includes(h))].slice(0, 2), more: g.rows.length - 2 };
  };
  const [upTo, setUpTo] = useState(ROWS);
  useEffect(() => { setUpTo(ROWS); }, [found.q, found.reach]);
  const drawn = useMemo(() => {
    const groups = found.groups.map((g) => ({ g, ...rowsOf(g) }));
    let n = 0, on = -1;
    for (const x of groups) { const i = cur ? x.rows.indexOf(cur) : -1; if (i >= 0) { on = n + i; break; } n += x.rows.length; }
    let left = Math.max(upTo, on + 20);
    const out: { g: HitGroup; rows: Hit[]; more: number }[] = [];
    for (const x of groups) {
      if (left <= 0) return { groups: out, rest: true };
      const rows = x.rows.slice(0, left), cut = rows.length < x.rows.length;
      left -= rows.length;
      out.push({ g: x.g, rows, more: cut ? 0 : x.more });
      if (cut) return { groups: out, rest: true };
    }
    return { groups: out, rest: false };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found, cur, upTo, s.more]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!drawn.rest || !end.current) return undefined;
    let root: HTMLElement | null = end.current.parentElement;
    while (root && !/auto|scroll/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
    const near = new IntersectionObserver((seen) => { if (seen.some((x) => x.isIntersecting)) setUpTo((n) => n + ROWS); }, { root, rootMargin: '600px 0px' });
    near.observe(end.current);
    return () => near.disconnect();
  }, [drawn]);

  return (
    <section className="reorg-search" data-search-menu aria-label={t('reorgSearch')}>
      <div className="reorg-search-top">
        <button type="button" className="reorg-search-back" data-search-back onClick={() => closeSearch()}>{fill(t('reorgSearchBack'), { where: backWord ?? t('reorgSearchClose') })}</button>
        {/* the word of the thing she pressed (Fable, Dec 25): Tags, Find and Replace, or Search */}
        <span className="reorg-search-title">{t(onTags ? 'reorgSearchTags' : s.replaceOpen && entry.pageType !== 'board' ? 'reorgReplaceLine' : 'reorgSearch')}</span>
      </div>
      <label className="reorg-search-field">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <input ref={field} type="text" data-search-q autoComplete="off" aria-label={t(onTags ? 'reorgTagsFilter' : 'reorgSearch')} placeholder={t(onTags ? 'reorgTagsFilter' : 'reorgSearch')} value={onTags ? s.tagQ : s.q}
          onChange={(e) => (onTags ? setTagQ : setSearchQ)(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
            else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
          }} />
        <span className="reorg-search-count" data-search-count>{found.q ? count : ''}</span>
      </label>
      <div className="reorg-search-scopes" role="group" aria-label={t('reorgSearchReachLabel')}>
        {REACHES.map((r) => (
          <button key={r} type="button" data-search-reach={r} aria-pressed={!onTags && found.reach === r} disabled={r === 'project' && found.project == null}
            title={r === 'project' && found.project == null ? t('reorgSearchNoProject') : undefined} onClick={() => setSearchReach(r)}>{t(REACH_WORD[r])}</button>
        ))}
        {tagsHere && <button type="button" data-search-tags aria-pressed={onTags} onClick={() => { showTags(); field.current?.focus({ preventScroll: true }); }}>{t('reorgSearchTags')}</button>}
      </div>
      {onTags && <TagList s={s} fromId={entry.id} focusField={() => field.current?.focus({ preventScroll: true })} />}
      {!onTags && entry.pageType !== 'board' && (found.here.length > 0 || s.canUndo || !!s.said) && (
        <div className="reorg-replace">
          <button type="button" className="reorg-replace-line" data-replace-toggle aria-expanded={s.replaceOpen} onClick={() => toggleReplace()}>
            {`${t('reorgReplaceLine')} \u00b7 ${t('reorgReplaceInDoc')}`}
          </button>
          {s.replaceOpen && (
            <div className="reorg-replace-box">
              <label className="reorg-search-field">
                <input ref={withField} type="text" data-replace-with autoComplete="off" aria-label={t('reorgReplaceWith')} placeholder={t('reorgReplaceWith')} value={s.repl}
                  onChange={(e) => setReplaceWith(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } }} />
              </label>
              {/* R4 (POLISH's audit, Nov 22): the button she presses turns disabled once no finds are left, and a row's Replace goes with its hit; a focused element that disappears or is disabled drops the focus to the body, so her next keys went nowhere. The focus goes back to the Replace field (it stays mounted) */}
              <div className="reorg-replace-acts">
                {/* (Fable, Dec 27: a press that would do nothing is not there; nothing counts to zero) */}
                {found.here.length > 0 && <button type="button" data-replace-all disabled={!s.repl} onClick={() => { doReplace(found.here); keepReplaceFocus(); }}>{fill(t('reorgReplaceAll'), { n: found.here.length })}</button>}
                {s.canUndo && <button type="button" data-replace-undo onClick={() => doUndoReplace()}>{t('reorgReplaceUndo')}</button>}
              </div>
            </div>
          )}
          {s.said && <div className="reorg-replace-said" data-replace-said role="status">{fill(t(s.said.key), s.said.vals)}</div>}
          {/* what Replace leaves on her Cards and notes is said, with the way to rename it (Fable, Dec 27) */}
          {!elseDone && left > 0 && <div className="reorg-replace-said" data-replace-left role="status">{fill(t(left === 1 ? 'reorgReplaceMoreOne' : 'reorgReplaceMore'), { n: left })} <button type="button" data-rename-else onClick={() => setElseOpen(true)}>{t('scriptRename')}</button></div>}
          {elseDone && <div className="reorg-replace-said" data-rename-else-said role="status">{fill(t('scriptRenameDone'), { old: elseDone.from, new: elseDone.to })} <button type="button" data-rename-else-undo onClick={() => { elseDone.undo(); setElseDone(null); }}>{t('reorgReplaceUndo')}</button></div>}
          {elseOpen && replaced && <RenameElsewhere entry={entry} from={replaced.q} to={replaced.put} onClose={() => setElseOpen(false)} onDone={(done) => { setElseDone(done); setElseOpen(false); }} />}
        </div>
      )}
      {!onTags && <div className="reorg-search-body">
        {quiet != null && <div className="reorg-search-quiet" data-search-line>{quiet}</div>}
        {drawn.groups.map(({ g, rows, more }) => {
          return (
            <div key={`${g.kind}-${g.id}`} className={`reorg-search-group${g.kind === 'top' ? ' is-top' : ''}`}>
              <div className="reorg-search-head" data-search-group={g.id} data-group-n={g.n} data-group-top={g.kind === 'top' ? 'true' : 'false'}>{head(g)}</div>
              {rows.map((h) => {
                const [before, word, after] = snippet(h.text, h.at, h.len);
                const here = !!cur && cur.key === h.key;
                // one by one: a Replace beside each find of the Doc she is in, while the replace box is open
                const mine = s.replaceOpen && h.boxId == null && partIds.has(h.entryId);
                return (
                  <div key={h.key} className="reorg-search-row">
                    <button type="button" className="reorg-search-hit" data-search-hit data-hit-entry={h.entryId} data-hit-at={h.at} aria-current={here ? 'true' : undefined}
                      onClick={() => { go(h); if (h.entryId === entry.id && h.boxId) wantCard(h.entryId, h.boxId); }}>
                      {before}<mark>{word}</mark>{after}
                    </button>
                    {mine && <button type="button" className="reorg-replace-one" data-replace-one={`${h.entryId}|${h.at}`} disabled={!s.repl} onClick={() => { doReplace([h]); keepReplaceFocus(); }}>{t('reorgReplaceOne')}</button>}
                  </div>
                );
              })}
              {more > 0 && <button type="button" className="reorg-search-more" data-search-more onClick={() => openMore(g.id)}>{fill(t('reorgSearchMore'), { n: more })}</button>}
            </div>
          );
        })}
        {drawn.rest && <div ref={end} data-search-rest="" style={{ height: 1 }} />}
        {found.q && widen && (
          <button type="button" className="reorg-search-widen" data-search-widen onClick={() => setSearchReach(widen)}>{fill(t('reorgSearchWiden'), { reach: t(REACH_WORD[widen]) })}</button>
        )}
      </div>}
    </section>
  );
}
