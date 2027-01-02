// THE SIDE'S SMALL WINDOWS (Fable, Dec 30): coming in, starting a circle, sending a Page, joining, leaving. One lit act each. Every one that shows her to anybody says who will see what, before she presses.
// A pressed button waits for the answer, so nothing is sent twice; when it does not go, the window stays with what she wrote and says so (WEAVE, Jan 1).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { put } from './days';
import { Refused, linkFor, tokenFrom, type Asks } from './source';
import type { ExportOf } from './readExport';
import type { Charter, Circle, Glimpse, Sheet } from './shapes';

const DAYS = ['circSun', 'circMon', 'circTue', 'circWed', 'circThu', 'circFri', 'circSat'] as const;
/** The line for something that did not go: Read's own where it sends one. */
export function useSaid(): (e: unknown) => string {
  const { t } = useDeskLexicon();
  return (e) => (e instanceof Refused ? e.said ?? t(e.why === 'out' ? 'circSlow' : e.why === 'busy' ? 'circBusy' : 'circNoGo') : t('circNoGo'));
}
function Window({ name, title, children, act, onAct, onClose, off, shut, say, named }: { name: string; title: string; children: ReactNode; act?: string; onAct?: () => unknown; onClose: () => void; off?: boolean; shut?: string; say?: string | null; /** the title is hers or a name somebody gave */ named?: boolean }) {
  const { t } = useDeskLexicon(), said = useSaid(), [waits, setWaits] = useState(false), [line, setLine] = useState<string | null>(null);
  const here = useRef(true); useEffect(() => () => { here.current = false; }, []);
  const go = async (): Promise<void> => { setWaits(true); setLine(null); try { await onAct?.(); } catch (e) { if (here.current) { const went = (e as { went?: string[] }).went; setLine(`${said(e)}${went?.length ? ` ${put(t('circWent'), { what: went.join(', ') })}` : ''}`); } } finally { if (here.current) setWaits(false); } };
  return (
    <form className="wz-circle-win" data-circle-win={name} role="dialog" aria-label={title} onSubmit={(e) => { e.preventDefault(); if (!off && !waits) void go(); }}>
      <h2 className={named ? 'wz-circle-named' : undefined}>{title}</h2>{children}
      {(line ?? say) && <p className="wz-circle-win-say" role="status">{line ?? say}</p>}
      <p className="wz-circle-win-acts"><button type="button" onClick={onClose}>{shut ?? t('circNotNow')}</button>{act && <button type="submit" className="is-do" disabled={off || waits}>{act}</button>}</p>
    </form>
  );
}

