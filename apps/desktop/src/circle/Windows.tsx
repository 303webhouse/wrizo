// THE SIDE'S SMALL WINDOWS (Fable, Dec 30): coming in, starting a circle, sending a Page, leaving. One lit act each. Every one that shows her to anybody says who will see what, before she presses.
import { useState, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { put } from './days';
import type { Circle } from './shapes';

const DAYS = ['circSun', 'circMon', 'circTue', 'circWed', 'circThu', 'circFri', 'circSat'] as const;
function Window({ name, title, children, act, onAct, onClose, off, shut }: { name: string; title: string; children: ReactNode; act: string; onAct: () => void; onClose: () => void; off?: boolean; shut?: string }) {
  const { t } = useDeskLexicon();
  return (
    <form className="wz-circle-win" data-circle-win={name} role="dialog" aria-label={title} onSubmit={(e) => { e.preventDefault(); if (!off) onAct(); }}>
      <h2>{title}</h2>{children}
      <p className="wz-circle-win-acts"><button type="button" onClick={onClose}>{shut ?? t('circNotNow')}</button><button type="submit" className="is-do" disabled={off}>{act}</button></p>
    </form>
  );
}

export function Arrive({ onClose }: { onClose: () => void }) {
  const { t } = useDeskLexicon(), [name, setName] = useState('Mara Quay');
  return (
    <Window name="arrive" title={t('circArrive')} act={t('circComeIn')} onAct={onClose} onClose={onClose} off={[...name.trim()].length < 2}>
      <label className="wz-circle-field"><input autoFocus value={name} maxLength={40} aria-label={t('circArrive')} onChange={(e) => setName(e.target.value)} /><small>{t('circArriveHelp')}</small></label>
      <div className="wz-circle-charter"><h3>{t('circCharter')}</h3><p>{t('circCharterHere')}</p></div>
    </Window>
  );
}

export function StartCircle({ onClose }: { onClose: () => void }) {
  const { t } = useDeskLexicon(), [name, setName] = useState(''), [kind, setKind] = useState<'friends' | 'open'>('friends'), [day, setDay] = useState<number | null>(4), [made, setMade] = useState(false), [copied, setCopied] = useState(false);
  if (made) return (
    <Window name="invite" title={put(t('circBring'), { circle: name.trim() })} act={t(copied ? 'circCopied' : 'circCopy')} onAct={() => setCopied(true)} onClose={onClose} shut={t('circDoneWord')}>
      <p>{t('circBringHow')}</p><output className="wz-circle-link">{t('circLinkHere')}</output><p className="wz-circle-small">{t('circLinkStop')}</p>
    </Window>
  );
  return (
    <Window name="start" title={t('circStart')} act={t('circStartIt')} onAct={() => setMade(true)} onClose={onClose} off={[...name.trim()].length < 2}>
      <label className="wz-circle-field"><span>{t('circName')}</span><input autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
      <div className="wz-circle-kinds" role="radiogroup" aria-label={t('circHow')}>
        {(['friends', 'open'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}><b>{t(k === 'friends' ? 'circFriends' : 'circOpen')}</b><span>{t(k === 'friends' ? 'circFriendsSay' : 'circOpenSay')}</span></button>)}
      </div>
      <div className="wz-circle-days" role="radiogroup" aria-label={t('circDay')}><span>{t('circDay')}</span>{DAYS.map((d, i) => <button key={d} type="button" role="radio" aria-checked={day === i} onClick={() => setDay(i)}>{t(d)}</button>)}<button type="button" role="radio" aria-checked={day === null} onClick={() => setDay(null)}>{t('circNoDay')}</button></div>
      <p className="wz-circle-small">{t('circLater')}</p>
    </Window>
  );
}

export function SendTo({ circles, pen, title, onClose }: { circles: Circle[]; pen: string; title: string; onClose: () => void }) {
  const { t } = useDeskLexicon(), [what, setWhat] = useState<'section' | 'page'>('section'), [to, setTo] = useState(circles[0]!.id), circle = circles.find((c) => c.id === to)!;
  return (
    <Window name="send" title={put(t('circSendTo'), { circle: circle.name })} act={t('circSendIt')} onAct={onClose} onClose={onClose}>
      <div className="wz-circle-what" role="radiogroup" aria-label={t('circWhat')}>{(['section', 'page'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={what === k} onClick={() => setWhat(k)}>{t(k === 'section' ? 'circSection' : 'circWholePage')}</button>)}<b>{title}</b></div>
      {circles.length > 1 && <div className="wz-circle-what" role="radiogroup" aria-label={t('circCircle')}>{circles.map((c) => <button key={c.id} type="button" role="radio" aria-checked={to === c.id} onClick={() => setTo(c.id)}>{c.name}</button>)}</div>}
      <label className="wz-circle-field"><span>{t('circWord')}</span><textarea rows={2} maxLength={280} placeholder={t('circWordHint')} /></label>
      <p className="wz-circle-small">{circle.names === 'blind' ? put(t('circSignedBlind'), { circle: circle.name }) : put(t('circSigned'), { circle: circle.name, name: pen })}</p>
    </Window>
  );
}

export function Leave({ circle, title, onClose }: { circle: Circle; title: string; onClose: () => void }) {
  const { t } = useDeskLexicon(), [mine, setMine] = useState<'stays' | 'goes' | null>(null), has = circle.sheets.some((s) => s.by === 'you');
  return (
    <Window name="leave" title={put(t('circLeave'), { circle: circle.name })} act={t('circLeaveIt')} onAct={onClose} onClose={onClose} off={has && !mine} shut={t('circStay')}>
      {has && <div className="wz-circle-what" role="radiogroup" aria-label={title}><b>{title}</b>{(['stays', 'goes'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={mine === k} onClick={() => setMine(k)}>{t(k === 'stays' ? 'circStays' : 'circGoes')}</button>)}</div>}
      <p>{t(has ? 'circLeaveSay' : 'circLeavePlain')}</p>
    </Window>
  );
}
