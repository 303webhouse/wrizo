// TRACK CHANGES, STEP 1: THE SWITCH AND THE LIST (TRUST; Nick's yes, Dec 24, 1:54 pm; the plan: reports/TRUST-track-changes-plan-dec24.md; their face: the Wrizors' track-changes-look-dec24.md). The switch
// stands in the Text tab under Section Settings; on, it says since when and how many, and a press on that opens the list. The list is in Feedback under her Marks: Taken Out and Added, down the page; the row
// she points at has its two buttons; words typed over are one row, with what stands there now under it. Her words are the words: a kept copy is compared with them (store/track.ts), only while something
// on screen shows it, at her pause; nothing runs on a key. Give Back and Take Out are ordinary edits of her Page, through the editor (Ctrl+Z takes them back). No AI; nothing is sent.
import { useEffect, useMemo, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getSelectionOffsets, rangeFromPlainOffsets } from '../store/caretOffset';
import { dayInWords } from '../store/legalFacts';
import { editorPlainText } from '../store/lineRows';
import { stripLine } from '../store/markRuns';
import { getJournalEntry, patchJournalEntry, subscribe } from '../store/persistence';
import { accept, changesOf, giveBack, readTrack, turnOff, turnOn, TRACK_MAX, type Change } from '../store/track';
import { PAGE_SETTINGS_FALLBACK, type PageSettings } from '../types/page';
import { lightGreen, unlightGreen } from './greenLight';
import './trackChanges.css';

const hold = (e: MouseEvent) => e.preventDefault();
/** her day, where she is: nothing finer is kept */
const today = (): string => { const d = new Date(), two = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const editorNow = () => document.querySelector<HTMLElement>('.forward-only-editor');
/** her words as they stand: the page's own, which a save may not have caught up with */
const wordsNow = (id: string): string => { const el = editorNow(); return el ? editorPlainText(el) : getJournalEntry(id)?.text ?? ''; };
export const trackOf = (id: string) => readTrack(getJournalEntry(id)?.pageSettings);
const settle = (id: string, make: (ps: PageSettings, words: string) => PageSettings): void => {
  const e = getJournalEntry(id);
  if (!e) return;
  const words = wordsNow(id);
  patchJournalEntry(id, words, { pageSettings: make({ ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings }, words) });
};
export const useTracked = (id: string): string => useSyncExternalStore(subscribe, () => { const t = trackOf(id); return t ? `${t.at} ${t.words.length}` : ''; });

/** The changes as they are at her last pause, while `open`; `again` compares once more, after a press. */
function useChanges(entryId: string, open: boolean): { changes: Change[]; again: () => void } {
  const tracked = useTracked(entryId);
  const [pause, setPause] = useState(0);
  useEffect(() => {
    if (!tracked || !open) return undefined;
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(() => setPause((n) => n + 1), 900); };
    document.addEventListener('input', later, true);
    later();
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); };
  }, [!!tracked, open, entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const changes = useMemo(() => { const track = tracked && open ? trackOf(entryId) : null; return track ? changesOf(track.words, wordsNow(entryId)) : []; }, [tracked, open, pause, entryId]);
  return { changes, again: () => setPause((n) => n + 1) };
}
const since = (t: (k: 'trackSince') => string, day: string): string => t('trackSince').replace('{d}', dayInWords(day));

