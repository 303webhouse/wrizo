// BEFORE YOU EXPORT, IN THE WINDOW (the Wrizors' export-07 and 08): the Back menu tab's own rules (beforeExportRules.ts), each line a count she can press to go to it.
// It reads; it never writes. A stopped export says why here, and the window's one button becomes the fix. Her world has one line (picture 12; exportWorld.ts): each count in it is its own press.
import { Fragment, useState } from 'react';
import { leftOut, type Held, type Leaves } from './leftOut';
import { useDeskLexicon } from '../store/deskLexicon';
import type { DeskTermId } from '../store/lexicon/terms';
import type { BxResult } from './beforeExportRules';
import type { FromWorld, WorldCount } from './exportWorld';
import { TickIcon } from './exportArt';

interface Line { key: 'planRows' | 'emptyParts' | 'sources'; n: number; words: DeskTermId; press?: () => void }

/** NO FILE WITHOUT HER WORDS, in one window (reorg/leftOut.ts): each way out shows what its file says before saving it, and a ticked Section that gave it none of its words is named here while nothing
 *  is written; the same press again writes it. `state` says how the file stands (the way, the ticks, how it is set), `kind` which press: Export, Print, a Copy. */
export function useLeftOut() {
  const [told, setTold] = useState<{ state: string; kind: string; held: Held[]; written: boolean } | null>(null);
  return {
    told: (state: string) => (told?.state === state ? told : null),
    gate: (state: string, kind: string, held: () => Held[]) => {
      const knows = told?.state === state && told.kind === kind, g = { stopped: false, leaves: undefined as unknown as Leaves };
      g.leaves = (file) => {
        if (knows) { setTold((was) => was && { ...was, written: true }); return true; }
        const out = leftOut(held(), file);
        if (!out.length) return true;
        g.stopped = true; setTold({ state, kind, held: out, written: false }); return false;
      };
      return g;
    },
  };
}

/** "From Your World: 6 People, 4 Places, 4 Events. 1 Card Has Changed. Map as It Stands Today.", each a press of its own: the window's words, and the Back menu's (BeforeExport.tsx). */
export function WorldSentence({ world, onWorld }: { world: FromWorld; onWorld?: (sectionId: string) => void }) {
  const { t } = useDeskLexicon();
  const counted = (k: WorldCount, one: DeskTermId, more: DeskTermId) => (
    <button type="button" data-bx-world={k} onClick={() => onWorld?.(world.at[k]!)}>{t(world[k] === 1 ? one : more).replace('{n}', world[k].toLocaleString('en-US'))}</button>
  );
  const listed = ([['people', 'worldPeopleOne', 'worldPeopleMany'], ['places', 'worldPlacesOne', 'worldPlacesMany'], ['words', 'worldWordsOne', 'worldWordsMany'], ['events', 'worldEventsOne', 'worldEventsMany']] as const).filter(([k]) => world[k] > 0);
  return (
    <>
      <b>{t('worldFrom')}:</b>{' '}
      {listed.map(([k, one, more], i) => <Fragment key={k}>{counted(k, one, more)}{i < listed.length - 1 ? ', ' : '.'}</Fragment>)}
      {world.changed > 0 && <>{' '}{counted('changed', 'exportBxCardOne', 'exportBxCardMany')}.</>}
      {world.map > 0 && <>{' '}<button type="button" data-bx-world="map" onClick={() => onWorld?.(world.at.map!)}>{t('worldMapToday')}</button>.</>}
    </>
  );
}

