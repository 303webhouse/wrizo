// THE CIRCLE'S TALK (Nick, Dec 5: one running conversation, flat). It lies under the table with its last words showing; pressed, it rises over the table and all of it is there. Her own line goes in at the foot.
import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { called, put } from './days';
import { Mark } from './Mark';
import type { Circle } from './shapes';

export function Talk({ circle, short }: { circle: Circle; short: boolean }) {
  const { t } = useDeskLexicon(), [up, setUp] = useState(false), [line, setLine] = useState('');
  const list = useRef<HTMLOListElement | null>(null);
  const lines = circle.lines ?? [];
  useEffect(() => { const l = list.current; if (l) l.scrollTop = l.scrollHeight; }, [up, lines.length]);
  const shown = up ? lines : lines.slice(short ? -1 : -2), who = (id: string): string => circle.people.find((p) => p.id === id)?.name ?? '';
  return (
    <section className="wz-talk" data-up={up || undefined} aria-label={put(t('circTalkName'), { circle: circle.name })}>
      <button type="button" className="wz-circle-tool wz-talk-up" aria-expanded={up} aria-label={t(up ? 'circTalkDown' : 'circTalkUp')} title={t(up ? 'circTalkDown' : 'circTalkUp')} onClick={() => setUp((u) => !u)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={up ? 'M3.5 6l4.500 4.500L12.500 6' : 'M3.5 10l4.500-4.500L12.500 10'} /></svg></button>
      <ol ref={list}>
        {shown.map((l) => <li key={l.id}><Mark name={who(l.who)} you={l.you} /><p><b>{called(who(l.who))}</b><time>{l.at}</time>{up && <button type="button" className="wz-circle-more" aria-label={t('circReport')} title={t('circReport')}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 14V2.500h8l-2 3 2 3H4" /></svg></button>}<span>{l.text}</span></p></li>)}
      </ol>
      <form onSubmit={(e) => { e.preventDefault(); setLine(''); }}>
        <input value={line} maxLength={1000} placeholder={put(t('circSay'), { circle: circle.name })} aria-label={put(t('circSay'), { circle: circle.name })} onChange={(e) => setLine(e.target.value)} />
        <button type="submit" className="wz-circle-tool" disabled={!line.trim()} aria-label={t('circSayIt')} title={t('circSayIt')}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" /></svg></button>
      </form>
    </section>
  );
}
