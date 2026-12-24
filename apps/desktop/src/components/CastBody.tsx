import { useEffect, useState } from 'react';
import { markdownToHtml } from '../reorg/publishingHtml';
import type { CastEntry } from '../store/cast';
import { fileUrl } from '../store/files';

// CHARACTERS WITH PORTRAITS, ON HER PAGE (TRUST; Fable, Dec 24; picture 04): each person's lines beside their picture, and where one has none the place stays empty and says nothing. The words are the
// same ones the page would set without pictures (store/cast.ts); the picture is her own, read from her Board (a kept Silhouette is never drawn here).
function Picture({ file }: { file: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { let here = true; void fileUrl(file).then((u) => { if (here) setUrl(u); }); return () => { here = false; }; }, [file]);
  return url ? <img src={url} alt="" /> : null;   // not on this device yet: the place stays empty, as for one with no picture
}

export function CastBody({ entries }: { entries: readonly CastEntry[] }) {
  return (
    <div className="wz-cast">
      {entries.map((e) => (
        <div key={e.card} className="wz-cast-entry" data-cast-entry={e.card}>
          <div className="wz-cast-picture" data-cast-picture="">{e.portrait && <Picture key={e.portrait} file={e.portrait} />}</div>
          <div className="wz-cast-words" data-cast-words="">
            {e.text.split('\n').map((line, i) => <div key={`${i}-${line}`} className="wz-row wz-built-left" dangerouslySetInnerHTML={{ __html: markdownToHtml(line) }} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
