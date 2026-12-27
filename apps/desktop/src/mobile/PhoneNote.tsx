// THE NOTE, WHERE THE APP OPENS (MOBILE-B; Fable's phone brief, Dec 26, section 3). Blank, the cursor on the first line: no Send, no title, no box. It keeps itself (sendNote.keptNote) and goes up when she
// leaves it or puts the app away. Back within ten minutes she finds the same Note; after that, a blank one, and the old one is in Notes. "Kept in Notes" says where it goes and, pressed, where else it can.
// A small plus starts a fresh one once this one has something on it. A picture from the row lands on the Note she is on. On a blank Note the row's Draw opens today's pad; ink on
// this sheet, and recording, are not built yet.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { getCurrentUser } from '../store/currentUser';
import { getJournalEntry } from '../store/persistence';
import { fileUrl } from '../store/files';
import { Icon } from './icons';
import { useBackCloses } from './backCloses';
import { findMobileBoard, MOBILE_BOARD_NAME } from './mobileBoard';
import { NOTE_KEY_PREFIX, type NotePhoto, type NoteTarget } from './noteQueue';
import { PHOTO_NAME, redrawPhoto } from './photo';
import { keptNote } from './sendNote';
import { allBoardLines, boardName, onDeskDoc, placesFor } from './shelf';

const TEN = 10 * 60 * 1000;
type Was = { id: string; text: string; to: NoteTarget; photo?: NotePhoto; at: number };

const read = (key: string | null): Was | null => {
  try {
    const v = JSON.parse((key && localStorage.getItem(key)) || 'null') as Was | null;
    return v && typeof v.id === 'string' && typeof v.text === 'string' && Date.now() - v.at < TEN ? v : null;
  } catch { return null; }
};

