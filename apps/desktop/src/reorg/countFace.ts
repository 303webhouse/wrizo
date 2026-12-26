import { useEffect, useState } from 'react';
import { writers } from './writers';

/** The pages her Index shows in the app are counted in the PDF's own face, Times' widths (store/prosePdf.ts markPages), read once with the writer that counts them. True once they are in, so the pages are worked out again. */
export function useCountFace(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => { let on = true; void writers().then(async (w) => { w.countWith(await w.tinosPdfFonts()); if (on) setReady(true); }).catch(() => undefined); return () => { on = false; }; }, []);
  return ready;
}
