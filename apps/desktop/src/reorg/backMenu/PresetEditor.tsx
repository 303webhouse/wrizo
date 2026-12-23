import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import type { Box } from '../../types';
import { InkTip } from '../../components/ink/InkTip';
import { generateId } from '../../store/persistence';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { COLOUR_SLOTS, SLOT_WORD } from '../colourSlots';
import { cleanName, colorSlot } from '../parts';
import { useRowDrag } from '../useRowDrag';
import { indentPlanRow, movePlanRow, outdentPlanRow, placePlanRow, planRows } from './planOps';
import { GUIDE_TERM } from './SaveAsPreset';
import { HINT_MAX, NAME_MAX, presetBar, savePreset, updatePreset, type MyPreset, type PresetShape, type SectionForm } from './myPresets';

// THE PRESET EDITOR (PRESETS-B, step 2 P3; mockup A3): new and edit. Her rows with their levels, a colour each and a question under a row; the Sections the preset makes; and, on the right, how it lands. It edits a copy
// held here: NOTHING is saved until "Save to My Presets", and Cancel drops it. Escape closes only a copy she has not changed, so a stray key never throws away her typing. The rows move by THE PLAN'S OWN RULES
// (planOps.ts, run over stand-in cards that are never saved): the grip drags, sideways nests, Alt+arrows move and nest. A preset's words are hers, written for the preset: the paste wall stands in every field.

interface Row { id: string; name: string; level: number; ask?: string; colour?: string; sectionKey?: string }
interface Part { key: string; name: string; level: number; colour?: string; form?: SectionForm }
interface Draft { name: string; rows: Row[]; parts: Part[] }
type Picking = { kind: 'row' | 'part'; id: string };

const NONE: ReadonlySet<string> = new Set();
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };

function draftOf(preset: MyPreset | null): Draft {
  const parts: Part[] = (preset?.sections ?? []).map((s) => ({ key: generateId(), name: s.name ?? '', level: s.level, colour: s.colour, form: s.form }));
  const rows: Row[] = (preset?.rows ?? []).map((r) => ({ id: generateId(), name: r.name, level: r.level, ask: r.ask, colour: r.colour, sectionKey: r.section === undefined ? undefined : parts[r.section]?.key }));
  return { name: preset?.name ?? '', rows, parts };
}

/** The rows as stand-in cards for the Plan's own moves: their order and their nesting, nothing more. */
function standIns(rows: Row[]): Box[] {
  const above: string[] = [];
  return rows.map((r, i) => {
    const level = Math.max(0, Math.min(r.level, above.length));
    const parentId = level ? above[level - 1] : undefined;
    above.length = level;
    above.push(r.id);
    return { id: r.id, kind: 'text', x: 0, y: 0, w: 0.3, h: 0.12, z: i + 1, text: r.name, seq: i, ...(parentId ? { parentId } : {}) } as Box;
  });
}

/** What the copy would save: unnamed rows left out, levels closed up after them, the grey question only when it says something. */
function shapeOf(d: Draft, from: MyPreset | null): PresetShape {
  const sections = d.parts.map((p) => { const name = cleanName(p.name).slice(0, NAME_MAX); return { ...(name ? { name } : {}), level: p.level, ...(p.colour ? { colour: p.colour } : {}), ...(p.form ? { form: p.form } : {}) }; });
  const rows: PresetShape['rows'] = [];
  let above = -1;
  for (const r of d.rows) {
    const name = cleanName(r.name).slice(0, NAME_MAX);
    if (!name) continue;
    const level = Math.min(r.level, above + 1);
    above = level;
    const ask = r.ask?.trim().slice(0, HINT_MAX);
    const at = r.sectionKey ? d.parts.findIndex((p) => p.key === r.sectionKey) : -1;
    rows.push({ name, level, ...(ask ? { ask } : {}), ...(r.colour ? { colour: r.colour } : {}), ...(at >= 0 ? { section: at } : {}) });
  }
  return { sections, ...(from?.setup ? { setup: from.setup } : {}), ...(from?.style ? { style: from.style } : {}), ...(from?.type ? { type: from.type } : {}), rows };
}

