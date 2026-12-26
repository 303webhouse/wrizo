// WRITE (Fable, Dec 2, 12:56 pm): a new Journal Page in a bare editor on the phone: Back, Done, her words. No title field, no bottom bar. Saved as a phone note is (sendNote.openPage): on the phone at every
// keystroke, sent only when she leaves the page. Leaving by Done, by Back or by the phone's own Back button is the same. Each opening is a new page; an emptied one leaves nothing.
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { DeskTermId } from '../store/deskLexicon';
import { Icon } from './icons';
import { openPage } from './sendNote';

export function Write({ t, onLeave }: { t: (term: DeskTermId) => string; onLeave: () => void }): ReactNode {
  const [page] = useState(openPage);
  const [text, setText] = useState('');
  const [kept, setKept] = useState(true);
  useEffect(() => () => page.finish(), [page]);
  const type = (value: string): void => { setText(value); setKept(page.keep(value)); };
  // words the phone could not keep stay on the screen: she is not taken away from the only copy
  const leave = (): void => { if (page.keep(text)) onLeave(); else setKept(false); };
  return (
    <div className="mc-write">
      <header className="mc-head">
        <div className="mc-top">
          <button type="button" className="mc-back mc-ib" aria-label={t('mobileBack')} onClick={leave}><Icon name="back" /></button>
          <div className="mc-ttl"><h1 className="mc-h">{t('mobileWrite')}</h1></div>
          <button type="button" className="mc-btn mc-done" data-done onClick={leave}>{t('mobileDone')}</button>
        </div>
      </header>
      {!kept && <p className="mc-dim mc-unkept" role="alert">{t('mobileNotKept')}</p>}
      <textarea className="mc-pad" data-write-page data-curls="" aria-label={t('mobileWrite')} autoFocus value={text} onChange={(e) => type(e.target.value)} />
    </div>
  );
}
