import type { EventShown } from '../store/worldTimeline';

// HER TIMELINE ON HER PAGE (FIX; Fable, Dec 24; the brief's pictures 07 and 08): her line at its head, then the events she let in - each When at the left of a rail with its dot, neighbours with one When under
// it once, then the event's first line and, where she pressed Words, the rest of her Card's words. Nothing shows where an event was left out. Read only, drawn inside components/BuiltList.tsx.
export function TimelineBody({ head, rows }: { head: string; rows: readonly EventShown[] }) {
  return (
    <>
      {head && <div className="wz-tl-head" data-tl-head="">{head}</div>}
      {rows.map((r, i) => {
        const when = r.when && r.when !== rows[i - 1]?.when ? r.when : '';
        return (
          <div key={r.card} className="wz-tl-row" data-tl-row="">
            <div className="wz-tl-when" data-tl-when="">{when}</div>
            <div className={when ? 'wz-tl-rail is-mark' : 'wz-tl-rail'} aria-hidden="true" />
            <div className="wz-tl-what">
              <div className="wz-tl-line" data-tl-line="">{r.line}</div>
              {r.words && <div className="wz-tl-words" data-tl-words="">{r.words}</div>}
            </div>
          </div>
        );
      })}
    </>
  );
}
