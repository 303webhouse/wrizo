// THE NAMES TAB, AS FACES (MOBILE-B, Dec 25; the build brief's piece C, frame "2 Names in Arbor"). Whoever is in this Section stands at the top, large and
// in color, with how many of its lines name them; the rest wait small and gray; a person with no Portrait is a plain figure. Places are rows. A number
// shows only above zero. A story (../StoryNamesTab.tsx) and a script (../ScriptNamesTab.tsx) both draw with this; what a press does is theirs.
import { useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useFileUrl } from '../../store/useFileUrl';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { openContextMenu, type ContextMenuItem } from '../../store/contextMenu';
import { forge, forgeLine, readSamples, type ForgeLine } from '../../studio/dice/nameForge';
import { KeptFigure } from '../KeptFigure';

export interface CastFace {
  /** the Board their Card is on: how its cast is drawn */
  of?: string;
  key: string;
  name: string;
  /** how many lines of this Section name them (0: they wait below) */
  here: number;
  /** how many times in all (shown to a screen reader and the checks; a zero is never drawn) */
  count: number;
  picture?: string;
  kept?: unknown;
  onPress: () => void;
  onCount?: () => void;
  /** her own small marks: the next place, her Card, rename */
  marks?: ReactNode;
  extra?: ReactNode;
  /** the row a rename just made (57-script-elements.css marks it) */
  made?: boolean;
  /** the one right-click on this row (TRUST; Fable, Dec 25, 8:17 am) */
  menu?: () => ContextMenuItem[];
}

const holdFocus = (e: MouseEvent) => e.preventDefault();
// the paste wall stands in a name's box as it does in a Card's words: only her own ink goes in
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };

// a right-click, the menu key or Shift+F10 on a person's or a place's row says what that row does
const rowMenu = (p: CastFace) => (p.menu ? {
  onContextMenu: (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); openContextMenu(e.clientX, e.clientY, p.menu!(), p.name); },
  onKeyDown: (e: KeyboardEvent) => { if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return; e.preventDefault(); e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); openContextMenu(r.left, r.bottom, p.menu!(), p.name); },
} : {});