export function ExportBefore({ r, many, rows, world, left, onLeft, behind, behindFront, noTitle, noTitlePage, onPlan, onPart, onSources, onWorld }: { r: BxResult; many: boolean; /** nothing gives the file a title: the press goes to the field that names the Page */ noTitle?: () => void; /** a screenplay with no Title Page (Fable, Dec 27, 5:30): the press adds one and goes to it */ noTitlePage?: () => void; /** what a manuscript leaves behind by its own rule (submissionOut.ts staysBehind), and whether it is all front matter */ behind?: readonly Held[]; behindFront?: boolean; /** the Sections a file was held back for (useLeftOut), and the press that goes to one */ left?: { held: Held[]; written: boolean } | null; onLeft?: (id: string) => void; /** the Plan's rows by name, listed here when the drawer cannot open */ rows: string[] | null; /** what comes from her World; absent or null: nothing (a screenplay has none) */ world?: FromWorld | null; onPlan: () => void; onPart: (id: string) => void; onSources: () => void; onWorld?: (sectionId: string) => void }) {
  const { t } = useDeskLexicon();
  if (r.blocked) {
    return (
      <section className="wz-export-before wz-export-bx is-stopped" data-export-before="">
        <div className="wz-export-bx-head"><span>{t('exportBxHead')}</span></div>
        <p className="wz-export-bx-block" role="status">{t('exportStop')}</p>
      </section>
    );
  }
  const lines: Line[] = r.notes.map((n): Line => (n.kind === 'planRows'
    ? { key: 'planRows', n: n.count, words: n.count === 1 ? 'exportBxPlanOne' : 'exportBxPlanMany', press: onPlan }
    // a Page of one Section has no list to go to, so its line is said and not pressed
    : { key: 'emptyParts', n: n.count, words: n.count === 1 ? 'exportBxEmptyOne' : 'exportBxEmptyMany', press: many ? () => onPart(n.partIds[0]) : undefined }));
  if (r.attached > 0) lines.push({ key: 'sources', n: r.attached, words: r.attached === 1 ? 'exportBxSourceOne' : 'exportBxSourceMany', press: onSources });
  const kept = behind?.length ? behind.map((h) => h.name) : null;
  if (lines.length === 0 && !world && !left && !kept && !noTitle && !noTitlePage) {
    return <p className="wz-export-before wz-export-before--clear" data-export-before=""><TickIcon />{t('exportNothingFlag')}</p>;
  }
  const body = (l: Line) => <><b>{l.n}</b><span>{t(l.words)}</span></>;
  return (
    <section className="wz-export-before wz-export-bx" data-export-before="" aria-label={t('exportFlags').replace('{n}', String(lines.length + (left ? 1 : 0) + (kept ? 1 : 0) + (noTitle ? 1 : 0) + (noTitlePage ? 1 : 0)))}>
      <div className="wz-export-bx-head"><span>{t('exportBxHead')}</span><span>{t(left && !left.written ? 'exportBxHeld' : 'exportBxNothingStops')}</span></div>
      {left && (() => {
        const said = <span><b>{left.held.map((h) => h.name).join(', ')}</b> {t('exportBxLeftOut')}</span>;
        return onLeft ? <button type="button" data-bx-line="leftOut" onClick={() => onLeft(left.held[0].id)}>{said}<i aria-hidden="true">›</i></button> : <p data-bx-line="leftOut" role="status">{said}</p>;
      })()}
      {noTitle && <button type="button" data-bx-line="noTitle" onClick={noTitle}><span>{t('exportBxNoTitle')}</span><i aria-hidden="true">›</i></button>}
      {noTitlePage && <button type="button" data-bx-line="noTitlePage" onClick={noTitlePage}><span>{t('exportBxNoTitlePage')}</span><em className="wz-export-bx-add">{t('exportBxAddOne')}</em></button>}
      {kept && <p data-bx-line="behind"><span>{/^(about|the|a|an)\b/i.test(kept[0]!) ? '' : `${t('exportBxThe')} `}<b>{kept.length > 1 ? `${kept.slice(0, -1).join(', ')} ${t('exportBxAnd')} ${kept[kept.length - 1]}` : kept[0]}</b> {t(behindFront ? (kept.length > 1 ? 'exportBxStay' : 'exportBxStays') : kept.length > 1 ? 'exportBxStayOut' : 'exportBxStaysOut')}</span></p>}
      {lines.map((l) => (l.press
        ? <button key={l.key} type="button" data-bx-line={l.key} aria-expanded={l.key === 'planRows' && rows ? true : undefined} onClick={l.press}>{body(l)}<i aria-hidden="true">›</i></button>
        : <p key={l.key} data-bx-line={l.key}>{body(l)}</p>))}
      {rows && <ul data-bx-rows="">{rows.map((title, i) => <li key={i}>{title}</li>)}</ul>}
      {world && <p className="wz-export-bx-world" data-bx-line="world"><WorldSentence world={world} onWorld={onWorld} /></p>}
    </section>
  );
}
