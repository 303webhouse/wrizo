// SET A GOAL, AS ONE SENTENCE (Fable, Dec 30): "Write 50,000 words in The Salt Road by June 1", or "Write on 3 days a week". Only what she sets is kept (goals.ts).
import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import type { NewGoal } from './goals';
import { dayOf } from './record';

export function GoalMaker({ projects, onSet, onClose }: { projects: readonly { id: string; name: string }[]; onSet: (g: NewGoal) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [kind, setKind] = useState<'words' | 'habit'>('words'), [n, setN] = useState('50,000'), [project, setProject] = useState(''), [by, setBy] = useState(''), [days, setDays] = useState(3), first = useRef<HTMLInputElement>(null);
  useEffect(() => { first.current?.focus(); first.current?.select(); }, [kind]);
  const many = Number(n.replace(/[^\d]/g, '')), good = kind === 'habit' || (many >= 1 && many <= 100000000), tomorrow = dayOf(Date.now() + 86400000);
  const set = (): void => { if (good) onSet(kind === 'habit' ? { kind, days } : { kind, n: many, ...(project ? { project } : {}), ...(by ? { by } : {}) }); };
  return (
    <form className="wz-you-maker" data-you-maker="" onSubmit={(e) => { e.preventDefault(); set(); }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div className="wz-you-kinds" role="radiogroup" aria-label={t('youGoal')}>{(['words', 'habit'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} data-you-kind={k} onClick={() => setKind(k)}>{t(k === 'words' ? 'youKindWords' : 'youKindHabit')}</button>)}</div>
      {kind === 'words' ? (
        <div className="wz-you-fields">
          <label><span>{t('youMakeWords')}</span><input ref={first} data-you-n="" inputMode="numeric" value={n} onChange={(e) => { const d = e.target.value.replace(/[^\d]/g, '').slice(0, 9); setN(d ? Number(d).toLocaleString('en-US') : ''); }} /></label>
          <label><span>{t('youMakeIn')}</span><select data-you-project="" value={project} onChange={(e) => setProject(e.target.value)}><option value="">{t('youMakeAll')}</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label><span>{t('youMakeBy')}</span><input type="date" data-you-by="" min={tomorrow} value={by} onChange={(e) => setBy(e.target.value)} /></label>
        </div>
      ) : (
        <div className="wz-you-fields"><div className="wz-you-days" role="radiogroup" aria-label={t('youMakeDays')}><span>{t('youMakeDays')}</span>{[1, 2, 3, 4, 5, 6, 7].map((d) => <button key={d} type="button" role="radio" aria-checked={days === d} data-you-days={d} onClick={() => setDays(d)}>{d}</button>)}</div></div>
      )}
      <div className="wz-you-acts"><button type="button" onClick={onClose}>{t('youCancel')}</button><button type="submit" className="is-do" data-you-set="" disabled={!good}>{t('youSet')}</button></div>
    </form>
  );
}