const Glyph = ({ d }: { d: string }) => <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1"><path d={d} /></svg>;
const PLUS = 'M7 2.5v9M2.5 7h9';
const TRASH = 'M2.5 3.5h9M5.5 3.5v-2h3v2M3.5 3.5l.6 9h5.8l.6-9M5.8 6v4M8.2 6v4';
const ASK = 'M7 1.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM5.5 5.5c0-2 3-2 3 0c0 1.2-1.5 1.2-1.5 2.5M7 9.8v.4';
const PART = 'M3 1.5h8v11H3zM3 5h8M3 9h8';

export function PresetEditor({ id, preset, onSaved, onClose }: { id: string | null; preset: MyPreset | null; onSaved: (id: string) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [start] = useState(() => draftOf(preset));
  const [draft, setDraft] = useState<Draft>(start);
  const [current, setCurrent] = useState<string | null>(null);
  const [picking, setPicking] = useState<Picking | null>(null);
  const [gone, setGone] = useState<{ line: string; was: Draft } | null>(null);   // the one removal that can still be undone
  const [full, setFull] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLUListElement | null>(null);
  const focusNext = useRef<string | null>(null);
  const live = useRef({ dirty: false, picking: false });
  live.current = { dirty: draft !== start, picking: !!picking };

  useEffect(() => {
    if (!focusNext.current) return;
    root.current?.querySelector<HTMLElement>(focusNext.current)?.focus();
    focusNext.current = null;
  });
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    root.current?.querySelector<HTMLElement>('[data-pe-name]')?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (live.current.picking) setPicking(null);
        else if (!live.current.dirty) onClose();
        return;
      }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('input, button:not(:disabled)')];
      if (!items.length) return;
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at < 0 || at === items.length - 1 ? 0 : at + 1);
      e.preventDefault();
      items[next].focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); if (was?.isConnected) was.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (next: (d: Draft) => Draft): void => { setFull(false); setGone(null); setDraft(next); };
  const patchRow = (rowId: string, patch: Partial<Row>): void => change((d) => ({ ...d, rows: d.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)) }));
  const patchPart = (key: string, patch: Partial<Part>): void => change((d) => ({ ...d, parts: d.parts.map((p) => (p.key === key ? { ...p, ...patch } : p)) }));
  const onRow = (rowId: string, what: string): string => `[data-pe-row="${rowId}"] ${what}`;

  /** One of the Plan's moves over her rows. A refused move changes nothing. */
  const move = (op: (cards: Box[]) => Box[]): void => change((d) => {
    const cards = standIns(d.rows);
    const next = op(cards);
    if (next === cards) return d;
    const byId = new Map(d.rows.map((r) => [r.id, r]));
    return { ...d, rows: planRows(next, NONE).flatMap((p) => { const r = byId.get(p.boxId); return r ? [{ ...r, level: p.depth }] : []; }) };
  });
  const drag = useRowDrag(list, 'data-pe-row', (to) => {
    if (to.to !== to.from) move((cards) => placePlanRow(cards, to.from, to.to, to.after));
    else if (Math.abs(to.dx) > 24) move((cards) => (to.dx > 0 ? indentPlanRow : outdentPlanRow)(cards, to.from));
  });

  /** A new empty row: after `afterId` and the rows under it, as its sibling; else at the foot, at the top level. */
  const addRow = (afterId?: string): void => {
    const fresh = generateId();
    change((d) => {
      const at = afterId ? d.rows.findIndex((r) => r.id === afterId) : -1;
      if (at < 0) return { ...d, rows: [...d.rows, { id: fresh, name: '', level: 0 }] };
      const level = d.rows[at].level;
      let end = at + 1;
      while (end < d.rows.length && d.rows[end].level > level) end += 1;
      return { ...d, rows: [...d.rows.slice(0, end), { id: fresh, name: '', level }, ...d.rows.slice(end)] };
    });
    setCurrent(fresh);
    focusNext.current = onRow(fresh, '[data-pe-text]');
  };
  const removeRow = (rowId: string): void => {
    const at = draft.rows.findIndex((r) => r.id === rowId);
    if (at < 0) return;
    const { level, name } = draft.rows[at];
    let end = at + 1;
    while (end < draft.rows.length && draft.rows[end].level > level) end += 1;
    // the rows under it come up a level and stay
    const rows = [...draft.rows.slice(0, at), ...draft.rows.slice(at + 1, end).map((r) => ({ ...r, level: r.level - 1 })), ...draft.rows.slice(end)];
    setDraft({ ...draft, rows });
    setGone({ line: t('myPresetRemoved').replace('{name}', () => cleanName(name) || t('reorgUntitled')), was: draft });
    focusNext.current = '[data-pe-undo]';
  };
  const removePart = (key: string): void => {
    const part = draft.parts.find((p) => p.key === key);
    if (!part) return;
    setDraft({ ...draft, parts: draft.parts.filter((p) => p.key !== key), rows: draft.rows.map((r) => (r.sectionKey === key ? { ...r, sectionKey: undefined } : r)) });
    setGone({ line: t('myPresetRemoved').replace('{name}', () => cleanName(part.name) || t('myPresetUnnamed')), was: draft });
    focusNext.current = '[data-pe-undo]';
  };
  const addPart = (): void => {
    const key = generateId();
    change((d) => ({ ...d, parts: [...d.parts, { key, name: '', level: 0 }] }));
    focusNext.current = `[data-pe-section="${key}"] [data-pe-section-text]`;
  };
  const chosenRow = draft.rows.find((r) => r.id === current) ?? null;
  const addAsk = (): void => {
    if (!chosenRow) return;
    if (chosenRow.ask === undefined) patchRow(chosenRow.id, { ask: '' });
    focusNext.current = onRow(chosenRow.id, '[data-pe-ask]');
  };

  const rowKey = (rowId: string) => (e: ReactKeyboardEvent<HTMLLIElement>): void => {
    const target = e.target as HTMLElement;
    if (e.key === 'Enter' && target.hasAttribute('data-pe-text')) { e.preventDefault(); addRow(rowId); return; }
    if (!e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    focusNext.current = onRow(rowId, target.hasAttribute('data-pe-grip') ? '[data-pe-grip]' : target.hasAttribute('data-pe-ask') ? '[data-pe-ask]' : '[data-pe-text]');
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') move((cards) => movePlanRow(cards, rowId, e.key === 'ArrowUp' ? -1 : 1));
    else move((cards) => (e.key === 'ArrowRight' ? indentPlanRow : outdentPlanRow)(cards, rowId));
  };

  const shape = shapeOf(draft, preset);
  const ready = !!cleanName(draft.name) && (shape.rows.length > 0 || shape.sections.length > 0);
  const save = (): void => {
    const done = id ? updatePreset(id, draft.name, shape) : savePreset(draft.name, shape);
    if (done.ok) onSaved(done.id);
    else if ('why' in done && done.why === 'full') setFull(true);
  };

  const swatches = (here: Picking, colour: string | undefined, name: string) => {
    const open = picking?.kind === here.kind && picking.id === here.id;
    const slot = colorSlot(colour);
    const label = t('myPresetColourOf').replace('{name}', () => name);
    const pick = (next: string | undefined): void => {
      if (here.kind === 'row') patchRow(here.id, { colour: next }); else patchPart(here.id, { colour: next });
      setPicking(null);
      focusNext.current = here.kind === 'row' ? onRow(here.id, '[data-pe-colour]') : `[data-pe-section="${here.id}"] [data-pe-section-colour]`;
    };
    return (
      <span className="wz-pe-colour">
        <button type="button" className="wz-pe-square" {...(here.kind === 'row' ? { 'data-pe-colour': slot ?? colour ?? '' } : { 'data-pe-section-colour': slot ?? colour ?? '' })}
          style={{ background: colour ? presetBar(colour) : 'transparent' }} aria-label={label} data-tip={label} aria-expanded={open} onClick={() => setPicking(open ? null : here)} />
        {open && (
          <span className="wz-pe-swatches" role="group" aria-label={label}>
            {([undefined, ...COLOUR_SLOTS] as const).map((s) => (
              <button key={s ?? 'none'} type="button" className="reorg-part-swatch" data-colour={s} data-part-colour={s ?? 'none'} data-pe-swatch={s ?? 'none'} aria-pressed={slot === (s ?? null) && (!!s || !colour)}
                aria-label={t(s ? SLOT_WORD[s] : 'reorgColourNone')} data-tip={t(s ? SLOT_WORD[s] : 'reorgColourNone')} onClick={() => pick(s)} />
            ))}
          </span>
        )}
      </span>
    );
  };
  const named = (word: DeskTermId, name: string): string => t(word).replace('{name}', () => name);
  const colours = new Set(draft.parts.map((p) => p.colour).filter(Boolean)).size;
  const chips = [
    t('myPresetPaper'),
    preset?.style ? t(GUIDE_TERM[preset.style]) : '',
    colours ? (colours === 1 ? t('myPresetSumColourOne') : t('myPresetSumColours').replace('{n}', String(colours))) : '',
  ].filter(Boolean);

  // the side panel closes itself on a key typed outside it (Tutor.tsx, on the document), and this box is outside it: its keys stop here
  return createPortal(
    <div className="wz-pfs-scrim wz-pe-scrim" data-preset-editor-scrim="" onKeyDown={(e) => e.stopPropagation()}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-pe" role="dialog" aria-modal="true" aria-label={cleanName(draft.name) || t('myPresetNew')} data-preset-editor="">
        <div className="wz-pfs-head">
          <Glyph d="M2 1.5h10v11H2zM4.5 4.5h5M4.5 7h5M4.5 9.5h2.5" />
          <input className="wz-pe-name" data-pe-name="" type="text" maxLength={NAME_MAX} autoComplete="off" value={draft.name} placeholder={t('myPresetName')} aria-label={t('myPresetName')}
            onChange={(e) => change((d) => ({ ...d, name: e.target.value }))} onPaste={wall} onDrop={wall} />
          <span className="wz-pe-kind" data-pe-kind="">{t('myPresetDocKind')}</span>
          <button type="button" className="wz-pfs-btn wz-pe-cancel" data-pe-cancel="" onClick={onClose}>{t('planSecCancel')}</button>
          <button type="button" className="wz-pfs-btn wz-pfs-make" data-pe-save="" disabled={!ready} onClick={save}>{t('myPresetSaveTo')}</button>
        </div>
        <div className="wz-pe-body">
          <div className="wz-pe-main">
            <ul ref={list} className="wz-pe-rows">
              {draft.rows.map((r, i) => {
                const called = cleanName(r.name) || t('reorgUntitled');
                return (
                  <li key={r.id} className="wz-pe-row" data-pe-row={r.id} data-current={current === r.id ? '' : undefined} style={{ marginLeft: r.level * 22 }} {...drag.marks(r.id)} onKeyDown={rowKey(r.id)} onFocus={() => setCurrent(r.id)}>
                    <span className="wz-pe-line">
                      <button type="button" className="wz-pe-grip" data-pe-grip="" aria-label={`${t('reorgRowGrip')}: ${i + 1}`} title={t('reorgRowGripPlan')} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Alt+ArrowRight Alt+ArrowLeft" onPointerDown={drag.start(r.id)}>⠿</button>
                      {swatches({ kind: 'row', id: r.id }, r.colour, called)}
                      <input className="wz-pe-text" data-pe-text="" type="text" maxLength={NAME_MAX} autoComplete="off" value={r.name} placeholder={t('myPresetRowName')} aria-label={t('myPresetRowName')}
                        onChange={(e) => patchRow(r.id, { name: e.target.value })} onPaste={wall} onDrop={wall} />
                      <span className="wz-pe-level" data-pe-level="">{t('myPresetLevel').replace('{n}', String(r.level + 1))}</span>
                      <button type="button" className="wz-pe-icon" data-pe-remove="" aria-label={named('myPresetRemove', called)} data-tip={named('myPresetRemove', called)} onClick={() => removeRow(r.id)}><Glyph d={TRASH} /></button>
                    </span>
                    {r.ask !== undefined && (
                      <span className="wz-pe-asking">
                        <Glyph d={ASK} />
                        <input className="wz-pe-ask" data-pe-ask="" type="text" maxLength={HINT_MAX} autoComplete="off" value={r.ask} placeholder={t('myPresetAskName')} aria-label={t('myPresetAskName')}
                          onChange={(e) => patchRow(r.id, { ask: e.target.value })} onPaste={wall} onDrop={wall} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="wz-pe-adds">
              <button type="button" className="wz-pfs-btn wz-pe-add" data-pe-add-row="" onClick={() => addRow()}><Glyph d={PLUS} />{t('myPresetAddRow')}</button>
              <button type="button" className="wz-pfs-btn wz-pe-add" data-pe-add-ask="" disabled={!chosenRow || chosenRow.ask !== undefined} onClick={addAsk}><Glyph d={ASK} />{t('myPresetAddAsk')}</button>
              <button type="button" className="wz-pfs-btn wz-pe-add" data-pe-add-section="" onClick={addPart}><Glyph d={PART} />{t('myPresetAddPart')}</button>
            </div>
            {draft.parts.length > 0 && (
              <>
                <div className="wz-pfs-colhead">{t('myPresetPartsHead')}</div>
                <ul className="wz-pe-parts">
                  {draft.parts.map((p) => {
                    const called = cleanName(p.name) || t('myPresetUnnamed');
                    return (
                      <li key={p.key} className="wz-pe-line wz-pe-part" data-pe-section={p.key} style={{ marginLeft: p.level * 22 }}>
                        {swatches({ kind: 'part', id: p.key }, p.colour, called)}
                        <input className="wz-pe-text" data-pe-section-text="" type="text" maxLength={NAME_MAX} autoComplete="off" value={p.name} placeholder={t('myPresetPartName')} aria-label={t('myPresetPartName')}
                          onChange={(e) => patchPart(p.key, { name: e.target.value })} onPaste={wall} onDrop={wall} />
                        <button type="button" className="wz-pe-icon" data-pe-section-remove="" aria-label={named('myPresetRemove', called)} data-tip={named('myPresetRemove', called)} onClick={() => removePart(p.key)}><Glyph d={TRASH} /></button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
          <div className="wz-pe-lands">
            <div className="wz-pfs-colhead" data-pe-lands-head="">{t('myPresetLands')}</div>
            <p className="wz-pfs-note">{t('myPresetLandsLine')}</p>
            {draft.parts.length > 0 && <div className="wz-pfs-colhead">{t('myPresetPartsHead')}</div>}
            <ul className="wz-pfs-list">
              {draft.parts.map((p) => (
                <li key={p.key} className="wz-pfs-line">
                  <span className="wz-pfs-bar" style={{ background: presetBar(p.colour) }} aria-hidden="true" />
                  <span className="wz-pfs-name" data-pe-land-section="" style={{ paddingLeft: p.level * 16 }}>{cleanName(p.name) || t('myPresetUnnamed')}</span>
                </li>
              ))}
            </ul>
            {shape.rows.length > 0 && <div className="wz-pfs-colhead">{t('myPresetPlanHead')}</div>}
            <ul className="wz-pfs-list">
              {shape.rows.map((r, i) => (
                <li key={i} className="wz-pfs-line">
                  <span className="wz-pfs-bar" style={{ background: presetBar(r.colour ?? (r.section !== undefined ? shape.sections[r.section]?.colour : undefined)) }} aria-hidden="true" />
                  <span className="wz-pfs-name" data-pe-land-row={r.level} style={{ paddingLeft: r.level * 16 }}>{r.name}</span>
                </li>
              ))}
            </ul>
            <div className="wz-pe-chips">{chips.map((c) => <span key={c} className="wz-pe-chip">{c}</span>)}</div>
          </div>
        </div>
        {(gone || full) && (
          <div className="wz-pfs-foot">
            {full && <span className="wz-pfs-footnote" role="alert" data-pe-full="">{t('myPresetFull')}</span>}
            {gone && (
              <span className="wz-mine-gone" data-pe-gone="" role="status">
                <span>{gone.line}</span>
                <button type="button" data-pe-undo="" onClick={() => { setDraft(gone.was); setGone(null); }}>{t('graftUndo')}</button>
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
