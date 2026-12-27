// SHARE (MOBILE-B; Fable, hand-over-brief-dec24.md, part 1): one mark on what she has open. A press makes the picture (./shareShot.ts) and opens the phone's own share sheet; the app sends nothing anywhere itself and
// asks nothing about where it went. Where a phone cannot share files, the same press saves the picture. Where more than ten pictures would be needed, or one of hers could not be had, a line says so first.
import { useState, type ReactNode } from 'react';
import { useBackCloses } from './backCloses';
import { anewOn } from './anew';
import type { DeskTermId } from '../store/deskLexicon';
import type { Shot } from './shareShot';

type T = (term: DeskTermId) => string;

async function give(files: File[]): Promise<void> {
  if (navigator.canShare?.({ files })) { await navigator.share({ files }); return; }
  for (const file of files) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
}

export function PhoneShare({ t, name, target, whole = false, titled = false }: { t: T; name: string; /** what she has open */ target: () => HTMLElement | null; whole?: boolean; /** the name is written at the top of the picture too */ titled?: boolean }): ReactNode {
  const [busy, setBusy] = useState(false);
  const [shot, setShot] = useState<Shot | null>(null);
  const shut = useBackCloses(anewOn() && !!shot, () => setShot(null));   // the phone's own Back closes the panel and her screen stays
  const press = async () => {
    const node = target();
    if (!node || busy) return;
    setBusy(true);
    try {
      const { shoot } = await import('./shareShot');   // fetched only at a press
      const made = await shoot(node, name, whole, titled ? name : undefined);
      if (made.total > made.files.length || made.missing) { setShot(made); return; }
      // a phone lets a share sheet open only close upon a press: if the picture took too long, she is given the button
      await give(made.files).catch((e: unknown) => { if ((e as { name?: string }).name === 'NotAllowedError') setShot(made); });
    } catch { /* a picture that can't be made leaves the page as it was */ } finally { setBusy(false); }
  };
  return (
    <span className="mc-share">
      <button type="button" className="mc-ib" data-mc-share="" aria-label={t('mobileShare')} aria-busy={busy} disabled={busy} onClick={() => void press()}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" /></svg>
      </button>
      {shot && (
        <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={t('mobileShare')} onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
          <div className="mc-sheet-in">
            {shot.total > shot.files.length && <p data-mc-sharesome="">{t('mobileShareSome').replace('{n}', String(shot.files.length)).replace('{all}', String(shot.total))}</p>}
            {!!shot.missing && <p data-mc-sharelost="">{t('mobileShareLost')}</p>}
            <button type="button" className="mc-btn mc-solid" data-mc-sharego="" autoFocus onClick={() => { const files = shot.files; shut(); void give(files).catch(() => {}); }}>{t('mobileShare')}</button>
            <button type="button" className="mc-btn" onClick={() => shut()}>{t('mobileClose')}</button>
          </div>
        </div>
      )}
    </span>
  );
}
