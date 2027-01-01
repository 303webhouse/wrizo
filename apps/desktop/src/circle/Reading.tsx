// READING SOMEBODY'S PAGE (Fable, Dec 30). It opens where the table was, her own Page still beside it. She reads; she marks words and says something about them, or about the whole of it; then she files what she said, all at once, and only then
// sees what others said (Read's seal). What she types is typed: a paste is turned away with a line (Nick's rule for readers, kept in the browser as Read keeps it). No clock, no count of words, no mark for having read to the end.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { called, put } from './days';
import { Mark } from './Mark';
import type { Circle, Person, Sheet } from './shapes';
import { noticeWords } from './notice';
import { pasteVerdict } from './paste';
import { useSize } from './CircleSide';

interface Said { id: number; para: number; from: number; to: number; text: string }
export function Reading({ sheet, by, circle, pen, onBack }: { sheet: Sheet; by: Person | undefined; circle: Circle; pen: string; onBack: () => void }) {
  const { t } = useDeskLexicon(), paras = useMemo(() => (sheet.text ?? sheet.first).split('\n').filter(Boolean), [sheet]);
  const [said, setSaid] = useState<Said[]>([]), [whole, setWhole] = useState(''), [open, setOpen] = useState<number | null>(null), [pick, setPick] = useState<{ para: number; from: number; to: number; x: number; y: number } | null>(null), [filed, setFiled] = useState(false), [pasted, setPasted] = useState(false);
  const box = useRef<HTMLDivElement | null>(null), page = useRef<HTMLDivElement | null>(null), { w } = useSize(box), beside = w >= 720, [tops, setTops] = useState<Record<number, number>>({});
  const some = said.some((s) => s.text.trim()) || !!whole.trim(), first = by ? called(by.name) : '';
  // where readers choose (Fable's 23) she signs or not, each time, and is shown what the writer will see; a notice stands before the words until she reads on
  const [signed, setSigned] = useState(true), [past, setPast] = useState(!sheet.notice);
  // the words she has marked, as a place in one paragraph
  const read = (): void => {
    const sel = window.getSelection(), root = page.current; if (!sel || sel.isCollapsed || !root || filed) { setPick(null); return; }
    const r = sel.getRangeAt(0), p = (r.startContainer.parentElement ?? null)?.closest<HTMLElement>('[data-para]'); if (!p || !root.contains(p) || !p.contains(r.endContainer)) { setPick(null); return; }
    const before = document.createRange(); before.selectNodeContents(p); before.setEnd(r.startContainer, r.startOffset);
    const from = before.toString().length, to = from + r.toString().length, q = r.getBoundingClientRect(), b = root.getBoundingClientRect(); if (!r.toString().trim()) { setPick(null); return; }
    setPick({ para: Number(p.dataset.para), from, to, x: q.left + q.width / 2 - b.left, y: q.top - b.top });
  };
  const add = (): void => { if (!pick) return; const id = Math.max(0, ...said.map((s) => s.id)) + 1; setSaid((L) => [...L, { id, para: pick.para, from: pick.from, to: pick.to, text: '' }].sort((a, b) => a.para - b.para || a.from - b.from)); setOpen(id); setPick(null); window.getSelection()?.removeAllRanges(); };
  const drop = (id: number): void => { setSaid((L) => L.filter((s) => s.id !== id)); setOpen(null); };
  // beside the text a comment stands level with its words, and gives way downward to the one above it
  useLayoutEffect(() => {
    const root = page.current; if (!root || !beside) return; const at = root.getBoundingClientRect().top; let low = 0; const next: Record<number, number> = {};
    for (const s of said) { const m = root.querySelector<HTMLElement>(`[data-said="${s.id}"]`), card = root.querySelector<HTMLElement>(`[data-said-card="${s.id}"]`); if (!m) continue; const y = Math.max(low, m.getBoundingClientRect().top - at - 6); next[s.id] = y; low = y + (card?.offsetHeight ?? 60) + 10; }
    setTops((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
  });
  // Read's own rule (paste.ts): what she types is typed; one bare web address is the only paste kept
  const noPaste = (e: React.ClipboardEvent): void => { if (pasteVerdict(e.clipboardData.getData('text/plain')).ok) return; e.preventDefault(); setPasted(true); };
  const card = (s: Said) => (
    <div key={s.id} className="wz-remark" data-said-card={s.id} data-open={open === s.id || undefined} style={beside ? { top: tops[s.id] ?? 0 } : undefined}>
      {filed ? <p>{s.text}</p> : <textarea autoFocus={open === s.id} rows={2} value={s.text} placeholder={t('circSayAbout')} aria-label={t('circSayAbout')} onPaste={noPaste} onFocus={() => setOpen(s.id)} onChange={(e) => { const v = e.target.value; setPasted(false); setSaid((L) => L.map((x) => (x.id === s.id ? { ...x, text: v } : x))); e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }} />}
      {!filed && <button type="button" className="wz-circle-more" aria-label={t('circTakeBack')} title={t('circTakeBack')} onClick={() => drop(s.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>}
    </div>
  );
  const line = (p: string, i: number) => {
    const mine = said.filter((s) => s.para === i), parts: (string | { s: Said; text: string })[] = []; let at = 0;
    for (const s of mine) { if (s.from < at) continue; parts.push(p.slice(at, s.from), { s, text: p.slice(s.from, s.to) }); at = s.to; }
    parts.push(p.slice(at));
    return parts.map((q, k) => (typeof q === 'string' ? q : <mark key={k} data-said={q.s.id} data-on={open === q.s.id || undefined} onClick={() => setOpen(q.s.id)}>{q.text}</mark>));
  };
  return (
    <div className="wz-reading" ref={box} data-beside={beside || undefined} data-filed={filed || undefined}>
      <button type="button" className="wz-reading-back" onClick={onBack}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>{circle.name}</button>
      <div className="wz-reading-scroll">
        <header><h2>{sheet.title}</h2><p className="wz-seat-who"><Mark name={by?.name ?? null} /><b>{by?.name ?? t('circReader')}</b></p>{sheet.word && <p className="wz-reading-word"><b>{put(t('circAsks'), { who: first })}</b> {sheet.word}</p>}</header>
        {!past && <div className="wz-reading-notice" data-circle-notice=""><p className={sheet.notice!.text ? 'wz-circle-word' : undefined}>{noticeWords(sheet.notice!, t)}</p><button type="button" className="wz-circle-do" onClick={() => setPast(true)}>{t('circReadOn')}</button></div>}
        {past && <div className="wz-reading-page" ref={page} onMouseUp={() => setTimeout(read)} onKeyUp={read}>
          {paras.map((p, i) => <div key={i}><p data-para={i} data-verse={sheet.verse || undefined}>{line(p, i)}</p>{!beside && said.filter((s) => s.para === i).map(card)}</div>)}
          {beside && <div className="wz-reading-margin">{said.map(card)}</div>}
          {pick && <button type="button" className="wz-reading-pick" data-circle-comment="" style={{ left: pick.x, top: pick.y }} onMouseDown={(e) => e.preventDefault()} onClick={add}>{t('circComment')}</button>}
        </div>}
      </div>
      <footer>
        {filed ? <p>{t('circFiled')}</p> : (
          <>
            <textarea rows={1} value={whole} placeholder={t('circWholeHint')} aria-label={t('circWholeHint')} onPaste={noPaste} onChange={(e) => { setPasted(false); setWhole(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(160, e.target.scrollHeight)}px`; }} />
            {some && circle.names === 'choose' && <label className="wz-reading-signed"><input type="checkbox" data-circle-signed="" checked={signed} onChange={(e) => setSigned(e.target.checked)} /><span><b>{t('circSignedTick')}</b>{signed ? <bdi className="wz-circle-named">{pen}</bdi> : t('circReaderHere')}</span></label>}
            {some ? <button type="button" className="wz-circle-do is-lit" data-circle-file="" onClick={() => { setSaid((L) => L.filter((s) => s.text.trim())); setFiled(true); }}>{t('circFile')}</button> : <button type="button" className="wz-circle-do" onClick={onBack}>{t('circHaveRead')}</button>}
          </>
        )}
        {pasted && <p className="wz-reading-typed" role="status">{t('circTyped')}</p>}
      </footer>
    </div>
  );
}
