import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AiMark } from '../../components/AiMark';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { generateId } from '../../store/persistence';
import { useNoAi } from '../../store/noAi';
import { useNewDoorsAgreed } from '../../store/tutorDisclosure';
import { NOTES_MAX, type NotesDoor } from './notesDoor';
import { MadeByAi, TutorAgree } from '../../components/TutorAgree';
import { InkTip } from '../../components/ink/InkTip';
import { cleanName } from '../parts';
import { useRowDrag } from '../useRowDrag';
import { arrowOp, dragOp, movedRows, shapeRows, withRowAfter, withoutRow, type PresetDraftRow } from './presetRows';
import { ASK, Glyph, PLUS, PresetColour, PresetRowItem, wall } from './PresetRowParts';
import { proposalRows, withProposals } from './notesRows';
import { NAME_MAX, savePreset } from './myPresets';

// FROM MY NOTES (PRESETS-B; Fable, Dec 24: preset-from-notes-brief-dec24.md parts 1 and 4; drawing presets-dec6-D14). Her notes on the left, the proposed rows in the middle (dashed until she touches one), what the
// AI may and may not do on the right. NOTHING is saved until "Save to My Presets": the rows live here, and her notes stay in memory while the app is open (never stored, gone on a reload). The rows are the preset
// editor's own (PresetRowParts.tsx, presetRows.ts). With No AI on there is no door to this window, and it closes if she turns it on.

/** her notes, held while the app is open and nowhere else */
let keptNotes = '';

const SPARK = 'M7 1.5l1.3 4.2L12.5 7l-4.2 1.3L7 12.5 5.7 8.3 1.5 7l4.2-1.3z';

