// BUILD INDEX, THE WINDOW (SCRIPT; Fable, Dec 24: section D of the brief; the Wrizors' presets-dec6-H25 and H26). Two views: the entries A to Z with their counts, and one entry opened to its mentions.
// There is nothing to approve: everything here is in the Index because she put it there. The AI that would propose entries is not built; its place is the line at the foot.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { joinEntries, putUnder, rename, seeAlso, takeOut, dropMention, takeBackDrop, type BookIndex, type Mention } from '../store/bookIndex';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, subscribe } from '../store/persistence';
import { tabRound, useHeldFocus } from './exportShell';
import { addFromCards, addWord, changeIndex, entryMentions, indexCards, indexDocOf, indexedSections, indexOf, indexView, pagesOfMentions, saveIndex, type IndexRow } from './indexActs';

type Act = 'rename' | 'join' | 'under' | 'see';

const ICONS: Record<string, string> = {
  add: 'M12 5v14M5 12h14',
  card: 'M4 6h16v12H4zM8 10h8M8 14h5',
  rename: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  join: 'M6 4v5c0 3 6 3 6 7v4M18 4v5c0 3-6 3-6 7',
  under: 'M5 4v9h11M13 9l4 4-4 4',
  see: 'M4 12h15M14 7l5 5-5 5',
  out: 'M6 6l12 12M18 6L6 18',
  go: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  book: 'M6 4h11a1 1 0 011 1v15H7a2 2 0 01-2-2V5a1 1 0 011-1zM8 8h7M8 11h7',
  done: 'M5 12l5 5 9-11',
};
export const Icon = ({ of }: { of: keyof typeof ICONS }) => <svg className="wz-index-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[of]} /></svg>;
const Btn = ({ of, word, onClick, ...rest }: { of: keyof typeof ICONS; word: string; onClick: () => void } & Record<string, unknown>) => (
  <button type="button" className="wz-index-btn" onClick={onClick} {...rest}><Icon of={of} /><span>{word}</span></button>
);

/** A row's own act: its icon alone, its word said on hover, on focus and to a screen reader (the Wrizors' H25). */
const Bare = ({ of, word, onClick, ...rest }: { of: keyof typeof ICONS; word: string; onClick: () => void } & Record<string, unknown>) => (
  <button type="button" className="wz-index-bare" onClick={onClick} title={word} aria-label={word} {...rest}><Icon of={of} /></button>
);

