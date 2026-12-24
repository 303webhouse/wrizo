// BEFORE YOU EXPORT, IN THE WINDOW (the Wrizors' export-07 and 08): the Back menu tab's own rules (beforeExportRules.ts), each line a count she can press to go to it.
// It reads; it never writes. A stopped export says why here, and the window's one button becomes the fix.
import { useDeskLexicon } from '../store/deskLexicon';
import type { DeskTermId } from '../store/lexicon/terms';
import type { BxResult } from './beforeExportRules';
import type { WorldGoing } from '../store/worldGoing';
import { TickIcon } from './exportArt';

/** "From Your World: 2 People. 1 Card Has Changed." (picture 12 of her world on her Page), the same words in the window and in the Back menu. */
export function WorldWords({ world }: { world: WorldGoing }) {
  const { t } = useDeskLexicon();
  const say = (words: string, n: number) => words.replace('{n}', String(n));
  return (
    <span className="wz-bx-world">
      <b>{t('exportBxWorld')}</b>{' '}{say(t(world.people === 1 ? 'worldPeopleOne' : 'worldPeopleMany'), world.people)}.
      {world.changed > 0 && <>{' '}<em>{say(t(world.changed === 1 ? 'exportBxChangedOne' : 'exportBxChangedMany'), world.changed)}</em></>}
    </span>
  );
}

interface Line { key: 'planRows' | 'emptyParts' | 'sources'; n: number; words: DeskTermId; press?: () => void }

export function ExportBefore({ r, many, rows, onPlan, onPart, onSources, onWorld }: { r: BxResult; many: boolean; /** the Plan's rows by name, listed here when the drawer cannot open */ rows: string[] | null; onPlan: () => void; onPart: (id: string) => void; onSources: () => void; /** to a world Section's own tools; absent where the menus are shut */ onWorld?: (section: string) => void }) {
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
  const world = r.world;
  if (lines.length === 0 && !world) {
    return <p className="wz-export-before wz-export-before--clear" data-export-before=""><TickIcon />{t('exportNothingFlag')}</p>;
  }
  const body = (l: Line) => <><b>{l.n}</b><span>{t(l.words)}</span></>;
  return (
    <section className="wz-export-before wz-export-bx" data-export-before="" aria-label={t('exportFlags').replace('{n}', String(lines.length + (world ? 1 : 0)))}>
      <div className="wz-export-bx-head"><span>{t('exportBxHead')}</span><span>{t('exportBxNothingStops')}</span></div>
      {lines.map((l) => (l.press
        ? <button key={l.key} type="button" data-bx-line={l.key} aria-expanded={l.key === 'planRows' && rows ? true : undefined} onClick={l.press}>{body(l)}<i aria-hidden="true">›</i></button>
        : <p key={l.key} data-bx-line={l.key}>{body(l)}</p>))}
      {rows && <ul data-bx-rows="">{rows.map((title, i) => <li key={i}>{title}</li>)}</ul>}
      {world && (onWorld
        ? <button type="button" data-bx-line="world" onClick={() => onWorld(world.section)}><WorldWords world={world} /><i aria-hidden="true">›</i></button>
        : <p data-bx-line="world"><WorldWords world={world} /></p>)}
    </section>
  );
}