export function NotesPresetWindow({ road, onSaved, onClose, onNewPreset }: { road: NotesDoor; onSaved: (id: string) => void; onClose: () => void; onNewPreset: () => void }) {
  const { t } = useDeskLexicon();
  const noAi = useNoAi();
  const agreed = useNewDoorsAgreed();
  const [name, setName] = useState('');
  const [notes, setNotes] = useState(keptNotes);
  const [rows, setRows] = useState<PresetDraftRow[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [picking, setPicking] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const [asking, setAsking] = useState(false);
  const [agreeAsked, setAgreeAsked] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [gone, setGone] = useState<{ line: string; was: PresetDraftRow[] } | null>(null);   // the one act that can still be undone: a row taken out, or what Ask Again replaced
  const [full, setFull] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLUListElement | null>(null);
  const focusNext = useRef<string | null>(null);
  const live = useRef({ picking: false, alive: true });
  live.current.picking = !!picking;

  useEffect(() => {
    if (!focusNext.current) return;
    root.current?.querySelector<HTMLElement>(focusNext.current)?.focus();
    focusNext.current = null;
  });
  useEffect(() => {
    live.current.alive = true;
    const was = document.activeElement as HTMLElement | null;
    root.current?.querySelector<HTMLElement>('[data-pn-notes]')?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (live.current.picking) setPicking(null); else onClose();
        return;
      }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('input, textarea, button:not(:disabled), a[href]')];
      if (!items.length) return;
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at < 0 || at === items.length - 1 ? 0 : at + 1);
      e.preventDefault();
      items[next].focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { live.current.alive = false; window.removeEventListener('keydown', key, true); if (was?.isConnected) was.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (noAi) onClose(); }, [noAi, onClose]);

  const change = (next: (r: PresetDraftRow[]) => PresetDraftRow[]): void => { setFull(false); setGone(null); setRows(next); };
  const patchRow = (rowId: string, patch: Partial<PresetDraftRow>): void => change((r) => r.map((x) => (x.id === rowId ? { ...x, ...patch, proposed: false } : x)));
  /** she touched it: it is hers now */
  const own = (rowId: string): void => { setCurrent(rowId); if (rows.some((r) => r.id === rowId && r.proposed)) setRows((r) => r.map((x) => (x.id === rowId ? { ...x, proposed: false } : x))); };
  const onRow = (rowId: string, what: string): string => `[data-pe-row="${rowId}"] ${what}`;
  const move = (op: Parameters<typeof movedRows>[1], rowId: string): void => change((r) => { const next = movedRows(r, op); return next === r ? r : next.map((x) => (x.id === rowId ? { ...x, proposed: false } : x)); });
  const drag = useRowDrag(list, 'data-pe-row', (to) => { const op = dragOp(to); if (op) move(op, to.from); });
  const addRow = (afterId?: string): void => {
    const fresh = generateId();
    change((r) => withRowAfter(r, fresh, afterId));
    setCurrent(fresh);
    focusNext.current = onRow(fresh, '[data-pe-text]');
  };
  const removeRow = (rowId: string): void => {
    const row = rows.find((r) => r.id === rowId);
    if (!row) return;
    setRows(withoutRow(rows, rowId));
    setGone({ line: t('myPresetRemoved').replace('{name}', () => cleanName(row.name) || t('reorgUntitled')), was: rows });
    focusNext.current = '[data-pn-undo]';
  };
  const chosen = rows.find((r) => r.id === current) ?? null;
  const addAsk = (): void => {
    if (!chosen) return;
    if (chosen.ask === undefined) patchRow(chosen.id, { ask: '' });
    focusNext.current = onRow(chosen.id, '[data-pe-ask]');
  };
  const rowKey = (rowId: string) => (e: ReactKeyboardEvent<HTMLLIElement>): void => {
    const target = e.target as HTMLElement;
    if (e.key === 'Enter' && target.hasAttribute('data-pe-text')) { e.preventDefault(); addRow(rowId); return; }
    if (!e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    focusNext.current = onRow(rowId, target.hasAttribute('data-pe-grip') ? '[data-pe-grip]' : target.hasAttribute('data-pe-ask') ? '[data-pe-ask]' : '[data-pe-text]');
    move(arrowOp(e.key, rowId), rowId);
  };

  const ask = async (): Promise<void> => {
    if (asking || !notes.trim()) return;
    if (!agreed) { setAgreeAsked(true); return; }
    setAsking(true); setSaid(null); setFull(false);
    const answer = await road.ask(notes).catch(() => ({ ok: false as const, why: 'error' as const }));
    if (!live.current.alive) return;   // closed while it was out: what comes back goes nowhere
    setAsking(false);
    if (answer.ok === false) { setSaid(t(({ offline: 'notesOffline', limit: 'notesLimit', off: 'notesOff', error: 'notesTryLater', signedout: 'notesSignedOut' } as const)[answer.why])); return; }
    const came = answer.rows;
    setAsked(true);
    setRows((was) => {
      const fresh = proposalRows(came, was, generateId);
      if (!fresh.length) { setSaid(t('notesNothing')); setGone(null); return was; }
      setGone(was.some((r) => r.proposed) ? { line: t('notesReplaced'), was } : null);
      return withProposals(was, fresh);
    });
  };

  const shape = { sections: [], rows: shapeRows(rows) };
  const ready = !!cleanName(name) && shape.rows.length > 0;
  const save = (): void => {
    const done = savePreset(name, shape);
    if (done.ok) onSaved(done.id);
    else if ('why' in done && done.why === 'full') setFull(true);
  };
  const count = notes.length.toLocaleString('en-US');

  // the side panel closes itself on a key typed outside it (Tutor.tsx, on the document), and this box is outside it: its keys stop here
  return createPortal(
    <div className="wz-pfs-scrim wz-pe-scrim" data-notes-window-scrim="" onKeyDown={(e) => e.stopPropagation()}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-pe wz-pn" role="dialog" aria-modal="true" aria-label={cleanName(name) || t('notesDoor')} data-notes-window="">
        <div className="wz-pfs-head">
          <Glyph d={SPARK} />
          <input className="wz-pe-name" data-pn-name="" type="text" maxLength={NAME_MAX} autoComplete="off" value={name} placeholder={t('myPresetName')} aria-label={t('myPresetName')}
            onChange={(e) => { setFull(false); setName(e.target.value); }} onPaste={wall} onDrop={wall} />
          <span className="wz-pe-kind" data-pe-kind="">{t('myPresetDocKind')}</span>
          <button type="button" className="wz-pfs-btn wz-pn-ask" data-pn-ask="" disabled={asking || !notes.trim()} onClick={() => { void ask(); }}><Glyph d={SPARK} />{t(asking ? 'notesAsking' : asked ? 'notesAskAgain' : 'notesAsk')} <AiMark /></button>
          <button type="button" className="wz-pfs-btn wz-pe-cancel" data-pn-cancel="" onClick={onClose}>{t('planSecCancel')}</button>
          <button type="button" className="wz-pfs-btn wz-pfs-make" data-pn-save="" disabled={!ready} onClick={save}>{t('myPresetSaveTo')}</button>
        </div>
        <TutorAgree newDoor asked={agreeAsked} onAgree={() => { setAgreeAsked(false); }} />
        <div className="wz-pe-body">
          <div className="wz-pn-left">
            <div className="wz-pfs-colhead">{t('notesYours')}</div>
            <textarea className="wz-pn-notes" data-pn-notes="" maxLength={NOTES_MAX} value={notes} aria-label={t('notesYours')} placeholder={t('notesBoxHint')}
              onChange={(e) => { keptNotes = e.target.value; setNotes(e.target.value); }} />
            <div className="wz-pn-count" data-pn-count="">{notes.length >= NOTES_MAX ? <span role="status" data-pn-full="">{t('notesFull')}</span> : null}<span>{t('notesBoxCount').replace('{n}', () => count)}</span></div>
          </div>
          <div className="wz-pe-main">
            <div className="wz-pfs-colhead wz-pn-head"><Glyph d={SPARK} />{t('notesProposed')}</div>
            {said && <p className="wz-pfs-note" role="status" data-pn-said="">{said}</p>}
            {!rows.length && !said && <p className="wz-pfs-note" data-pn-empty="">{t('notesEmpty')}</p>}
            <ul ref={list} className="wz-pe-rows">
              {rows.map((r, i) => {
                const called = cleanName(r.name) || t('reorgUntitled');
                return (
                  <PresetRowItem key={r.id} row={r} at={i} current={current === r.id} called={called} marks={drag.marks(r.id)} grip={drag.start(r.id)} onKey={rowKey(r.id)} onFocus={() => own(r.id)}
                    onPatch={(patch) => patchRow(r.id, patch)} onRemove={() => removeRow(r.id)}
                    colourSquare={<PresetColour mark="data-pe-colour" colour={r.colour} label={t('myPresetColourOf').replace('{name}', () => called)} open={picking === r.id} onToggle={() => setPicking(picking === r.id ? null : r.id)}
                      onPick={(next) => { patchRow(r.id, { colour: next }); setPicking(null); focusNext.current = onRow(r.id, '[data-pe-colour]'); }} />} />
                );
              })}
            </ul>
            {rows.some((r) => r.proposed) && <p className="wz-pfs-note wz-pn-hint" data-pn-hint="">{t('notesDashed')}</p>}
            <div className="wz-pe-adds">
              <button type="button" className="wz-pfs-btn wz-pe-add" data-pe-add-row="" onClick={() => addRow()}><Glyph d={PLUS} />{t('myPresetAddRow')}</button>
              <button type="button" className="wz-pfs-btn wz-pe-add" data-pe-add-ask="" disabled={!chosen || chosen.ask !== undefined} onClick={addAsk}><Glyph d={ASK} />{t('myPresetAddAsk')}</button>
            </div>
          </div>
          <div className="wz-pe-lands wz-pn-side">
            <div className="wz-pfs-colhead">{t('notesSideHead')}</div>
            <p className="wz-pfs-note">{t('notesSideOwn')}</p>
            <p className="wz-pfs-note">{t('notesSideAsks')}</p>
            <MadeByAi />
            <p className="wz-pfs-note">{t('notesSideNoAi')}</p>
            <button type="button" className="wz-pfs-btn wz-pn-new" data-pn-new="" onClick={onNewPreset}>{t('myPresetNew')}</button>
          </div>
        </div>
        {(gone || full) && (
          <div className="wz-pfs-foot">
            {full && <span className="wz-pfs-footnote" role="alert" data-pn-full-presets="">{t('myPresetFull')}</span>}
            {gone && (
              <span className="wz-mine-gone" data-pn-gone="" role="status">
                <span>{gone.line}</span>
                <button type="button" data-pn-undo="" onClick={() => { setRows(gone.was); setGone(null); }}>{t('graftUndo')}</button>
              </span>
            )}
          </div>
        )}
        <InkTip root={root} />
      </div>
    </div>,
    document.body,
  );
}
