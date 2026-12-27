// THE KINDS THAT COME IN, DRAWN AS THE EXPORT WINDOW DRAWS ITS WAYS (exportArt.tsx): a plain drawing of each file with its ending on the label.
import type { ReactNode } from 'react';
import { FileArt } from '../exportArt';

export type ImportKindArt = 'docx' | 'epub' | 'html' | 'md' | 'txt' | 'rtf' | 'odt' | 'screenplay' | 'scrivener' | 'notes';
const LABEL = { rtf: 'RTF', odt: 'ODT', screenplay: 'SCRIPT', scrivener: 'SCRIV', notes: 'NOTES' } as const;

const line = (y: number, a = 14, b = 52) => <path d={`M${a} ${y}H${b}`} />;
const sheet = <><path d="M6 4h40l14 14v58H6z" /><path d="M46 4v14h14" /></>;

export function KindArt({ kind }: { kind: ImportKindArt }) {
  if (kind === 'docx' || kind === 'epub' || kind === 'html' || kind === 'md' || kind === 'txt') return <FileArt kind={kind} />;
  let body: ReactNode;
  if (kind === 'rtf') body = <>{sheet}<text x="13" y="33" fontSize="15" fontWeight="700" fill="currentColor" stroke="none">B</text><text x="26" y="33" fontSize="15" fontStyle="italic" fill="currentColor" stroke="none">I</text>{line(40)}{line(46, 14, 42)}</>;
  else if (kind === 'odt') body = <>{sheet}<path d="M14 22h20v12H14z" />{line(27, 38, 52)}{line(34, 38, 48)}{line(42)}{line(48, 14, 42)}</>;
  else if (kind === 'screenplay') body = <>{sheet}<text x="13" y="30" fontSize="10" fontWeight="700" fill="currentColor" stroke="none">INT.</text>{line(37, 24, 46)}{line(43, 20, 50)}</>;
  else if (kind === 'scrivener') body = <><path d="M12 4h48v72H12z" /><path d="M20 4v72" /><path d="M6 16h10M6 34h10M6 52h10" />{line(22, 28, 52)}{line(30, 32, 52)}{line(38, 32, 46)}</>;
  else body = <><path d="M4 16h22l6 7h32v49H4z" /><path d="M14 16V6h34l8 8v9" /></>;
  const word = LABEL[kind as keyof typeof LABEL];
  return (
    <svg className="wz-export-art" data-export-art={kind} viewBox="-2 -2 84 82" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      {body}
      <rect className="wz-export-band" x="0" y="52" width={word.length * 8.2 + 13} height="17" />
      <text className="wz-export-tag" x="5" y="65" fontSize="12" fontWeight="600" letterSpacing=".5" fill="currentColor" stroke="none">{word}</text>
    </svg>
  );
}