/** A line's words round a mention, its marks of dress taken off. */
const plain = (s: string): string => s.replace(/\[\^[^\]]*\]|\[@[^\]]*\]/g, '').replace(/\]\([^)]*\)/g, '').replace(/[*_#>`~\[\]]+/g, '').replace(/\s+/g, ' ');
export function snippet(text: string, m: Mention): { before: string; after: string; more: [boolean, boolean] } {
  const from = Math.max(0, m.start - 90), to = Math.min(text.length, m.end + 90);
  let before = text.slice(from, m.start), after = text.slice(m.end, to);
  const line = before.lastIndexOf('\n');
  before = before.slice(line + 1);
  const cutBefore = line < 0 && from > 0;
  if (cutBefore) before = before.slice(before.indexOf(' ') + 1);
  const stop = after.indexOf('\n'), cutAfter = stop < 0 && to < text.length;
  if (stop >= 0) after = after.slice(0, stop);
  else if (cutAfter) after = after.slice(0, after.lastIndexOf(' '));
  return { before: plain(before).replace(/^ /, ''), after: plain(after).replace(/ $/, ''), more: [cutBefore, cutAfter] };
}

export function IndexWindow({ entryId, adding: startAdding = false, onClose }: { entryId: string; adding?: boolean; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const win = useRef<HTMLDivElement>(null);
  const docId = indexDocOf(entryId)?.id ?? '';
  const [tick, setTick] = useState(0);
  useEffect(() => subscribe(() => setTick((n) => n + 1)), []);
  const view = useMemo(() => indexView(docId), [docId, tick]);
  const [open, setOpen] = useState<string | null>(null);                        // the entry opened to its mentions
  const [act, setAct] = useState<{ id: string; act: Act } | null>(null);
  const [adding, setAdding] = useState(startAdding);
  const [word, setWord] = useState('');
  const [said, setSaid] = useState<{ words: string; was: BookIndex } | null>(null);   // the last thing done that can be taken back
  useHeldFocus(win, docId);

  const close = () => { flushNow(); onClose(); };
  const change = (fn: (i: BookIndex, at: string) => BookIndex, words?: string) => {
    const was = indexOf(docId);
    changeIndex(docId, fn);
    setSaid(words ? { words, was } : null);
    setAct(null);
  };
  /** Undo: what differs goes back as it was, stamped now, so no other device can bring the change back. */
  const undo = () => {
    if (!said) return;
    const now = indexOf(docId), at = new Date().toISOString();
    const entries = { ...now.entries };
    for (const [id, e] of Object.entries(said.was.entries)) if (JSON.stringify(e) !== JSON.stringify(entries[id])) entries[id] = { ...e, gone: !!e.gone, at };
    if (JSON.stringify(entries) !== JSON.stringify(now.entries)) saveIndex(docId, { v: 1, entries });
    setSaid(null);
  };
  const add = () => { if (!word.trim()) return; addWord(docId, word); setWord(''); setAdding(false); setSaid(null); };
  const fromCards = () => { const n = addFromCards(docId); setSaid(n ? null : { words: t('idxNoCardNames'), was: indexOf(docId) }); };

  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Tab') tabRound(e, win.current);
    if (e.key !== 'Escape') return;
    e.preventDefault(); e.stopPropagation();
    if (act) setAct(null); else if (adding) setAdding(false); else if (open) setOpen(null); else close();
  };
  const count = (n: number) => (n === 1 ? t('idxMentionOne') : t('idxMentionMany')).replace('{n}', n.toLocaleString());

  const picker = (row: IndexRow): ReactNode => {
    if (act?.id !== row.id || act.act === 'rename') return null;
    const index = indexOf(docId), e = index.entries[row.id];
    const others = view.rows.filter((o) => o.id !== row.id);
    const head = t(act.act === 'join' ? 'idxJoinWith' : act.act === 'under' ? 'idxUnderWhich' : 'idxSeeWhich');
    const pick = (other: string) => {
      const name = index.entries[other]?.term ?? '';
      if (act.act === 'join') change((i, at) => joinEntries(i, row.id, other, at), t('idxJoined').replace('{a}', row.term).replace('{b}', name));
      else if (act.act === 'under') change((i, at) => putUnder(i, row.id, other || null, at), other ? t('idxPutUnder').replace('{a}', row.term).replace('{b}', name) : t('idxOnItsOwn').replace('{a}', row.term));
      else change((i, at) => seeAlso(i, row.id, other, true, at));
    };
    return (
      <div className="wz-index-pick" data-index-pick={act.act}>
        <label>
          <span>{head}</span>
          <select autoFocus value="-" onChange={(ev) => { if (ev.target.value !== '-') pick(ev.target.value); }}>
            <option value="-">{t('idxChoose')}</option>
            {act.act === 'under' && e?.under && <option value="">{t('idxUnderNone')}</option>}
            {others.map((o) => <option key={o.id} value={o.id}>{o.term}</option>)}
          </select>
        </label>
        {act.act === 'see' && row.see.map((s) => <Btn key={s.id} of="out" word={s.term} data-index-unsee={s.id} onClick={() => change((i, at) => seeAlso(i, row.id, s.id, false, at))} />)}
        <Btn of="out" word={t('idxCancel')} onClick={() => setAct(null)} />
      </div>
    );
  };

  const list = (
    <>
      <div className="wz-index-bar">
        <span data-index-count="">{(view.rows.length === 1 ? t('idxEntryOne') : t('idxEntryMany')).replace('{n}', String(view.rows.length))}</span>
        <Btn of="card" word={t('idxFromCards')} data-index-from-cards="" onClick={fromCards} />
        <Btn of="add" word={t('idxAddWord')} data-index-add-word="" aria-expanded={adding} onClick={() => setAdding((a) => !a)} />
      </div>
      {adding && (
        <form className="wz-index-add" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input autoFocus data-index-word="" value={word} onChange={(e) => setWord(e.target.value)} placeholder={t('idxAddHint')} aria-label={t('idxAddWord')} />
          <button type="submit" className="wz-index-btn" disabled={!word.trim()} data-index-add=""><Icon of="add" /><span>{t('idxAdd')}</span></button>
          <Btn of="out" word={t('idxCancel')} onClick={() => { setAdding(false); setWord(''); }} />
        </form>
      )}
      <ul className="wz-index-list" data-index-list="">
        {view.rows.map((row) => (
          <li key={row.id} className="wz-index-row" data-index-entry={row.id} data-depth={row.depth}>
            <div className="wz-index-line">
              {act?.id === row.id && act.act === 'rename' ? (
                <input className="wz-index-rename" autoFocus data-index-rename="" defaultValue={row.term} aria-label={t('idxRename')}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const v = e.currentTarget.value; change((i, at) => rename(i, row.id, v, at)); } }}
                  onBlur={(e) => { const v = e.currentTarget.value; change((i, at) => rename(i, row.id, v, at)); }} />
              ) : (
                <button type="button" className="wz-index-term" data-index-open="" onClick={() => { setAct(null); setSaid(null); setOpen(row.id); }}>{row.term}</button>
              )}
              <span className="wz-index-n" data-index-n="">{row.n ? count(row.n) : t('idxNotSaid')}</span>
              <span className="wz-index-acts">
                <Bare of="rename" word={t('idxRename')} data-index-act="rename" onClick={() => setAct({ id: row.id, act: 'rename' })} />
                <Bare of="join" word={t('idxJoin')} data-index-act="join" disabled={view.rows.length < 2} onClick={() => setAct({ id: row.id, act: 'join' })} />
                <Bare of="under" word={t('idxUnder')} data-index-act="under" disabled={view.rows.length < 2} onClick={() => setAct({ id: row.id, act: 'under' })} />
                <Bare of="see" word={t('idxSee')} data-index-act="see" disabled={view.rows.length < 2} onClick={() => setAct({ id: row.id, act: 'see' })} />
                <Bare of="out" word={t('idxOut')} data-index-act="out" onClick={() => change((i, at) => takeOut(i, row.id, at), t('idxTookOut').replace('{a}', row.term))} />
              </span>
            </div>
            {row.see.length > 0 && <div className="wz-index-see" data-index-see="">{t('idxSeeAlsoLine').replace('{v}', row.see.map((s) => s.term).join(', '))}</div>}
            {picker(row)}
          </li>
        ))}
      </ul>
      {view.rows.length === 0 && <p className="wz-index-none" data-index-none="">{t('idxEmpty')}</p>}
    </>
  );

  return createPortal(
    <div className="wz-index-over" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="wz-index" role="dialog" aria-modal="true" aria-label={t('idxTitle')} ref={win} tabIndex={-1} onKeyDown={keys} data-index-window="">
        <header className="wz-index-head">
          <span className="wz-index-mark"><Icon of="book" /></span>
          <h2>{t('idxTitle')}</h2>
          <span className="wz-index-doc" data-index-doc="">{view.title} · {(view.words === 1 ? t('idxWordOne') : t('idxWordMany')).replace('{n}', view.words.toLocaleString())}</span>
          <button type="button" className="wz-index-x" aria-label={t('idxClose')} title={t('idxClose')} data-index-close="" onClick={close}>×</button>
        </header>
        <div className="wz-index-body">
          {open ? <EntryView docId={docId} entryId={entryId} id={open} tick={tick} count={count} onBack={() => setOpen(null)}
            onGo={(m) => { close(); navigate(`/page/${m.section}`, { state: { wzShowAt: { start: m.start, end: m.end } } }); }} /> : list}
        </div>
        <footer className="wz-index-foot">
          {said ? (
            <span className="wz-index-said" data-index-said="">
              <span>{said.words}</span>
              {said.words !== t('idxNoCardNames') && <button type="button" className="wz-index-link" data-index-undo="" onClick={undo}>{t('idxUndo')}</button>}
            </span>
          ) : <span className="wz-index-note">{open ? t('idxPagesNote') : t('idxListNote')}</span>}
        </footer>
      </div>
    </div>, document.body);
}

