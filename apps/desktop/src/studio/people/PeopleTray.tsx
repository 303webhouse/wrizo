// SILHOUETTES: THE TRAY'S FIFTH TOOL (INK, Dec 23; silhouettes brief, section 3; plain looks until the Wrizors' pictures stand for it). Fetched by studio/dice/studioDice.tsx on the first press of the tool and not before: a Page loads none of it.
// A sheet of twelve on one ground line. Pointing at one (the pointer, or the arrows in the sheet) lets the open Card's Portrait try her on (tried.ts); pressing one (or Enter) makes her the one, with a brass bar under her feet and her parts' small pictures,
// each with a padlock. A part's picture opens every shape of that part on her. Worlds narrow what is thrown. Nothing is saved, sent or written to a Page here, no AI is called, and a shape's name is never drawn (it is for a screen reader only).
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { quiet, reduce, shown, trayStart, triedOf, options, type TrayAction, type TrayState } from './tray';
import { KINDS, WORLDS, type Kind, type Person } from './throw';
import { SHAPES } from './shapes';
import { PALETTES } from './palettes';
import { setNameOf, setsFor, worldsOf } from './colours';
import { say } from './draw';
import { tryOn } from './tried';
import { hit, KIND_WORD, sheetInner, sheetOf, thumbSvg, visibleKinds, WORLD_WORD } from './view';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const Lock = ({ shut }: { shut: boolean }) => (
  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7.5" rx="1" fill={shut ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" />
    <path d={shut ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V5a2.5 2.5 0 0 1 5 0'} fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const Back = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 3.5 2.5 7.5l4 4M3 7.5h6.5a4 4 0 0 1 0 8H8" transform="translate(0 -1.5)" /></svg>
);
const nameOf = (kind: Kind, id: string): string => {
  if (id === 'none') return '';
  const rec = (kind === 'build' ? SHAPES.builds : SHAPES[({ face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' } as const)[kind as Exclude<Kind, 'build'>]]) as Record<string, { name: string }>;
  return rec[id]?.name ?? '';
};
/** a small picture drawn once per person and part: the svg is made by the engine from our own shapes, never from her words */
const Pic = ({ p, kind, id }: { p: Person; kind: Kind; id: string }) => <span className="wz-ppl-pic" dangerouslySetInnerHTML={{ __html: thumbSvg(p, kind, id) }} />;

/** `from` is a state to begin in (the checks draw the tray as it stands once she has pressed one); the app gives none: the tray opens with a throw of twelve */
export default function PeopleTray({ t, active, onShut, from }: { t: (term: DeskTermId) => string; active: boolean; onShut: () => void; from?: TrayState }) {
  const [s, setS] = useState<TrayState>(() => from ?? trayStart(Math.floor(Math.random() * 0x100000000)));
  const act = (a: TrayAction) => setS((cur) => reduce(cur, a));
  const people = useMemo(() => shown(s), [s.line, s.colour]);
  const at = useMemo(() => sheetOf(people), [people]);
  const inner = useMemo(() => sheetInner(people, at, s.chosen, s.pointed), [people, at, s.chosen, s.pointed]);
  const chosen = s.chosen !== null ? people[s.chosen] ?? null : null;
  const sheet = useRef<HTMLDivElement>(null);

  // the open Card's Portrait tries on whoever is pointed at, while the tool is the one in front and the tray is open
  const tried = triedOf(s);
  useEffect(() => { tryOn(active ? tried : null); }, [active, tried]);
  useEffect(() => () => tryOn(null), []);

  const whereOf = (e: { clientX: number }): number | null => {
    const svg = sheet.current?.querySelector('svg'); if (!svg) return null;
    const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    if (!r.width) return null;
    const scale = Math.min(r.width / vb.width, r.height / vb.height), used = vb.width * scale, left = r.left + (r.width - used) / 2;      // the sheet is fitted: one scale, centred
    return hit(at.from, at.to, (e.clientX - left) / scale + vb.x);
  };
  const onKeys = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (by) { e.preventDefault(); e.stopPropagation(); act({ t: 'arrow', by }); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); e.stopPropagation(); act({ t: 'point', i: e.key === 'Home' ? 0 : s.line.length - 1 }); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); act({ t: 'enter' }); }
  };

  const locked = KINDS.filter((k) => s.locks[k] !== undefined);
  const kinds = chosen ? visibleKinds(chosen, locked) : [];
  const worldsNow = s.worlds || null;
  const opened = chosen && s.opened ? s.opened : null;
  const choices = useMemo(() => (opened && chosen ? options(s.line[s.chosen as number], opened, worldsNow) : []), [opened, s.chosen, s.line, worldsNow]);
  const sets = chosen ? setsFor(PALETTES, worldsOf(s.line[s.chosen as number], s.worlds || null)) : [];
  const word = (k: Kind) => t(KIND_WORD[k]);

  return (<>
    <div className="wz-dice-body wz-ppl" data-dice-view="people" hidden={!active}>
      <div className="wz-ppl-sheetbox">
        <div ref={sheet} className="wz-ppl-sheet" data-ppl-sheet="" role="listbox" aria-label={t('diceSilSheet')} tabIndex={0} aria-activedescendant={s.pointed !== null ? `wz-ppl-p${s.pointed}` : undefined}
          onKeyDown={onKeys} onBlur={() => act({ t: 'point', i: null })}
          onPointerMove={(e) => act({ t: 'point', i: whereOf(e) })} onPointerLeave={() => act({ t: 'point', i: null })}
          onClick={(e) => { const i = whereOf(e); if (i !== null) act({ t: 'press', i }); }}>
          <svg key={s.count} className="wz-ppl-line" viewBox={at.box} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: inner }} />
          {s.line.map((p, i) => <span key={i} id={`wz-ppl-p${i}`} role="option" aria-selected={s.chosen === i} className="wz-ppl-sr">{say(p)}</span>)}
          <span className="wz-dice-tag wz-ppl-tag" data-ppl-rolled="">{t('diceRolled')}</span>
        </div>
      </div>

      {opened && chosen && (
        <div className="wz-ppl-shapes" data-ppl-shapes={opened} role="group" aria-label={word(opened)}>
          {choices.map((id) => {
            const cur = s.line[s.chosen as number][opened] === id;
            return (
              <button key={id} type="button" className="wz-ppl-shape" data-ppl-shape={id} aria-pressed={cur} aria-label={id === 'none' ? t('diceSilNone') : nameOf(opened, id)} onMouseDown={holdFocus} onClick={() => act({ t: 'pick', kind: opened, id })}>
                {id === 'none' ? <span className="wz-ppl-none">{t('diceSilNone')}</span> : <Pic p={{ ...people[s.chosen as number], [opened]: id }} kind={opened} id={`q-${id}`} />}
              </button>
            );
          })}
        </div>
      )}

      <div className="wz-ppl-row">
        <div className="wz-ppl-worlds" role="group" aria-label={t('diceSilWorlds')}>
          {[...WORLDS].map((w) => (
            <button key={w} type="button" className="wz-ppl-world" data-ppl-world={w} aria-pressed={s.worlds.includes(w)} onMouseDown={holdFocus} onClick={() => act({ t: 'world', letter: w })}>{t(WORLD_WORD[w])}</button>
          ))}
        </div>
        {s.released.length > 0 && <span className="wz-dice-note wz-ppl-letgo" data-ppl-letgo="">{t('diceSilLetGo').replace('{parts}', s.released.map(word).join(', '))}</span>}
      </div>

      <div className="wz-ppl-row wz-ppl-row-parts">
        {chosen && kinds.map((k) => {
          const shut = s.locks[k] !== undefined;
          return (
            <span key={k} className="wz-ppl-part" data-ppl-part={k}>
              <button type="button" className="wz-ppl-partpic" aria-pressed={s.opened === k} aria-label={t('diceSilSeeAll').replace('{part}', word(k))} onMouseDown={holdFocus} onClick={() => act({ t: 'open', kind: k })}>
                {chosen[k] === 'none' ? <span className="wz-ppl-none">{t('diceSilNone')}</span> : <Pic p={chosen} kind={k} id={`k-${k}`} />}
              </button>
              <button type="button" className="wz-dice-lock" data-ppl-lock={k} aria-pressed={shut} aria-label={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${word(k)}`} onMouseDown={holdFocus} onClick={() => act({ t: 'lock', kind: k })}><Lock shut={shut} /></button>
            </span>
          );
        })}
        <button type="button" className="wz-ppl-ink" data-ppl-ink="" aria-pressed={s.colour} onMouseDown={holdFocus} onClick={() => act({ t: 'ink' })}>{t(s.colour ? 'diceSilBlack' : 'diceSilColor')}</button>
      </div>

      {s.colour && chosen && (
        <div className="wz-ppl-row wz-ppl-paints" data-ppl-paints="">
          <span className="wz-ppl-swatches" role="group" aria-label={t('diceSilColors')}>
            {sets.map((q) => (
              <button key={q.name} type="button" className="wz-ppl-sw" data-ppl-set={q.name} aria-pressed={setNameOf(chosen, PALETTES) === q.name} aria-label={q.name} style={{ background: `linear-gradient(135deg, ${q.main} 50%, ${q.second} 50%)` }} onMouseDown={holdFocus} onClick={() => act({ t: 'paint', press: { set: PALETTES.sets.indexOf(q) } })} />
            ))}
          </span>
          <span className="wz-ppl-swatches" role="group" aria-label={t('diceSilSkin')}>
            {[...PALETTES.skin, ...(SHAPES.faces[chosen.face]?.beast ? PALETTES.beings : [])].map((c, i) => (
              <button key={c + i} type="button" className="wz-ppl-sw" data-ppl-skin={c} aria-pressed={chosen.colours?.skin === c} aria-label={`${t('diceSilSkin')} ${i + 1}`} style={{ background: c }} onMouseDown={holdFocus} onClick={() => act({ t: 'paint', press: { skin: c } })} />
            ))}
          </span>
          <span className="wz-ppl-swatches" role="group" aria-label={t('diceSilHairColor')}>
            {PALETTES.hair.map((c, i) => (
              <button key={c + i} type="button" className="wz-ppl-sw" data-ppl-hair={c} aria-pressed={chosen.colours?.hair === c} aria-label={`${t('diceSilHairColor')} ${i + 1}`} style={{ background: c }} onMouseDown={holdFocus} onClick={() => act({ t: 'paint', press: { hair: c } })} />
            ))}
          </span>
        </div>
      )}
    </div>

    <div className="wz-dice-end wz-ppl-end" hidden={!active}>
      <button type="button" className="wz-dice-shut" aria-label={t('diceClose')} title={t('diceClose')} onClick={onShut}>{'×'}</button>
      <button type="button" className="wz-ppl-back" data-ppl-back="" disabled={!s.before.length} aria-label={t('diceSilBefore')} title={t('diceSilBefore')} onMouseDown={holdFocus} onClick={() => act({ t: 'back' })}><Back /></button>
      <button type="button" className="wz-dice-go" data-ppl-roll="" disabled={quiet(s)} onMouseDown={holdFocus} onClick={() => act({ t: 'roll' })}><span>{t('diceAgain')}</span></button>
    </div>
  </>);
}