export function Arrive({ asks, onClose, onGiveUp }: { asks: Asks; onClose: () => void; onGiveUp: () => void }) {
  const { t } = useDeskLexicon(), said = useSaid(), [name, setName] = useState(''), [charter, setCharter] = useState<Charter | null>(null), [not, setNot] = useState<string | null>(null);
  useEffect(() => { asks.charter().then(setCharter, (e) => setNot(said(e))); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Window name="arrive" title={t('circArrive')} act={t('circComeIn')} say={not} onClose={() => { onGiveUp(); onClose(); }} off={[...name.trim()].length < 2 || !charter} onAct={async () => { await asks.comeIn(name.trim()); onClose(); }}>
      <label className="wz-circle-field"><input autoFocus value={name} maxLength={40} aria-label={t('circArrive')} onChange={(e) => setName(e.target.value)} /><small>{t('circArriveHelp')}</small></label>
      <div className="wz-circle-charter"><h3>{charter?.title ?? t('circCharter')}</h3>
        {charter?.lede && <p>{charter.lede}</p>}
        {charter?.sections.map((s) => (
          <section key={s.id}>{s.heading && <h4>{s.heading}</h4>}{s.blocks.map((b, i) => (b.type === 'laws' ? <ol key={i}>{b.items?.map((l, j) => <li key={j}>{l.lead && <b>{l.lead} </b>}{l.text}</li>)}</ol> : b.text ? <p key={i}>{b.text}</p> : null))}</section>
        ))}
      </div>
    </Window>
  );
}

export function StartCircle({ asks, onClose }: { asks: Asks; onClose: () => void }) {
  const { t } = useDeskLexicon(), [name, setName] = useState(''), [kind, setKind] = useState<'friends' | 'open'>('friends'), [day, setDay] = useState<number | null>(4), [made, setMade] = useState<string | null>(null);
  if (made !== null) return <Bring name={name.trim()} token={made} onClose={onClose} />;
  return (
    <Window name="start" title={t('circStart')} act={t('circStartIt')} onClose={onClose} off={[...name.trim()].length < 2} onAct={async () => setMade((await asks.start(name.trim(), kind, day)) ?? '')}>
      <label className="wz-circle-field"><span>{t('circName')}</span><input autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
      <div className="wz-circle-kinds" role="radiogroup" aria-label={t('circHow')}>
        {(['friends', 'open'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}><b>{t(k === 'friends' ? 'circFriends' : 'circOpen')}</b><span>{t(k === 'friends' ? 'circFriendsSay' : 'circOpenSay')}</span></button>)}
      </div>
      <div className="wz-circle-days" role="radiogroup" aria-label={t('circDay')}><span>{t('circDay')}</span>{DAYS.map((d, i) => <button key={d} type="button" role="radio" aria-checked={day === i} onClick={() => setDay(i)}>{t(d)}</button>)}<button type="button" role="radio" aria-checked={day === null} onClick={() => setDay(null)}>{t('circNoDay')}</button></div>
      <p className="wz-circle-small">{t('circLater')}</p>
    </Window>
  );
}

/** The link that brings people in, and the press that copies it. */
function Bring({ name, token, onClose }: { name: string; token: string; onClose: () => void }) {
  const { t } = useDeskLexicon(), [copied, setCopied] = useState(false), link = token ? linkFor(token) : '';
  return (
    <Window name="invite" title={put(t('circBring'), { circle: name })} act={t(copied ? 'circCopied' : 'circCopy')} off={!link} onClose={onClose} shut={t('circDoneWord')} onAct={async () => { await navigator.clipboard.writeText(link); setCopied(true); }}>
      <p>{t('circBringHow')}</p><output className="wz-circle-link">{link || t('circLinkHere')}</output><p className="wz-circle-small">{t('circLinkStop')}</p>
    </Window>
  );
}
export function Invite({ asks, circle, onClose }: { asks: Asks; circle: Circle; onClose: () => void }) {
  const said = useSaid(), { t } = useDeskLexicon(), [token, setToken] = useState<string | null>(null), [not, setNot] = useState<string | null>(null);
  useEffect(() => { asks.invite(circle.id).then((k) => setToken(k ?? ''), (e) => setNot(said(e))); }, [circle.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (token !== null) return <Bring name={circle.name} token={token} onClose={onClose} />;
  return <Window name="invite" title={put(t('circBring'), { circle: circle.name })} say={not} onClose={onClose} shut={t('circDoneWord')}><p>{t('circBringHow')}</p></Window>;
}

/** Joining by an invitation: she pastes it, sees whose it is and how it reads, and only then joins. */
export function Join({ asks, onClose }: { asks: Asks; onClose: () => void }) {
  const { t } = useDeskLexicon(), [raw, setRaw] = useState(''), [seen, setSeen] = useState<{ token: string; g: Glimpse } | null>(null);
  const token = tokenFrom(raw);
  if (seen) return (
    <Window name="join" named title={seen.g.name} act={seen.g.member ? undefined : t('circJoinIt')} onClose={onClose} say={seen.g.member ? t('circAlready') : null} onAct={async () => { await asks.join(seen.token); onClose(); }}>
      {seen.g.by && <p className="wz-circle-named">{put(t('circInvitedBy'), { who: seen.g.by })}</p>}
      <p>{t(seen.g.names === 'named' ? 'circNamed' : seen.g.names === 'blind' ? 'circBlind' : 'circChoose')}</p>
      {seen.g.day !== null && <p className="wz-circle-small">{t('circDay')} {t(DAYS[seen.g.day]!)}</p>}
    </Window>
  );
  return (
    <Window name="join" title={t('circHaveInvite')} act={t('circLook')} onClose={onClose} off={!token} say={raw.trim() && !token ? t('circNotLink') : null} onAct={async () => setSeen({ token: token!, g: await asks.look(token!) })}>
      <label className="wz-circle-field"><span>{t('circPaste')}</span><input autoFocus value={raw} maxLength={400} onChange={(e) => setRaw(e.target.value)} /></label>
    </Window>
  );
}

export function SendTo({ asks, circles, pen, title, sections, onClose }: { asks: Asks; circles: Circle[]; pen: string; title: string; sections: (what: 'section' | 'page') => ExportOf[]; onClose: () => void }) {
  const { t } = useDeskLexicon(), said = useSaid(), [what, setWhat] = useState<'section' | 'page'>('section'), [to, setTo] = useState<string | null>(null), [word, setWord] = useState(''), [may, setMay] = useState<string[] | null>(null), [not, setNot] = useState<string | null>(null);
  useEffect(() => { asks.destinations().then(setMay, (e) => setNot(said(e))); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const open = may ? circles.filter((c) => may.includes(c.id)) : [], circle = open.find((c) => c.id === to) ?? open[0];
  return (
    <Window name="send" title={put(t('circSendTo'), { circle: circle?.name ?? circles[0]?.name ?? '' })} act={t('circSendIt')} say={not ?? (may && !open.length ? t('circNoPost') : null)} off={!circle} onClose={onClose} onAct={async () => { await asks.send(sections(what), circle!.id, word); onClose(); }}>
      <div className="wz-circle-what" role="radiogroup" aria-label={t('circWhat')}>{(['section', 'page'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={what === k} onClick={() => setWhat(k)}>{t(k === 'section' ? 'circSection' : 'circWholePage')}</button>)}<b>{title}</b></div>
      {open.length > 1 && <div className="wz-circle-what wz-circle-named" role="radiogroup" aria-label={t('circCircle')}>{open.map((c) => <button key={c.id} type="button" role="radio" aria-checked={circle?.id === c.id} onClick={() => setTo(c.id)}>{c.name}</button>)}</div>}
      <label className="wz-circle-field"><span>{t('circWord')}</span><textarea rows={2} maxLength={500} value={word} onChange={(e) => setWord(e.target.value)} placeholder={t('circWordHint')} /></label>
      {circle && <p className="wz-circle-small">{circle.names === 'blind' ? put(t('circSignedBlind'), { circle: circle.name }) : put(t('circSigned'), { circle: circle.name, name: pen })}</p>}
    </Window>
  );
}

/** A Board or a script lies at the table like the others; it is read on Read's own page (Fable's 24). */
export function Elsewhere({ sheet, onClose }: { sheet: Sheet; onClose: () => void }) {
  const { t } = useDeskLexicon();
  return (
    <Window name="elsewhere" named title={sheet.title} onClose={onClose} shut={t('circDoneWord')}>
      {sheet.word && <p className="wz-circle-word">{sheet.word}</p>}
      {sheet.url && <p><a className="wz-circle-out" href={sheet.url} target="_blank" rel="noreferrer">{t('circOpenRead')}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 3h4v4M13 3L7.5 8.5M11.5 9.5v3.5h-9v-9H6" /></svg></a></p>}
    </Window>
  );
}

export function Leave({ asks, circle, title, byPiece, onClose }: { asks: Asks; circle: Circle; title: string; byPiece: boolean; onClose: () => void }) {
  const { t } = useDeskLexicon(), [mine, setMine] = useState<'stays' | 'goes' | null>(null), has = circle.sheets.some((s) => s.by === 'you');
  // Read's leave takes no choice about a piece yet (Q-A): the choice is shown only where a server says it can keep it
  const choose = has && byPiece;
  return (
    <Window name="leave" title={put(t('circLeave'), { circle: circle.name })} act={t('circLeaveIt')} onClose={onClose} off={choose && !mine} shut={t('circStay')} onAct={async () => { await asks.leave(circle.id); onClose(); }}>
      {choose && <div className="wz-circle-what" role="radiogroup" aria-label={title}><b>{title}</b>{(['stays', 'goes'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={mine === k} onClick={() => setMine(k)}>{t(k === 'stays' ? 'circStays' : 'circGoes')}</button>)}</div>}
      <p>{t(choose ? 'circLeaveSay' : 'circLeavePlain')}</p>
      {has && !byPiece && <p>{t('circSentStays')}</p>}
    </Window>
  );
}
