import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import { InkTip } from '../../components/ink/InkTip';
import { PresetsHeldNote } from '../PresetsHeldNote';
import { presetBar, removePreset, restorePreset, savePreset, useMyPresets, type MyPreset } from './myPresets';
import { PresetEditor } from './PresetEditor';

// MY PRESETS (PRESETS-B, step 2 P2; mockup A1): her presets as cards, the sentence of what the chosen one holds, and one button. Two doors lead here, under ?plans=1: "My Presets" under the New Page doors (the button is "Make Page")
// and "My Presets" in the Plan tab's Presets list (the button is "Fill the Plan"). A card draws the preset's SHAPE, bars for its rows or Sections in their colours, never a word of them. The box writes nothing: the host does.
// The chosen card carries Edit, Duplicate and Delete (icons that name themselves): a delete leaves one line with Undo until the next act or the box closes. New Preset and Edit open the editor over the box (P3,
// PresetEditor.tsx), and this box's own keys wait while it is open. Board and Project presets come after.

export type PickerDoor = 'blank' | 'story' | 'script' | 'paper' | 'work' | 'guide';
const DOORS: [PickerDoor, DeskTermId, string][] = [
  ['blank', 'myPresetBlank', 'M2.5 2.5h3M8.5 2.5h3v3M11.5 8.5v3h-3M5.5 11.5h-3v-3M2.5 5.5v-3'],
  ['story', 'doorStory', 'M3 1.5h5.5L11 4v8.5H3zM5 7h4M5 9.5h3'],
  ['script', 'doorScript', 'M3 1.5h8v11H3zM5.5 4.5h3M5.5 7h3M5.5 9.5h3'],
  ['paper', 'doorPaper', 'M3.5 1.5h7v11h-7zM5 4h4M5 6h4M5 8h4M5 10h2'],
  ['work', 'doorWork', 'M2 4.5h10v8H2zM5 4.5v-2h4v2'],
  ['guide', 'guideRow', 'M7 1.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM9.2 4.8L8 8L4.8 9.2L6 6z'],
];
const Glyph = ({ d }: { d: string }) => <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1"><path d={d} /></svg>;
const SHOWN_LINES = 7;

const MineGlyph = () => <Glyph d="M2 1.5h10v11H2zM4.5 4.5h5M4.5 7h5M4.5 9.5h2.5" />;

const linesOf = (p: MyPreset): { level: number; length: number; colour?: string }[] =>
  p.rows.length
    ? p.rows.map((r) => ({ level: r.level, length: r.name.length, colour: r.colour ?? (r.section !== undefined ? p.sections[r.section]?.colour : undefined) }))
    : p.sections.map((s) => ({ level: s.level, length: s.name?.length ?? 12, colour: s.colour }));

