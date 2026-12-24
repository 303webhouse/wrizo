// TRACK CHANGES, STEP 1: THE SWITCH AND THE LIST (TRUST; Nick's yes, Dec 24, 1:54 pm; the plan: reports/TRUST-track-changes-plan-dec24.md). The switch stands in the Text tab; the list in Feedback under her
// Comments, two groups, Taken Out and Added (a stretch typed over is one change and stands with what was taken out). Her words are the words: a kept copy is compared with them (store/track.ts), and only
// while the list is on screen, at her pause; nothing runs on a key. Give Back and Take Out are ordinary edits of her Page, through the editor (Ctrl+Z takes them back). No AI; nothing is sent.
import { useEffect, useMemo, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { rangeFromPlainOffsets } from '../store/caretOffset';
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
const trackOf = (id: string) => readTrack(getJournalEntry(id)?.pageSettings);
const settle = (id: string, make: (ps: PageSettings, words: string) => PageSettings): void => {
  const e = getJournalEntry(id);
  if (!e) return;
  const words = wordsNow(id);
  patchJournalEntry(id, words, { pageSettings: make({ ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings }, words) });
};
const useTracked = (id: string): string => useSyncExternalStore(subscribe, () => { const t = trackOf(id); return t ? `${t.at} ${t.words.length}` : ''; });

export function TrackSwitch({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const on = !!useTracked(entryId);
  const [said, setSaid] = useState<'' | 'off' | 'big'>('');
  useEffect(() => { setSaid(''); }, [entryId]);
  const press = () => {
    if (on) { setSaid('off'); return; }
    if (wordsNow(entryId).length > TRACK_MAX) { setSaid('big'); return; }
    setSaid('');
    settle(entryId, (ps, words) => turnOn(ps, words, today()));
  };
  return (
    <div className="wz-sliver-section wz-track-switch" data-track-switch="">
      <button type="button" className="wz-sliver-toggle" data-on={on ? 'true' : 'false'} aria-pressed={on} onMouseDown={hold} onClick={press}>
        <span className="wz-sliver-toggle-label">{t('trackChanges')}</span>
        <span className="wz-sliver-toggle-switch" aria-hidden="true" />
      </button>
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

export function TrackList({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const tracked = useTracked(entryId);
  const [pause, setPause] = useState(0);
  const [asking, setAsking] = useState(false);
  useEffect(() => { setAsking(false); }, [entryId]);
  // compared again when she stops, and only while the list is on screen
  useEffect(() => {
    if (!tracked || !open) return undefined;
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(() => setPause((n) => n + 1), 900); };
    document.addEventListener('input', later, true);
    later();
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); };
  }, [!!tracked, open, entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const changes = useMemo(() => { const track = tracked && open ? trackOf(entryId) : null; return track ? changesOf(track.words, wordsNow(entryId)) : []; }, [tracked, open, pause, entryId]);
  const track = tracked ? trackOf(entryId) : null;
  if (!track) return null;

  /** the change as it is this moment: she may have typed since the list was drawn */
  const current = (c: Change) => { const kept = trackOf(entryId)?.words, now = wordsNow(entryId); const found = kept === undefined ? undefined : changesOf(kept, now).find((x) => same(x, c)); return found ? { kept: kept!, now, c: found } : null; };
  const keep = (words: string) => settle(entryId, (ps) => turnOn(ps, words, today()));
  const take = (c: Change) => { const at = current(c); if (at) keep(accept(at.kept, at.now, at.c)); setPause((n) => n + 1); };
  const back = (c: Change) => {
    const at = current(c);
    if (at) window.dispatchEvent(new CustomEvent('wz-track-write', { detail: { id: entryId, text: giveBack(at.kept, at.now, at.c), caret: at.c.from + (at.c.keptTo - at.c.keptFrom) } }));
    window.setTimeout(() => setPause((n) => n + 1), 0);
  };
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
        {c.kind === 'changed' && <span className="wz-track-now" data-track-now="">{shown(c.now ?? '')}</span>}
      </button>
      <button type="button" className="wz-track-act drawn-btn" data-track-accept="" onMouseDown={hold} onClick={() => take(c)}>{t('trackAccept')}</button>
      <button type="button" className="wz-track-act drawn-btn" data-track-back="" onMouseDown={hold} onClick={() => back(c)}>{t(c.kind === 'added' ? 'trackTakeOut' : 'trackGiveBack')}</button>
    </li>
  );
  const group = (head: 'trackTakenOut' | 'trackAdded', list: Change[]) => list.length > 0 && (
    <>
      <div className="wz-track-group" data-track-group={head === 'trackAdded' ? 'added' : 'out'}>{t(head)} {list.length}</div>
      <ul className="wz-marks-rows">{list.map(row)}</ul>
    </>
  );
  return (
    <div className="wz-marks wz-track" data-track="" data-drawn="">
      <div className="wz-marks-head">
        <span className="wz-marks-title">{t('trackChanges')}</span>
        <span className="wz-track-since" data-track-since="">{t('trackSince').replace('{d}', dayInWords(track.at))}</span>
      </div>
      {changes.length === 0 && <p className="wz-marks-note" data-track-none="">{t('trackNone')}</p>}
      {group('trackTakenOut', changes.filter((c) => c.kind !== 'added'))}
      {group('trackAdded', changes.filter((c) => c.kind === 'added'))}
      {changes.length > 1 && !asking && <button type="button" className="wz-track-act drawn-btn" data-track-all="" onMouseDown={hold} onClick={() => setAsking(true)}>{t('trackAcceptAll')}</button>}
      {asking && (
        <div className="wz-track-ask" data-track-ask="">
          <p>{t('trackAcceptAllAsk')}</p>
          <button type="button" data-track-all-yes="" onMouseDown={hold} onClick={() => { setAsking(false); keep(wordsNow(entryId)); setPause((n) => n + 1); }}>{t('trackAcceptAll')}</button>
          <button type="button" data-track-keep="" onMouseDown={hold} onClick={() => setAsking(false)}>{t('trackKeep')}</button>
        </div>
      )}
    </div>
  );
}
