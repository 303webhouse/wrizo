import { Fragment, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { LIMIT_BYTES, cardText, layOut, pastedEntries, readReferences, sameAsAbove, sortKey, tooMuch, type LayoutStyle, type RefField, type Reference } from '../store/references';

// IMPORT REFERENCES (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, items 9 and 10). A sheet over the page: she picks a .bib or .ris file, or pastes; code reads it (store/references.ts: no AI, nothing sent
// anywhere) and lists each entry laid out in her style. NOTHING IS WRITTEN until she says which entries to add.

export interface RefItem { line: string; card: string; check: RefField[]; ref: Reference | null }

const FIELD_WORD: Record<RefField, DeskTermId> = { authors: 'refsFAuthors', year: 'refsFYear', title: 'refsFTitle', container: 'refsFContainer', publisher: 'refsFPublisher' };

/** A line as it will read: the *slanted* parts slanted. */
const shown = (line: string) => line.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>));

function itemsOf(text: string, style: LayoutStyle): { items: RefItem[]; asTyped: boolean } {
  const refs = readReferences(text);
  if (refs) return { items: [...refs].sort((a, b) => sortKey(a, style).localeCompare(sortKey(b, style))).map((r) => ({ ...layOut(r, style), card: cardText(r), ref: r })).map((x) => ({ line: x.text, card: x.card, check: x.check, ref: x.ref })), asTyped: false };
  return { items: pastedEntries(text).map((line) => ({ line, card: line, check: [], ref: null })), asTyped: true };
}

export function ImportReferences({ style, onAdd, onClose }: { style: LayoutStyle; onAdd: (items: RefItem[]) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [pasted, setPasted] = useState('');
  const [read, setRead] = useState<{ items: RefItem[]; asTyped: boolean } | null>(null);
  const [off, setOff] = useState<ReadonlySet<number>>(new Set());
  const [refused, setRefused] = useState(false);   // too large: nothing of it is listed or written
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (read) box.current?.focus({ preventScroll: true }); }, [read]);
  // the size is asked BEFORE anything is read, the count before anything is listed (store/references.ts)
  const take = (text: string) => {
    if (text.length > LIMIT_BYTES) { setRefused(true); return; }
    const next = itemsOf(text, style);
    if (tooMuch(text.length, next.items.length)) { setRefused(true); return; }
    setRefused(false); setRead(next); setOff(sameAsAbove(next.items.map((x) => x.line)));   // one twice in her file is offered once
  };
  const chosen = read ? read.items.filter((_, i) => !off.has(i)) : [];
  // in the body, so no scaled or scrolled box around the page holds it
  return createPortal(
    <div className="wz-refs-veil" data-refs="">
      <div ref={box} tabIndex={-1} className="wz-refs wz-win" role="dialog" aria-modal="true" aria-label={t('refsTitle')} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); onClose(); } if (e.key === 'Enter' && e.target === box.current && chosen.length) { e.preventDefault(); onAdd(chosen); } }}>
        <div className="wz-refs-head wz-win-head">{t('refsTitle')}</div>
        {!read && (
          <>
            {refused && <p className="wz-refs-note" data-refs-refused="" role="alert">{t('refsTooBig')}</p>}
            <label className="wz-win-file">
              <span className="wz-win-pick">{t('winChooseFile')}</span><span className="wz-win-at">{t('winFileKinds')}</span>
              <input type="file" accept=".bib,.ris,.txt" data-refs-file="" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > LIMIT_BYTES) { setRefused(true); return; } void f.text().then(take); }} />
            </label>
            <textarea className="wz-refs-paste" data-refs-paste="" rows={6} aria-label={t('refsPaste')} placeholder={t('refsPaste')} value={pasted} onChange={(e) => setPasted(e.target.value)} />
            <div className="wz-refs-acts wz-win-foot">
              <button type="button" className="wz-win-cancel" data-refs-cancel="" onClick={onClose}>{t('refsCancel')}</button>
              <button type="button" className="wz-win-go" data-refs-read="" disabled={!pasted.trim()} onClick={() => take(pasted)}>{t('refsRead')}</button>
            </div>
          </>
        )}
        {read && (
          <>
            {read.items.length === 0 && <p className="wz-refs-note">{t('refsNone')}</p>}
            {read.asTyped && read.items.length > 0 && <p className="wz-refs-note" data-refs-typed="">{t('refsAsTyped')}</p>}
            <ul className="wz-refs-list">
              {read.items.map((item, i) => (
                <li key={i}>
                  <label data-refs-item="">
                    <input type="checkbox" checked={!off.has(i)} onChange={() => setOff((was) => { const next = new Set(was); if (next.has(i)) next.delete(i); else next.add(i); return next; })} />
                    <span className="wz-refs-line">{shown(item.line)}</span>
                  </label>
                  {item.check.length > 0 && <span className="wz-refs-check" data-refs-check="">{t('refsCheck').replace('{fields}', item.check.map((f) => t(FIELD_WORD[f])).join(', '))}</span>}
                  {read.items.findIndex((x) => x.line === item.line) < i && <span className="wz-refs-check" data-refs-same="">{t('refsSame')}</span>}
                </li>
              ))}
            </ul>
            <div className="wz-refs-acts wz-win-foot">
              <button type="button" className="wz-win-cancel" data-refs-cancel="" onClick={onClose}>{t('refsCancel')}</button>
              <button type="button" className="wz-win-go" data-refs-add="" disabled={!chosen.length} onClick={() => onAdd(chosen)}>{t('refsAdd').replace('{n}', String(chosen.length))}</button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