/** One entry: each mention with its page, its Section and its line. A press goes there; a mention she drops stays dropped, with Undo. */
function EntryView({ docId, entryId, id, tick, count, onBack, onGo }: { docId: string; entryId: string; id: string; tick: number; count: (n: number) => string; onBack: () => void; onGo: (m: Mention) => void }) {
  const { t } = useDeskLexicon();
  const model = useMemo(() => {
    const e = indexOf(docId).entries[id];
    if (!e || e.gone) return null;
    const sections = indexedSections(docId);
    const { all, dropped } = entryMentions(e, sections, indexCards(docId));
    const pages = pagesOfMentions(entryId, all);
    const by = new Map(sections.map((s) => [s.id, s]));
    return { term: e.term, kept: all.length - dropped.size, rows: all.map((m, i) => ({ m, page: pages[i], name: by.get(m.section)?.name ?? '', ...snippet(by.get(m.section)?.text ?? '', m), drop: dropped.get(m.key) })) };
  }, [docId, entryId, id, tick]);
  useEffect(() => { if (!model) onBack(); }, [model, onBack]);
  if (!model) return null;
  return (
    <div data-index-mentions="">
      <button type="button" className="wz-index-link wz-index-all" data-index-all="" onClick={onBack}><Icon of="back" /><span>{t('idxAll')}</span></button>
      <div className="wz-index-title"><h3 data-index-term="">{model.term}</h3><span className="wz-index-n">{count(model.kept)}</span></div>
      <ul className="wz-index-list">
        {model.rows.map((r) => (
          <li key={r.m.key} className="wz-index-mention" data-index-mention="" data-dropped={r.drop ? '' : undefined}>
            <span className="wz-index-page" data-index-page="">{r.page ?? '–'}</span>
            <div className="wz-index-said-at">
              <span className="wz-index-section" data-index-section="">{r.name}</span>
              <p>{r.more[0] ? '…' : ''}{r.before}<mark>{r.m.found}</mark>{r.after}{r.more[1] ? '…' : ''}</p>
            </div>
            <span className="wz-index-acts">
              {r.drop ? (
                <><span className="wz-index-gone">{t('idxDropped')}</span><button type="button" className="wz-index-link" data-index-back="" onClick={() => changeIndex(docId, (i, at) => takeBackDrop(i, id, r.drop as string, at))}>{t('idxUndo')}</button></>
              ) : (
                <><Bare of="out" word={t('idxDrop')} data-index-drop="" onClick={() => changeIndex(docId, (i, at) => dropMention(i, id, r.m, at))} /><button type="button" className="wz-index-link" data-index-go="" onClick={() => onGo(r.m)}><span>{t('idxOpen')}</span><Icon of="go" /></button></>
              )}
            </span>
          </li>
        ))}
      </ul>
      {model.rows.length === 0 && <p className="wz-index-none">{t('idxNotSaid')}</p>}
    </div>
  );
}