export function PhoneNote({ t, untitled, notesName, fresh, onStood, onBlank, quiet, shot, onShot, onFresh, onLost }: {
  t: (term: DeskTermId) => string; untitled: string; notesName: string;
  /** she asked for a new one: the last is not taken up again */ fresh: boolean; onStood: () => void;
  onBlank: (blank: boolean) => void; /** no keyboard: she came for the camera */ quiet: boolean;
  shot: File | null; onShot: () => void; onFresh: () => void; onLost: (why: DeskTermId) => void;
}): ReactNode {
  const account = getCurrentUser()?.id;
  const key = account ? NOTE_KEY_PREFIX + account : null;
  const was = useMemo(() => (fresh ? null : read(key)), []);   // eslint-disable-line react-hooks/exhaustive-deps -- as she found it, once
  const keeping = useRef<ReturnType<typeof keptNote> | null>(null);
  if (!keeping.current) { keeping.current = keptNote(); if (was) keeping.current.resume(was.id, was.text, was.to, was.photo); }
  const [text, setText] = useState(was?.text ?? '');
  const [place, setPlace] = useState<NoteTarget>(was?.to ?? { kind: 'unfiled' });
  const [picture, setPicture] = useState<string | null>(null);
  useEffect(() => { if (was?.photo) void fileUrl(was.photo.file).then((url) => { if (url) setPicture(url); }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- the picture of the one she was on
  const [says, setSays] = useState<DeskTermId | null>(null);
  const [choosing, setChoosing] = useState(false);
  const shutPlaces = useBackCloses(choosing, () => setChoosing(false));   // Back closes "Kept in" and the Note stays
  const something = !!text.trim() || !!picture;
  const now = useRef({ text, place, something });
  now.current = { text, place, something };
  useEffect(() => onBlank(!something), [something]);   // eslint-disable-line react-hooks/exhaustive-deps -- the row's Draw stands on a blank Note only
  const gone = useRef(false);

  // where she was, for ten minutes: the Note's own id, its words and its place, on this phone only and only under her account (it goes at sign-out with what waits)
  const remember = () => {
    if (!key) return;
    const at = keeping.current!.at(), n = now.current;
    try {
      if (!at || !(n.text.trim() || at.photo)) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify({ id: at.id, text: n.text, to: n.place, ...(at.photo ? { photo: at.photo } : {}), at: Date.now() } satisfies Was));
    } catch { /* storage full: the note itself is on the queue */ }
  };

  const placeKey = JSON.stringify(place);
  useEffect(() => { if (!keeping.current!.keep(text, place)) setSays('mobileNotKept'); remember(); }, [text, placeKey]);   // eslint-disable-line react-hooks/exhaustive-deps -- the place by its value
  useEffect(() => {
    onStood();
    gone.current = false;
    const left = () => { remember(); keeping.current!.leave(); };
    // put away and brought back: within ten minutes it is as she left it; after that, a blank one (the old one has gone up and is in Notes)
    let away = 0;
    const putAway = () => {
      if (document.visibilityState === 'hidden') { away = Date.now(); left(); return; }
      if (away && Date.now() - away >= TEN && now.current.something) onFresh();
      away = 0;
    };
    document.addEventListener('visibilitychange', putAway);
    window.addEventListener('pagehide', left);
    return () => { gone.current = true; document.removeEventListener('visibilitychange', putAway); window.removeEventListener('pagehide', left); left(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- once: leaving the screen is leaving the note

  const took = useRef<File | null>(null);
  useEffect(() => {
    if (!shot || took.current === shot) return;
    took.current = shot;
    void (async () => {
      const drawn = await redrawPhoto(shot);
      onShot();
      if (!drawn) { setSays('mobilePhotoUnreadable'); return; }
      const url = URL.createObjectURL(drawn.blob);
      setSays(null); setPicture(url);
      const refused = await keeping.current!.picture(drawn.blob, PHOTO_NAME, drawn.height / drawn.width);
      if (!refused) { remember(); return; }
      const why: DeskTermId = refused === 'not-kept' ? 'mobileNotKept' : refused === 'full' ? 'mobilePhotoFull' : refused === 'unreadable' ? 'mobilePhotoUnreadable' : 'mobilePhotoFailed';
      if (gone.current) { onLost(why); return; }
      if (refused !== 'not-kept') setPicture(null);
      setSays(why);
    })();
  }, [shot]);   // eslint-disable-line react-hooks/exhaustive-deps -- each picture once

  const gonUp = !!keeping.current.at()?.gone;   // once it has gone up it stays where it went
  const nameOf = (id: string) => boardName(getJournalEntry(id), untitled);
  const where = place.kind === 'board' ? nameOf(place.id) : picture ? MOBILE_BOARD_NAME : notesName;
  const desk = onDeskDoc(untitled);
  const deskPlaces = desk ? placesFor(desk.id) : null;
  const mobile = findMobileBoard();
  const choose = (to: NoteTarget) => { setPlace(to); if (choosing) shutPlaces(); };

  return (
    <div className="mc-note-screen">
      <div className="mc-note-top">
        <button type="button" className="mc-note-kept" data-note-kept disabled={gonUp} aria-expanded={choosing} onClick={() => (choosing ? shutPlaces() : setChoosing(true))}><span>{t('mobileKeptIn').replace('{name}', where)}</span>{!gonUp && <Icon name="chevron" size={16} />}</button>
        {!gonUp && desk && deskPlaces && deskPlaces.kind !== 'none' && (
          <button type="button" className="mc-note-kept mc-note-desk" data-note-desk onClick={() => (deskPlaces.kind === 'one' ? choose({ kind: 'board', id: deskPlaces.board.id }) : setChoosing(true))}><Icon name="desk" size={16} /><span>{desk.name}</span></button>
        )}
        {something && <button type="button" className="mc-ib mc-note-plus" data-note-plus aria-label={t('mobileNewNote')} title={t('mobileNewNote')} onClick={onFresh}><Icon name="plus" /></button>}
      </div>
      {picture && <div className="mc-note-photo"><img data-note-photo src={picture} alt={t('mobilePhoto')} /><button type="button" className="mc-ib mc-note-unshot" data-photo-remove aria-label={t('mobileRemovePhoto')} title={t('mobileRemovePhoto')} onClick={() => { keeping.current!.noPicture(); setPicture(null); }}><Icon name="x" /></button></div>}
      {says && <p role="alert" className="mc-note-says">{t(says)}</p>}
      <textarea data-note-text data-curls="" className="mc-note-words" autoFocus={!quiet} aria-label={t('mobileNoteLabel')} value={text} onChange={(e) => setText(e.target.value)} />
      {choosing && (
        <div className="mc-note-places" role="dialog" aria-label={t('mobileSendTo')} onClick={(e) => { if (e.target === e.currentTarget) shutPlaces(); }} onKeyDown={(e) => { if (e.key === 'Escape') shutPlaces(); }}>
          <ul>
            <li><button type="button" data-note-place="journal" aria-pressed={place.kind !== 'board'} onClick={() => choose({ kind: 'unfiled' })}>{notesName}</button></li>
            {allBoardLines(untitled).filter((b) => b.id !== mobile && !b.plan).map((b) => (
              <li key={b.id}><button type="button" data-note-place={b.id} aria-pressed={place.kind === 'board' && place.id === b.id} onClick={() => choose({ kind: 'board', id: b.id })}>{b.name}</button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