export function TrackSwitch({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const on = !!useTracked(entryId);
  const { changes } = useChanges(entryId, open);
  const [said, setSaid] = useState<'' | 'off' | 'big'>('');
  useEffect(() => { setSaid(''); }, [entryId]);
  const press = () => {
    if (on) { setSaid('off'); return; }
    if (wordsNow(entryId).length > TRACK_MAX) { setSaid('big'); return; }
    setSaid('');
    settle(entryId, (ps, words) => turnOn(ps, words, today()));
  };
  const track = on ? trackOf(entryId) : null;
  return (
    <div className="wz-sliver-section wz-track-switch" data-track-switch="">
      <button type="button" className="wz-sliver-toggle" data-on={on ? 'true' : 'false'} aria-pressed={on} onMouseDown={hold} onClick={press}>
        <span className="wz-sliver-toggle-label">{t('trackChanges')}</span>
        <span className="wz-sliver-toggle-switch" aria-hidden="true" />
      </button>
      {track && (
        <button type="button" className="wz-track-line" data-track-line="" onMouseDown={hold} onClick={() => window.dispatchEvent(new CustomEvent('wz-show-track'))}>
          <span>{since(t, track.at)}</span>
          <span className="wz-track-count">{t(changes.length === 1 ? 'trackChangesOne' : 'trackChangesMany').replace('{n}', changes.length.toLocaleString('en-US'))} <span aria-hidden="true">›</span></span>
        </button>
      )}
      {said === 'big' && <p className="wz-track-note" data-track-big="">{t('trackTooBig')}</p>}
      {said === 'off' && (
        <div className="wz-track-ask" data-track-ask="">
          <p>{t('trackOffAsk')}</p>
          <button type="button" data-track-off="" onMouseDown={hold} onClick={() => { setSaid(''); settle(entryId, (ps) => turnOff(ps)); }}>{t('trackTurnOff')}</button>
          <button type="button" data-track-keep="" onMouseDown={hold} onClick={() => setSaid('')}>{t('trackKeep')}</button>
        </div>
      )}
    </div>
  );
}

// what a row shows of a stretch: her words without her marks, a long one cut short by the sheet
const shown = (s: string): string => s.split('\n').map((l) => stripLine(l, { lists: true })).join(' ').replace(/\s+/g, ' ').trim().slice(0, 240);
const same = (a: Change, b: Change) => a.kind === b.kind && a.text === b.text && a.keptFrom === b.keptFrom && a.from === b.from;
const FOLD = 10;   // rows in a group before it folds: the ten nearest her caret
/** Every change put back, from the last to the first so that each keeps its place: one edit, one Undo. */
const putBack = (kept: string, now: string, list: readonly Change[]): string => [...list].sort((a, b) => b.from - a.from).reduce((text, c) => giveBack(kept, text, c), now);

export function TrackList({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const tracked = useTracked(entryId);
  const { changes, again } = useChanges(entryId, open);
  const [asking, setAsking] = useState(false);
  const [all, setAll] = useState<{ out: boolean; added: boolean }>({ out: false, added: false });
  useEffect(() => { setAsking(false); setAll({ out: false, added: false }); }, [entryId]);
  const track = tracked ? trackOf(entryId) : null;
  if (!track) return null;

  /** the change as it is this moment: she may have typed since the list was drawn */
  const current = (c: Change) => { const kept = trackOf(entryId)?.words, now = wordsNow(entryId); const found = kept === undefined ? undefined : changesOf(kept, now).find((x) => same(x, c)); return found ? { kept: kept!, now, c: found } : null; };
  const keep = (words: string) => settle(entryId, (ps) => turnOn(ps, words, today()));
  const write = (text: string, caret: number) => { window.dispatchEvent(new CustomEvent('wz-track-write', { detail: { id: entryId, text, caret } })); window.setTimeout(again, 0); };
  const take = (c: Change) => { const at = current(c); if (at) keep(accept(at.kept, at.now, at.c)); again(); };
  const back = (c: Change) => { const at = current(c); if (at) write(giveBack(at.kept, at.now, at.c), at.c.from + (at.c.keptTo - at.c.keptFrom)); else again(); };
  const backAll = (out: boolean) => { const kept = trackOf(entryId)?.words; if (kept === undefined) return; const now = wordsNow(entryId), list = changesOf(kept, now).filter((c) => (c.kind !== 'added') === out); if (list.length) write(putBack(kept, now, list), Math.min(...list.map((c) => c.from))); };
  const show = (c: Change) => {
    const el = editorNow(), range = el ? rangeFromPlainOffsets(el, c.from, Math.max(c.to, c.from + 1)) : null;
    if (!range) return;
    (range.startContainer.parentElement as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
    lightGreen([range], []);
    window.setTimeout(unlightGreen, 2200);
  };
  const row = (c: Change) => (
    <li key={`${c.kind} ${c.keptFrom} ${c.from}`} className="wz-marks-row wz-track-row" data-track-row={c.kind}>
      <button type="button" className="wz-marks-go" onMouseDown={hold} onClick={() => show(c)}>
        <span className="wz-marks-words">{shown(c.text)}</span>
        {c.kind === 'changed' && <span className="wz-track-now" data-track-now="">{t('trackNow').replace('{w}', shown(c.now ?? ''))}</span>}
      </button>
      <span className="wz-track-acts">
        <button type="button" className="wz-track-act drawn-btn" data-track-back="" onMouseDown={hold} onClick={() => back(c)}>{t(c.kind === 'added' ? 'trackTakeOut' : 'trackGiveBack')}</button>
        <button type="button" className="wz-track-act drawn-btn" data-track-accept="" onMouseDown={hold} onClick={() => take(c)}>{t('trackAccept')}</button>
      </span>
    </li>
  );
  const caret = (() => { const el = editorNow(); return (el ? getSelectionOffsets(el)?.start : null) ?? 0; })();
  const group = (side: 'out' | 'added', list: Change[]) => {
    if (!list.length) return null;
    const near = all[side] || list.length <= FOLD ? list : [...list].sort((a, b) => Math.abs(a.from - caret) - Math.abs(b.from - caret)).slice(0, FOLD).sort((a, b) => a.from - b.from);
    return (
      <>
        <div className="wz-track-group" data-track-group={side}>
          <span><span className="wz-track-sign" aria-hidden="true">{side === 'out' ? '▲' : '⌜⌟'}</span> {t(side === 'out' ? 'trackTakenOut' : 'trackAdded')} {list.length}</span>
          <button type="button" className="wz-track-every" data-track-every={side} onMouseDown={hold} onClick={() => backAll(side === 'out')}>{t(side === 'out' ? 'trackGiveBackAll' : 'trackTakeOutAll')}</button>
        </div>
        <ul className="wz-marks-rows">{near.map(row)}</ul>
        {near.length < list.length && <button type="button" className="wz-track-every" data-track-show={side} onMouseDown={hold} onClick={() => setAll((a) => ({ ...a, [side]: true }))}>{t('trackShowAll').replace('{n}', String(list.length))}</button>}
      </>
    );
  };
  return (
    <div className="wz-marks wz-track" data-track="" data-drawn="">
      <div className="wz-marks-head">
        <span className="wz-marks-title">{t('trackChanges')} {changes.length || ''}</span>
        {changes.length > 0 && <button type="button" className="wz-track-act wz-track-all drawn-btn" data-track-all="" onMouseDown={hold} onClick={() => setAsking(true)}>{t('trackAcceptAll')}</button>}
      </div>
      <div className="wz-track-since" data-track-since="">{since(t, track.at)}</div>
      {asking && (
        <div className="wz-track-ask" data-track-ask="">
          <p>{t('trackAcceptAllAsk').replace('{n}', String(changes.length))}</p>
          <button type="button" data-track-all-yes="" onMouseDown={hold} onClick={() => { setAsking(false); keep(wordsNow(entryId)); again(); }}>{t('trackAcceptAll')}</button>
          <button type="button" data-track-keep="" onMouseDown={hold} onClick={() => setAsking(false)}>{t('trackKeep')}</button>
        </div>
      )}
      {changes.length === 0 && <p className="wz-marks-note" data-track-none="">{t('trackNone')}</p>}
      {group('out', changes.filter((c) => c.kind !== 'added'))}
      {group('added', changes.filter((c) => c.kind === 'added'))}
    </div>
  );
}
