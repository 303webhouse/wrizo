import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { JournalEntry, StyleGuide } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getProject, subscribe } from '../store/persistence';
import { applyPreset, applyQuickPreset, applyStyleGuide, addSpecialPart } from './docKindActs';
import { PRESETS, QUICK_MAX, STYLES, parseQuickNames, presetHere, specialName, type DocStyle, type PresetGroup, type SpecialKind } from './docKinds';
import { PRESET_NOTES } from './presetNotes';
import { PresetNoteButton } from './PresetNote';
import { styleGuideOf } from './docSettings';
import { hasStyleTab, typeOfPage } from './styleHold';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { frontKindHead } from './frontTabs';
import { useTheme } from '../store/theme';

// THE DOC'S KIND AT THE HEAD OF THE PARTS TAB (the Team B restyle, slice 2; Nick, Nov 20, 1A: "the head of the Front menu's PARTS tab shows the
// Doc's kind ... the head is a toggle menu"; Decision 1: Research is a Standard Doc with a preset, so the kinds today are Standard and Screenplay;
// the stage menus, draft 3: "At the head in BUILD and EDIT: the Doc's kind. It opens Style Guide (MLA · APA · Chicago · AP), Presets, Page Setup
// and Special Parts"; Fable's cut: "its menu holds what exists today"). Every act is one that exists: the style guide is the page's own setting
// through the host's act (the Front menu's); Page Setup is today's zone; a Special Part is INK's newPart with today's template, in its place (a
// Title Page first, a Bibliography last); Presets are today's templates for the Part she is on. The menu drops down inside the drawer: the page
// never moves.
// THE ACTS ARE INK'S (Fable, Nov 20, 4:15 pm; the approved draft claude/wrizors/kind-menu-presets-draft.md): Style Guide is the DOC's own (None, MLA, APA, Chicago, AP: saved in its record, its Page Setup set on every Part, the sources
// Part named by the style); Special Parts are six, each in its right place; Presets are the draft's 18 (the Parts, empty and named, in an empty Doc or after hers). Every act is reorg/docKindActs.ts; this file is the shell and the words. Escape closes it and gives the focus back; a press outside closes it.

/** What the page's host used to lend the menu (today's per-page style guide and templates). Kept so the host's call stays as it is; the acts are the Doc's own now (docKindActs.ts) and read none of it,
 *  but the TEMPLATES (bug #116): in Arbor the Front menu takes them off FORMAT because they live here, so on a prose page this menu offers the host's own rows and acts. */
export interface DocMenuHost {
  styleGuide?: StyleGuide;
  onPickStyleGuide?: (next: StyleGuide) => void;
  templates?: { key: string; label: string; selected?: boolean; onApply: () => void }[];
}
type Item = 'style' | 'setup' | 'special' | 'presets';
const GUIDE_WORD = { none: 'reorgDocStyleNone', mla: 'styleGuideMla', apa: 'styleGuideApa', chicago: 'styleGuideChicago', ap: 'styleGuideAp' } as const;
const SPECIALS: readonly SpecialKind[] = ['title', 'abstract', 'toc', 'ack', 'sources', 'appendix'];
const GROUPS: readonly PresetGroup[] = ['academic', 'business', 'web', 'creative', 'screenplay'];
const GROUP_WORD = { academic: 'reorgPresetGroupAcademic', business: 'reorgPresetGroupBusiness', web: 'reorgPresetGroupWeb', creative: 'reorgPresetGroupCreative', screenplay: 'reorgPresetGroupScreenplay' } as const;

