// READING SOMEBODY'S PAGE (Fable, Dec 30). It opens where the table was, her own Page still beside it. She reads; she marks words and says something about them, or about the whole of it; then she files what she said, all at once, and only then
// sees what others said (Read's seal). What she types is typed: a paste is turned away with a line (Nick's rule for readers, kept in the browser as Read keeps it). No clock, no count of words, no mark for having read to the end.
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { called, put } from './days';
import { Mark } from './Mark';
import type { Circle, Desk, Para, Person, Sheet } from './shapes';
import { noticeWords } from './notice';
import { pasteVerdict } from './paste';
import { anchorOf, findAnchor } from './anchors';
import { draftOf, keepDraft, type Draft } from './memory';
import { Refused, type Asks } from './source';
import { useSize } from './CircleSide';

/** A comment on the words: where it sits in the page's whole text, and what is said. `id`: a number while it is hers and unfiled, Read's own once filed. */
interface Said { id: string; at: number; to: number; text: string; by?: string | null }
const NOTHING: Draft = { said: [], whole: '', signed: true };

export function Reading({ sheet, by, circle, pen, writer, asks, onBack }: { sheet: Sheet; by: Person | undefined; circle: Circle; pen: string; writer: string; asks: Asks; onBack: () => void }) {
  const { t } = useDeskLexicon();
  const [desk, setDesk] = useState<Desk | null>(null), [shut, setShut] = useState<string | null>(null), [turn, setTurn] = useState(0);
  const [draft, setDraft] = useState<Draft>(NOTHING), [open, setOpen] = useState<string | null>(null), [pick, setPick] = useState<{ at: number; to: number; x: number; y: number } | null>(null), [pasted, setPasted] = useState(false);
  const [going, setGoing] = useState(false), [no, setNo] = useState<string | null>(null), [held, setHeld] = useState<Draft>(NOTHING);
  const box = useRef<HTMLDivElement | null>(null), page = useRef<HTMLDivElement | null>(null), { w } = useSize(box), beside = w >= 720, [tops, setTops] = useState<Record<string, number>>({});
  // what happened, in one line; `taken`: the piece is not there for her any more (Read answers 404 to a door that has closed)
  const line = (e: unknown): string => { if (!(e instanceof Refused)) return t('circSlow'); if (e.status === 401) return t('circSignedOut'); if (e.status === 404) return t('circTaken'); if (e.why === 'busy') return t('circBusy'); return e.why === 'no' && e.said ? e.said : t('circSlow'); };
  // what she is half way through is kept per account, circle and piece (memory.ts). It is found again by its words, whatever version lies on the table
  const key = `${writer}|${circle.id}|${sheet.id}`;
  useEffect(() => {
    let gone = false; setShut(null);
    asks.desk(sheet.id, circle.id).then((d) => { if (gone) return; if (d.reading?.filed) { keepDraft(key, NOTHING); setDraft(NOTHING); } else setDraft(draftOf(key)); setDesk(d); }, (e) => { if (!gone) { setShut(line(e)); setHeld(draftOf(key)); } });
    return () => { gone = true; };
  }, [sheet.id, circle.id, turn]);   // eslint-disable-line react-hooks/exhaustive-deps
  const change = (next: (d: Draft) => Draft): void => setDraft((d) => { const n = next(d); keepDraft(key, n); return n; });

  const filed = !!desk?.reading?.filed, paras = desk?.paras ?? [];
  // where a comment's words lie on the version shown: by its anchor, as Read finds them
  const placed = (d: Draft['said'][number]): { start: number; end: number } | null => (!desk ? null : desk.text.slice(d.at, d.to) === d.anchor.quote ? { start: d.at, end: d.to } : findAnchor(desk.text, d.anchor));
  // her own unfiled ones, or, once filed, what Read sends: hers and then what others left
  const said: Said[] = (!desk ? [] : filed
    ? desk.notes.flatMap((n) => { const sp = n.anchor ? findAnchor(desk.text, n.anchor) : null; return sp ? [{ id: n.id, at: sp.start, to: sp.end, text: n.text, by: n.mine ? undefined : n.by }] : []; })
    : draft.said.flatMap((d) => { const sp = placed(d); return sp ? [{ id: String(d.id), at: sp.start, to: sp.end, text: d.body }] : []; })).sort((a, b) => a.at - b.at || a.to - b.to);
  // of the whole of it, and any whose words are no longer on this version: none is ever dropped
  const apart = filed && desk ? desk.notes.filter((n) => !n.anchor || !findAnchor(desk.text, n.anchor)) : [];
  // hers whose words are no longer there: shown with their words, to keep or take back
  const adrift = !filed && desk ? draft.said.filter((d) => !placed(d)) : [];
  const some = draft.said.some((s) => s.body.trim()) || !!draft.whole.trim(), first = by ? called(by.name) : '';
  const [read_on, setReadOn] = useState(false), past = !sheet.notice || !!desk?.passed || read_on;

  // the words she has marked, as a place in one line of the page
  const read = (): void => {
    const sel = window.getSelection(), root = page.current; if (!desk || !sel || sel.isCollapsed || !root || filed) { setPick(null); return; }
    const r = sel.getRangeAt(0), p = (r.startContainer.parentElement ?? null)?.closest<HTMLElement>('[data-para]'); if (!p || !root.contains(p) || !p.contains(r.endContainer)) { setPick(null); return; }
    const before = document.createRange(); before.selectNodeContents(p); before.setEnd(r.startContainer, r.startOffset);
    const from = Number(p.dataset.para) + before.toString().length, made = anchorOf(desk.text, from, from + r.toString().length), q = r.getBoundingClientRect(), b = root.getBoundingClientRect();
    if (!made) { setPick(null); return; }
    setPick({ at: made.span.start, to: made.span.end, x: q.left + q.width / 2 - b.left, y: q.top - b.top });
  };
  const add = (): void => {
    if (!pick || !desk) return; const made = anchorOf(desk.text, pick.at, pick.to); if (!made) return;
    const id = Math.max(0, ...draft.said.map((s) => s.id)) + 1;
    change((d) => ({ ...d, said: [...d.said, { id, at: pick.at, to: pick.to, anchor: made.anchor, body: '' }] })); setOpen(String(id)); setPick(null); window.getSelection()?.removeAllRanges();
  };
  const drop = (id: string): void => { change((d) => ({ ...d, said: d.said.filter((s) => String(s.id) !== id) })); setOpen(null); };
  // one File: everything goes at once; what does not go stays with her, with Read's own line
  const file = (): void => {
    if (!desk || going) return; setGoing(true); setNo(null);
    const comments = draft.said.filter((s) => s.body.trim()).map((s) => ({ anchor: s.anchor, body: s.body.trim() })), whole = draft.whole.trim();
    asks.file(sheet.id, circle.id, desk.reading?.id ?? null, { comments, ...(whole ? { whole } : {}), ...(desk.choose ? { signed: draft.signed } : {}) })
      .then(() => { keepDraft(key, NOTHING); setDraft(NOTHING); setTurn((n) => n + 1); }, (e) => { if (e instanceof Refused && e.status === 409) { setTurn((n) => n + 1); return; } setNo(`${line(e)} ${t(e instanceof Refused && e.status === 404 ? 'circKeptOnly' : 'circKept')}`); })
      .finally(() => setGoing(false));
  };
  const haveRead = (): void => {
    if (!desk || going) return; setGoing(true); setNo(null);
    asks.hasRead(sheet.id, circle.id, desk.reading?.id ?? null).then(() => setTurn((n) => n + 1), (e) => setNo(line(e))).finally(() => setGoing(false));
  };
  // beside the text a comment stands level with its words, and gives way downward to the one above it
  useLayoutEffect(() => {
    const root = page.current; if (!root || !beside) return; const at = root.getBoundingClientRect().top; let low = 0; const next: Record<string, number> = {};
    for (const s of said) { const m = root.querySelector<HTMLElement>(`[data-said="${s.id}"]`), card = root.querySelector<HTMLElement>(`[data-said-card="${s.id}"]`); const y = m ? Math.max(low, m.getBoundingClientRect().top - at - 6) : low; next[s.id] = y; low = y + (card?.offsetHeight ?? 60) + 10; }
    setTops((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
  });
  // Read's own rule (paste.ts): what she types is typed; one bare web address is the only paste kept
  const noPaste = (e: React.ClipboardEvent): void => { if (pasteVerdict(e.clipboardData.getData('text/plain')).ok) return; e.preventDefault(); setPasted(true); };
  const card = (s: Said) => (
    <div key={s.id} className="wz-remark" data-said-card={s.id} data-open={open === s.id || undefined} data-theirs={s.by !== undefined || undefined} style={beside ? { top: tops[s.id] ?? 0 } : undefined}>
      {filed ? <p>{s.by !== undefined && <bdi className="wz-circle-named">{s.by ?? t('circReader')}</bdi>}{s.text}</p> : <textarea autoFocus={open === s.id} rows={2} value={s.text} placeholder={t('circSayAbout')} aria-label={t('circSayAbout')} onPaste={noPaste} onFocus={() => setOpen(s.id)} onChange={(e) => { const v = e.target.value; setPasted(false); change((d) => ({ ...d, said: d.said.map((x) => (String(x.id) === s.id ? { ...x, body: v } : x)) })); e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }} />}
      {!filed && <button type="button" className="wz-circle-more" aria-label={t('circTakeBack')} title={t('circTakeBack')} onClick={() => drop(s.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>}
    </div>
  );
  // one line of the page: its words as the writer dressed them, with the marked stretches over them
  const words = (p: Para) => {
    const end = p.at + p.text.length, mine: Said[] = []; let reach = p.at;
    for (const s of said) { if (s.at < reach || s.at >= end) continue; mine.push(s); reach = s.to; }
    const cuts = [p.at, ...mine.flatMap((s) => [s.at, Math.min(s.to, end)]), end];
    const dressed = (from: number, to: number) => { let at = p.at; return p.runs.map((r, k) => { const a = Math.max(from, at), b = Math.min(to, at + r.text.length), start = at; at += r.text.length; if (b <= a) return null;
      let el: React.ReactNode = r.text.slice(a - start, b - start); if (r.b) el = <strong>{el}</strong>; if (r.i) el = <em>{el}</em>; if (r.u) el = <u>{el}</u>; if (r.s) el = <s>{el}</s>; return <Fragment key={k}>{el}</Fragment>; }); };
    return cuts.slice(0, -1).map((from, i) => { const to = cuts[i + 1]!; if (to <= from) return null; const s = mine.find((x) => x.at === from);
      return s ? <mark key={from} data-said={s.id} data-on={open === s.id || undefined} onClick={() => setOpen(s.id)}>{dressed(from, to)}</mark> : <Fragment key={from}>{dressed(from, to)}</Fragment>; });
  };
  return (
    <div className="wz-reading" ref={box} data-beside={beside || undefined} data-filed={filed || undefined}>
      <button type="button" className="wz-reading-back" onClick={onBack}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>{circle.name}</button>
      <div className="wz-reading-scroll">
        <header><h2>{sheet.title}</h2><p className="wz-seat-who"><Mark name={by?.name ?? null} /><b>{by?.name ?? t('circReader')}</b></p>{sheet.word && <p className="wz-reading-word"><b>{put(t('circAsks'), { who: first })}</b> {sheet.word}</p>}</header>
        {shut && <div className="wz-reading-notice" data-circle-out=""><p>{shut}</p><button type="button" className="wz-circle-do" onClick={() => setTurn((n) => n + 1)}>{t('circAgain')}</button></div>}
        {shut && (held.said.length > 0 || held.whole) && <div className="wz-reading-held" data-circle-held=""><p>{t('circKeptOnly')}</p>{held.said.map((d) => <blockquote key={d.id}><cite>{d.anchor.quote}</cite>{d.body}</blockquote>)}{held.whole && <blockquote>{held.whole}</blockquote>}</div>}
        {!past && <div className="wz-reading-notice" data-circle-notice=""><p className={sheet.notice!.text ? 'wz-circle-word' : undefined}>{noticeWords(sheet.notice!, t)}</p><button type="button" className="wz-circle-do" onClick={() => setReadOn(true)}>{t('circReadOn')}</button></div>}
        {past && desk && <div className="wz-reading-page" ref={page} onMouseUp={() => setTimeout(read)} onKeyUp={read}>
          {apart.map((n) => <p key={n.id} className="wz-reading-whole" data-theirs={!n.mine || undefined}>{!n.mine && <bdi className="wz-circle-named">{n.by ?? t('circReader')}</bdi>}{n.text}</p>)}
          {paras.filter((p) => p.text.trim()).map((p) => <div key={p.at}><p data-para={p.at} data-verse={sheet.verse || undefined} data-head={p.head || undefined} style={p.align ? { textAlign: p.align } : undefined}>{words(p)}</p>{!beside && said.filter((s) => s.at >= p.at && s.at <= p.at + p.text.length).map(card)}</div>)}
          {adrift.map((d) => <div key={d.id} className="wz-remark" data-adrift=""><p><cite>{d.anchor.quote}</cite>{d.body}</p><button type="button" className="wz-circle-more" aria-label={t('circTakeBack')} title={t('circTakeBack')} onClick={() => drop(String(d.id))}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button></div>)}
          {beside && <div className="wz-reading-margin">{said.map(card)}</div>}
          {pick && <button type="button" className="wz-reading-pick" data-circle-comment="" style={{ left: pick.x, top: pick.y }} onMouseDown={(e) => e.preventDefault()} onClick={add}>{t('circComment')}</button>}
        </div>}
      </div>
      {desk && past && <footer>
        {filed ? <p>{t('circFiled')}</p> : (
          <>
            <textarea rows={1} value={draft.whole} placeholder={t('circWholeHint')} aria-label={t('circWholeHint')} onPaste={noPaste} onChange={(e) => { const v = e.target.value; setPasted(false); change((d) => ({ ...d, whole: v })); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(160, e.target.scrollHeight)}px`; }} />
            {some && desk.choose && <label className="wz-reading-signed"><input type="checkbox" data-circle-signed="" checked={draft.signed} onChange={(e) => { const v = e.target.checked; change((d) => ({ ...d, signed: v })); }} /><span><b>{t('circSignedTick')}</b>{draft.signed ? <bdi className="wz-circle-named">{pen}</bdi> : desk.as ? <bdi className="wz-circle-named">{desk.as}</bdi> : t('circReaderHere')}</span></label>}
            {some ? <button type="button" className="wz-circle-do is-lit" data-circle-file="" disabled={going} onClick={file}>{t('circFile')}</button> : desk.reading?.read ? <p className="wz-reading-said" data-circle-said="">{t('circSaidRead')}</p> : <button type="button" className="wz-circle-do" data-circle-read="" disabled={going} onClick={haveRead}>{t('circHaveRead')}</button>}
          </>
        )}
        {no && <p className="wz-reading-typed" role="status" data-circle-no="">{no}</p>}
        {pasted && !no && <p className="wz-reading-typed" role="status">{t('circTyped')}</p>}
      </footer>}
    </div>
  );
}
