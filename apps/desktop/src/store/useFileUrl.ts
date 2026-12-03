// The address to show a card's photo from (store/files.ts fileUrl: the device's own copy while it waits, the server's after). Null until known, and for a card with no file.
import { useEffect, useState } from 'react';
import { fileUrl } from './files';

export function useFileUrl(ref: string | undefined): string | null {
  const [url, setUrl] = useState<{ ref: string; url: string | null } | null>(null);
  useEffect(() => {
    if (!ref) return;
    let live = true;
    void fileUrl(ref).then((u) => { if (live) setUrl({ ref, url: u }); });
    return () => { live = false; };
  }, [ref]);
  return ref && url?.ref === ref ? url.url : null;
}