export function DocKindMenu({ entry, host, beforeWrite }: { entry: JournalEntry; docId: string | null; host?: DocMenuHost; beforeWrite: () => void }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<Item | null>(null);
  // QUICK PRESET (item 14): the one field's text lives here and nowhere else (never stored); it is gone when the Presets list closes
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickText, setQuickText] = useState('');
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // a real script only: an ordinary Page's stored 'screenplay' label never made it one (Fable, Dec 22)
  const screenplay = entry.pageType === 'script';
  // a preset that gives its Page a kind of its own ("Session Notes") is not offered on a screenplay Project: the new kind would take the screenplay away (Fable, Dec 9)
  const keepsKind = !!entry.projectId && getProject(entry.projectId)?.kind === 'screenplay';
  const kindWord = t(screenplay ? 'reorgDocKindScreenplay' : 'reorgDocKindStandard');
  const close = (focus: boolean) => { setOpen(false); setSub(null); if (focus) toggle.current?.focus(); };

  useEffect(() => { if (!open || sub !== 'presets') { setQuickOpen(false); setQuickText(''); } }, [open, sub]);
  useEffect(() => {
    if (!open) return;
    const press = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) { setOpen(false); setSub(null); } };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  }, [open]);

  // SCRIPT #16 (Fable, Nov 30): a screenplay has Special Parts for one thing, its Title Page, which leads the script's PDF
  const items: Item[] = [
    // ONE HOME (Fable, Dec 22, 8:10 pm): a Paper's and an Article's Style Guide heads the Text tab (./StyleSection.tsx), so it is not offered here a second time. As it stood: ...(!screenplay ? ['style' as const] : []),
    ...(!screenplay && !hasStyleTab(typeOfPage(entry.id)) ? ['style' as const] : []),
    // PARKED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is one place, a fold on the Text tab, in all four themes):
    // 'setup',
    'special',
    'presets',
  ];
  // bug #116: Arbor's Front menu retires FORMAT's template rows into this menu (frontTabs.ts), so on a PROSE page they are here, with the host's own acts (an empty page takes one
  // in place; a page with words opens a new page). Not on a screenplay, and not its Screenplay row on prose: each would be the one-click kind change Nick's 1A retired (Fable, Nov 23,
  // 7:28 pm: "leave the template doors out on a screenplay until Convert exists"). Machina keeps its rows on TEXT, so its menu is unchanged.
  // FLUX TOO (Fable, Dec 4, 8:32 pm): Flux retires the same Text rows (frontKindHead) and had no door to her page shapes at all, so it takes Arbor's place
  const templates = frontKindHead(theme) && !screenplay ? (host?.templates ?? []).filter((r) => r.key !== 'screenplay') : [];
  // ONE PRESETS ROW (Fable, Dec 4, 5:41 pm: Arbor's "Templates" here reads Presets): her page shapes are the first group inside that one list, not a second row of the same name
  const WORD: Record<Item, Parameters<typeof t>[0]> = { style: 'reorgDocStyleGuide', setup: 'reorgDocPageSetup', special: 'reorgDocSpecialParts', presets: 'reorgDocPresets' };
  // the Doc's own style guide (its record, else the page's own), followed live: choosing one writes the Doc, and the check mark moves
  const guide: DocStyle = useSyncExternalStore(subscribe, () => styleGuideOf(entry.id) ?? 'none');
  const act = (run: () => void) => { beforeWrite(); run(); flushNow(); close(true); };

  const onKey = (e: ReactKeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } };
  return (
    <div className="reorg-dockind" ref={wrap} onKeyDown={onKey}>
      <button type="button" ref={toggle} className="reorg-dockind-btn" data-doc-kind="" aria-haspopup="true" aria-expanded={open ? 'true' : 'false'}
        aria-label={t('reorgDocKindAria').replace('{kind}', kindWord)} onClick={() => { setOpen((o) => !o); setSub(null); }}>
        <span>{kindWord}</span><span className="reorg-dockind-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="reorg-dockind-menu" data-doc-menu="" role="group" aria-label={kindWord}>
          {items.map((it, i) => (
            <div key={it} className="reorg-dockind-item">
              <button type="button" data-doc-menu-item={it} aria-expanded={sub === it ? 'true' : 'false'} autoFocus={i === 0}
                onClick={() => setSub((s) => (s === it ? null : it))}>
                <span>{t(WORD[it])}</span><span className="reorg-dockind-fold" aria-hidden="true">▸</span>
              </button>
              {sub === it && it === 'style' && (
                <div className="reorg-dockind-sub" data-doc-sub="style" role="radiogroup" aria-label={t('reorgDocStyleGuide')}>
                  {STYLES.map((g) => (
                    <button key={g} type="button" role="radio" data-style-pick={g} aria-checked={guide === g ? 'true' : 'false'}
                      onClick={() => act(() => { applyStyleGuide(entry.id, g); })}>{t(GUIDE_WORD[g])}</button>
                  ))}
                </div>
              )}
              {sub === it && it === 'setup' && (
                <div className="reorg-dockind-sub reorg-dockind-setup" data-doc-sub="setup"><PageSetupZone entry={entry} switches /></div>
              )}
              {sub === it && it === 'special' && (
                <div className="reorg-dockind-sub" data-doc-sub="special">
                  {SPECIALS.filter((k) => (!screenplay || k === 'title') && specialName(k, guide) !== null).map((k) => (
                    <button key={k} type="button" data-special-pick={k} onClick={() => act(() => { addSpecialPart(entry.id, k); })}>{specialName(k, guide)}</button>
                  ))}
                </div>
              )}
              {sub === it && it === 'presets' && (
                <div className="reorg-dockind-sub" data-doc-sub="presets">
                  {/* QUICK PRESET (PRESETS-B item 14; words PROPOSED): the top of the list. Her own Part names, one per line, added the way a preset's are; the list is not kept. */}
                  <button type="button" data-quick-preset="" aria-expanded={quickOpen ? 'true' : 'false'} onClick={() => setQuickOpen((o) => !o)}>{t('reorgQuickPreset')}</button>
                  {quickOpen && (() => {
                    const names = parseQuickNames(quickText);
                    const add = () => { if (names.length) act(() => { applyQuickPreset(entry.id, quickText); }); };
                    return (
                      <div className="reorg-dockind-quick" data-quick-form="" role="group" aria-label={t('reorgQuickPreset')}>
                        <label className="reorg-dockind-quick-label" htmlFor="reorg-quick-names">{t('reorgQuickPresetLabel')}</label>
                        <textarea id="reorg-quick-names" className="reorg-dockind-quick-field" data-quick-names="" rows={4} autoFocus value={quickText} placeholder={t('reorgQuickPresetPlaceholder')}
                          onChange={(e) => setQuickText(e.target.value)}
                          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); add(); } }} />
                        <div className="reorg-dockind-quick-note" data-quick-note="">{t('reorgQuickPresetHint')}</div>
                        <div className="reorg-dockind-quick-note" data-quick-count="" aria-live="polite">{names.length === QUICK_MAX ? t('reorgQuickPresetMax').replace('{n}', String(QUICK_MAX)) : t(names.length === 1 ? 'reorgQuickPresetOne' : 'reorgQuickPresetMany').replace('{n}', String(names.length))}</div>
                        <div className="reorg-dockind-quick-act">
                          <button type="button" data-quick-add="" disabled={names.length === 0} onClick={add}>{t('reorgQuickPresetAdd')}</button>
                          <button type="button" data-quick-cancel="" onClick={() => setQuickOpen(false)}>{t('reorgQuickPresetCancel')}</button>
                        </div>
                      </div>
                    );
                  })()}
                  {templates.length > 0 && (
                    <div className="reorg-dockind-group" data-doc-sub="templates" role="group" aria-label={t('railTemplates')}>
                      {templates.map((r) => (
                        <button key={r.key} type="button" data-template={r.key} aria-pressed={r.selected ? 'true' : 'false'} onClick={() => act(r.onApply)}>{r.label}</button>
                      ))}
                    </div>
                  )}
                  {GROUPS.filter((g) => PRESETS.some((p) => p.group === g && (p.kind === 'screenplay') === screenplay)).map((g) => (
                    <div key={g} className="reorg-dockind-group" data-preset-group={g} role="group" aria-label={t(GROUP_WORD[g])}>
                      <div className="reorg-dockind-grouphead">{t(GROUP_WORD[g])}</div>
                      {PRESETS.filter((p) => p.group === g && presetHere(p.id) && !(p.docKind && keepsKind)).map((p) => {
                        const pick = <button key={p.id} type="button" data-preset-pick={p.id} onClick={() => act(() => { applyPreset(entry.id, p.id); })}>{p.label}</button>;
                        // the new presets carry a "?" (presetNotes.ts); the live ones stay as they were, a lone button
                        const note = PRESET_NOTES[p.id];
                        return note ? <span key={p.id} className="reorg-dockind-prow" data-preset-row={p.id}>{pick}<PresetNoteButton id={p.id} name={p.label} note={note} /></span> : pick;
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