export function PresetPicker({ title, action, onUse, onDoor, onClose }: {
  title: DeskTermId; action: DeskTermId; onUse: (preset: MyPreset) => void; onClose: () => void;
  /** the New Page box only: the built-in doors beside her presets; a press goes to that door */
  onDoor?: (door: PickerDoor) => void;
}) {
  const { t } = useDeskLexicon();
  const all = useMyPresets();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [gone, setGone] = useState<{ id: string; preset: MyPreset } | null>(null);   // the one delete that can still be undone
  const undo = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (gone) undo.current?.focus(); }, [gone]);
  const [editing, setEditing] = useState<{ id: string | null; preset: MyPreset | null } | null>(null);   // the editor open: a preset of hers, or a new one
  const editingRef = useRef(editing);
  editingRef.current = editing;
  const [full, setFull] = useState(false);   // a Duplicate that found no room
  const field = useRef<HTMLInputElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    field.current?.focus();
    const key = (e: KeyboardEvent): void => {
      if (editingRef.current) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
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

  const q = query.trim().toLowerCase();
  const shown = q ? all.filter((x) => x.preset.name.toLowerCase().includes(q)) : all;
  // after a delete nothing is chosen until she picks: the next card would otherwise slide under her pointer with its own Delete, and a double press would take two
  const chosen = shown.find((x) => x.id === picked) ?? (gone ? null : shown[0] ?? null);
  const count = (n: number, one: DeskTermId, many: DeskTermId): string => (n === 1 ? t(one) : t(many).replace('{n}', String(n)));
  const kindLine = (p: MyPreset): string => (p.rows.length ? count(p.rows.length, 'myPresetCardRowOne', 'myPresetCardRows') : count(p.sections.length, 'myPresetCardSectionOne', 'myPresetCardSections'));
  const sentence = (p: MyPreset): string => {
    const asked = p.rows.some((r) => r.ask);
    const colours = new Set(p.sections.map((s) => s.colour).filter(Boolean)).size;
    const facts = [
      p.rows.length ? (asked ? count(p.rows.length, 'myPresetSumAskOne', 'myPresetSumAsk') : count(p.rows.length, 'myPresetRowOne', 'myPresetRows')) : count(p.sections.length, 'myPresetSectionOne', 'myPresetSections'),
      colours ? count(colours, 'myPresetSumColourOne', 'myPresetSumColours') : '',
      t('myPresetPaper'),
    ].filter(Boolean).join(', ');
    return t('myPresetSum').replace('{name}', () => p.name).replace('{facts}', () => facts);
  };
  const madeOn = (iso: string): string => t('myPresetMade').replace('{date}', new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  // a Plan can only be filled from a preset that has rows
  const usable = !!chosen && (action !== 'myPresetFill' || chosen.preset.rows.length > 0);

  const duplicate = (p: MyPreset): void => {
    const done = savePreset(t('myPresetCopyName').replace('{name}', () => p.name), p);
    if (done.ok) { setPicked(done.id); setGone(null); setQuery(''); } else setFull(true);
  };
  const named = (word: DeskTermId, name: string): string => t(word).replace('{name}', () => name);
  const act = (what: string, word: DeskTermId, name: string, path: string, id: string, run: () => void) => (
    <button type="button" className={`wz-mine-act wz-mine-act--${what}`} {...{ [`data-mine-${what}`]: id }} aria-label={named(word, name)} data-tip={named(word, name)} onClick={() => { setFull(false); run(); }}>
      <Glyph d={path} />
    </button>
  );

  return (<>{createPortal(
    <div className="wz-pfs-scrim" data-my-presets-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className={onDoor ? 'wz-pfs wz-mine wz-mine--doors' : 'wz-pfs wz-mine'} role="dialog" aria-modal="true" aria-label={t(title)} data-my-presets="">
        <div className="wz-pfs-head">
          <MineGlyph />
          <span className="wz-pfs-title">{t(title)}</span>
          <input ref={field} type="search" className="wz-mine-search" data-mine-search="" value={query} placeholder={t('myPresetSearch')} aria-label={t('myPresetSearch')} onChange={(e) => setQuery(e.target.value)} />
          <button type="button" className="wz-pfs-x" data-mine-close="" aria-label={t('planSecCancel')} data-tip={t('planSecCancel')} onClick={onClose}>×</button>
        </div>
        <div className="wz-mine-body">
          {onDoor && (
            <ul className="wz-mine-doors">
              {DOORS.map(([d, word, path]) => <li key={d}><button type="button" className="wz-mine-door" data-mine-door={d} onClick={() => onDoor(d)}><Glyph d={path} /><span>{t(word)}</span></button></li>)}
              <li className="wz-mine-here" data-mine-here="" aria-current="true"><MineGlyph /><span>{t('myPresets')}</span><span data-mine-total="">{all.length}</span></li>
            </ul>
          )}
          <div className="wz-mine-main">
            <div className="wz-mine-headrow">
              <div className="wz-pfs-colhead">{t('myPresets')}</div>
              <button type="button" className="wz-pfs-btn wz-mine-new" data-mine-new="" onClick={() => { setFull(false); setEditing({ id: null, preset: null }); }}><Glyph d="M7 2.5v9M2.5 7h9" />{t('myPresetNew')}</button>
            </div>
            {!shown.length && <p className="wz-mine-none" data-mine-none="">{t(all.length ? 'myPresetNoMatch' : 'myPresetNone')}</p>}
            <ul className="wz-mine-cards">
              {shown.map(({ id, preset }) => (
                <li key={id} className="wz-mine-cell">
                  <button type="button" className="wz-mine-card" data-mine-card={id} aria-pressed={chosen?.id === id} onClick={() => setPicked(id)}>
                    <span className="wz-mine-map" aria-hidden="true">
                      {linesOf(preset).slice(0, SHOWN_LINES).map((l, i) => (
                        <span key={i} className="wz-mine-bar" style={{ marginLeft: l.level * 8, width: `${Math.min(92 - l.level * 6, 34 + l.length * 2)}%`, '--bar': presetBar(l.colour) } as CSSProperties} />
                      ))}
                    </span>
                    <span className="wz-mine-name">{preset.name}</span>
                    <span className="wz-mine-kind">
                      <span data-mine-kind="">{kindLine(preset)}</span>
                      {preset.rows.some((r) => r.ask) && <span className="wz-mine-asks" data-mine-asks="">{t('myPresetQuestions')}</span>}
                    </span>
                    <span className="wz-mine-made" data-mine-made="">{madeOn(preset.made)}</span>
                  </button>
                  {chosen?.id === id && (
                    <span className="wz-mine-acts">
                      {act('edit', 'myPresetEdit', preset.name, 'M9.5 2l2.5 2.5L5 11.5H2.5V9z', id, () => setEditing({ id, preset }))}
                      {act('copy', 'myPresetCopy', preset.name, 'M4.5 4.5h8v8h-8zM2 9.5V2h7.5', id, () => duplicate(preset))}
                      {act('delete', 'myPresetDelete', preset.name, 'M2.5 3.5h9M5.5 3.5v-2h3v2M3.5 3.5l.6 9h5.8l.6-9M5.8 6v4M8.2 6v4', id, () => { removePreset(id); setPicked(null); setGone({ id, preset }); })}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {gone && (
              <div className="wz-mine-gone" data-mine-gone="" role="status">
                <span>{t('myPresetDeleted').replace('{name}', () => gone.preset.name)}</span>
                <button ref={undo} type="button" data-mine-undo="" onClick={() => { restorePreset(gone.id, gone.preset); setPicked(gone.id); setGone(null); field.current?.focus(); }}>{t('graftUndo')}</button>
              </div>
            )}
            {full && <p className="wz-mine-held" role="alert" data-mine-full="">{t('myPresetFull')}</p>}
            <PresetsHeldNote className="wz-mine-held" />
            <div className="wz-pfs-foot wz-mine-foot">
              <span className="wz-pfs-footnote" data-mine-sum="">{chosen ? sentence(chosen.preset) : ''}</span>
              <button type="button" className="wz-pfs-btn wz-pfs-make" data-mine-use="" disabled={!usable} onClick={() => { if (chosen) onUse(chosen.preset); }}>{t(action)}</button>
            </div>
          </div>
        </div>
        <InkTip root={root} />
      </div>
    </div>,
    document.body,
  )}
  {editing && <PresetEditor id={editing.id} preset={editing.preset} onClose={() => setEditing(null)} onSaved={(id) => { setEditing(null); setPicked(id); setGone(null); setQuery(''); }} />}
  </>);
}