const Plain = () => (<svg className="wz-cast-plain" viewBox="0 0 60 80" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax meet"><circle cx="30" cy="30" r="11" /><path d="M12 80c0-23 7-35 18-35s18 12 18 35z" /></svg>);
const Pin = () => (<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M8 14.5s-4.5-4.600-4.500-8a4.500 4.500 0 0 1 9 0c0 3.400-4.500 8-4.500 8z" /><circle cx="8" cy="6.500" r="1.600" /></svg>);

function Portrait({ face, head = false }: { face: CastFace; head?: boolean }) {
  const url = useFileUrl(face.picture);
  return <span className="wz-cast-pic" aria-hidden="true">{url ? <img src={url} alt="" draggable={false} /> : <KeptFigure value={face.kept} of={face.of} head={head} fallback={<Plain />} />}</span>;
}

export function CastView({ people, places, elsewhere, onAdd, renames, renameBox }: {
  people: CastFace[]; places: CastFace[]; elsewhere: string;
  /** makes a person's Card by this name (her own word, typed or forged) */
  onAdd: (name: string) => void;
  /** Rename Everywhere: one press for each name */
  renames: { key: string; name: string; onPress: () => void }[];
  /** what a story asks under its names once one is picked: the new name */
  renameBox?: ReactNode;
}) {
  const { t } = useDeskLexicon();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [fold, setFold] = useState<'rename' | 'forge' | null>(null);
  const [sounds, setSounds] = useState('');
  const [forged, setForged] = useState<{ names: string[]; line: ForgeLine } | null>(null);
  const here = people.filter((p) => p.here > 0), rest = people.filter((p) => p.here === 0);
  const put = () => { if (!draft.trim()) return; onAdd(draft); setAdding(false); setDraft(''); };
  const boxKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); put(); }
    if (e.key === 'Escape') { e.stopPropagation(); setAdding(false); setDraft(''); }
  };
  const roll = () => { const read = readSamples(sounds); const out = forge(read.names, Math.random); setForged({ names: out.names, line: forgeLine(read, out) }); };
  const person = (p: CastFace, big: boolean) => (
    <li key={p.key} {...rowMenu(p)} className="wz-name-row wz-cast-one" data-name-row={p.name} data-mentions={p.count} data-made={p.made ? '' : undefined} data-here={big ? '' : undefined} data-quiet={p.count === 0 ? '' : undefined}>
      <button type="button" className="wz-name wz-cast-face" data-name="" onMouseDown={holdFocus} onClick={p.onPress}>
        <Portrait face={p} head={!big} />
        <span className="wz-cast-name">{p.name}</span>
      </button>
      {big && (p.onCount
        ? <button type="button" className="wz-cast-lines" data-said-mentions="" data-name-mentions={p.count} title={t('whereSaid')} onMouseDown={holdFocus} onClick={p.onCount}>{(p.here === 1 ? t('castLineHere') : t('castLinesHere')).replace('{n}', String(p.here))}</button>
        : <span className="wz-cast-lines" data-name-mentions={p.count}>{(p.here === 1 ? t('castLineHere') : t('castLinesHere')).replace('{n}', String(p.here))}</span>)}
      {p.marks && <span className="wz-name-marks wz-cast-marks">{p.marks}</span>}
      {p.extra}
    </li>
  );
  const plus = (
    <button type="button" className="wz-cast-add" data-cast-add="" aria-label={t('storyBibleAddPerson')} title={t('storyBibleAddPerson')} aria-expanded={adding} onMouseDown={holdFocus} onClick={() => { setAdding(!adding); setDraft(''); }}>+</button>
  );
  const box = adding && <input data-curls="" className="wz-cast-input" autoFocus aria-label={t('storyBibleAddPerson')} placeholder={t('storyBibleName')} value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} onKeyDown={boxKey} onPaste={wall} onDrop={wall} />;

  return (
    <>
      <section className="wz-cast-here" data-cast-here="" data-names-head={here.length ? 'characters' : undefined} data-blank={here.length === 0 ? '' : undefined}>
        {plus}
        {here.length > 0 ? <ul>{here.map((p) => person(p, true))}</ul>
          : people.length === 0 && <button type="button" className="wz-cast-blank" data-cast-blank="" aria-label={t('storyBibleAddPerson')} onMouseDown={holdFocus} onClick={() => setAdding(true)}><Plain /></button>}
        {box}
      </section>
      {rest.length > 0 && (
        <section className="wz-cast-rest" data-names-head="characters">
          <h4>{elsewhere}</h4>
          <ul>{rest.map((p) => person(p, false))}</ul>
        </section>
      )}
      {places.length > 0 && (
        <section className="wz-cast-places" data-names-head="locations">
          <h4>{t('castPlaces')}</h4>
          <ul>{places.map((p) => (
            <li key={p.key} {...rowMenu(p)} className="wz-name-row wz-cast-place" data-name-row={p.name} data-mentions={p.count} data-quiet={p.count === 0 ? '' : undefined}>
              <button type="button" className="wz-name" data-name="" onMouseDown={holdFocus} onClick={p.onPress}><Pin /><span>{p.name}</span></button>
              {p.marks && <span className="wz-name-marks wz-cast-marks">{p.marks}</span>}
              {p.count > 0 && (p.onCount
                ? <button type="button" className="wz-cast-num" data-said-mentions="" data-name-mentions={p.count} aria-label={t('whereSaid')} title={t('whereSaid')} onMouseDown={holdFocus} onClick={p.onCount}>{p.count}</button>
                : <span className="wz-cast-num" data-name-mentions={p.count}>{p.count}</span>)}
              {p.extra}
            </li>
          ))}</ul>
        </section>
      )}
      <div className="wz-cast-foot">
        {renames.length > 0 && <button type="button" className="wz-cast-row" data-cast-rename="" aria-expanded={fold === 'rename'} onMouseDown={holdFocus} onClick={() => setFold(fold === 'rename' ? null : 'rename')}><span>{t('scriptRename')}</span><span aria-hidden="true">{fold === 'rename' ? '⌄' : '›'}</span></button>}
        {(fold === 'rename' || !!renameBox) && <div className="wz-cast-fold">{renames.map((r) => <button key={r.key} type="button" className="wz-cast-chip" data-cast-rename-name={r.name} onMouseDown={holdFocus} onClick={r.onPress}>{r.name}</button>)}{renameBox}</div>}
        <button type="button" className="wz-cast-row" data-cast-forge="" aria-expanded={fold === 'forge'} onMouseDown={holdFocus} onClick={() => setFold(fold === 'forge' ? null : 'forge')}><span>{t('castForge')}</span><span aria-hidden="true">{fold === 'forge' ? '⌄' : '›'}</span></button>
        {fold === 'forge' && (
          <div className="wz-cast-fold" data-cast-forge-open="">
            <input className="wz-cast-input" aria-label={t('diceSounds')} placeholder={t('diceSounds')} value={sounds} maxLength={240} onChange={(e) => setSounds(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); roll(); } }} onPaste={wall} onDrop={wall} />
            <button type="button" className="wz-cast-chip" data-cast-roll="" disabled={!sounds.trim()} onMouseDown={holdFocus} onClick={roll}>{t(forged ? 'diceAgain' : 'diceRoll')}</button>
            {forged?.names.map((n) => <button key={n} type="button" className="wz-cast-chip" data-cast-forged="" onClick={() => { setDraft(n); setAdding(true); }}>{n}</button>)}
            {forged?.line && <p className="wz-cast-note">{forged.line === 'two' ? t('diceTwo') : forged.line === 'vowel' ? t('diceVowel') : t('diceFew').replace('{n}', String(forged.names.length))}</p>}
          </div>
        )}
      </div>
    </>
  );
}
