// HER PEOPLE'S FACES ON A BOARD (MOBILE-B; Fable, Dec 27, 6:47 am: "A Board of people shows ten names and no faces"). The picture a person's Card holds (a kept Face, a Silhouette, or a photo) stands on
// the wall, head and shoulders, filling the Card from its top with the name on one line under it; and in Open and in Pages a Board of people shows its first four faces, two by two. A Card with no
// picture stays as it is. The drawing is fetched only when a kept one is on the screen (reorg/KeptFigure.tsx); nothing is saved.
import { useEffect, useState, type ReactNode } from 'react';
import type { Box } from '../types';
import { isPictureField } from '../store/peoplePickers';
import { useFileUrl } from '../store/useFileUrl';
import { firstPlainLine } from '../store/entryText';
import { KeptFigure } from '../reorg/KeptFigure';
import { cardFacts } from './phonePage';

export type Picture = { field: string } | { file: string };

/** The picture a Card holds: the one in its Portrait, or the Card's own photo; only on a Card of a kind (a person, a place). */
export function pictureOf(boxes: readonly Box[], card: Box): Picture | null {
  if (!card.cardKind) return null;
  const f = cardFacts(boxes, card, '').find((x) => isPictureField(x.id));
  if (f?.kept !== undefined) return f.bare ? null : { field: f.id };
  const file = f?.file ?? card.file;
  return file ? { file } : null;
}

function Photo({ file, fallback }: { file: string; fallback: ReactNode }): ReactNode {
  const src = useFileUrl(file);
  return src ? <img src={src} alt="" /> : <>{fallback}</>;
}

// BY NIGHT A FACE IS LIT BY THE KIT'S MOON (Fable, Dec 27, 7:05 am: "the paper behind a face is the brightest thing in the room"). No other light is kept with a face today. The look is dark unless the phone asks for light (mobile.css).
const DAY = '(prefers-color-scheme: light)';
function useDark(): boolean {
  const [dark, set] = useState(() => !window.matchMedia(DAY).matches);
  useEffect(() => {
    const asked = window.matchMedia(DAY), turn = () => set(!asked.matches);
    asked.addEventListener?.('change', turn);
    return () => asked.removeEventListener?.('change', turn);
  }, []);
  return dark;
}

export function Face({ picture, card, of, own }: { picture: Picture; card: Box; /** the Board, for how its cast is drawn */ of: string; /** across her own Card: drawn big */ own?: boolean }): ReactNode {
  const light = useDark() ? 'moon' : 'day';
  const initial = <span className="mc-kept" aria-hidden="true">{[...firstPlainLine(card.text ?? '')][0]?.toUpperCase() ?? ''}</span>;
  return (
    <span className="mc-face" data-face-of={card.id}>
      {'field' in picture ? <KeptFigure value={card.fields?.[picture.field]} of={of} head own={own} light={light} fallback={initial} /> : <Photo file={picture.file} fallback={initial} />}
    </span>
  );
}

/** A Board of people, small: its first four faces, two by two. Null where no Card of it holds a picture. */
export function Faces({ boxes, of }: { boxes: readonly Box[]; of: string }): ReactNode {
  const four = boxes.filter((b) => b.kind === 'text').flatMap((card) => { const picture = pictureOf(boxes, card); return picture ? [{ card, picture }] : []; }).slice(0, 4);
  if (!four.length) return null;
  return <span className="mc-faces">{four.map(({ card, picture }) => <Face key={card.id} picture={picture} card={card} of={of} />)}</span>;
}

export const hasFaces = (boxes: readonly Box[]): boolean => boxes.some((b) => b.kind === 'text' && !!pictureOf(boxes, b));
