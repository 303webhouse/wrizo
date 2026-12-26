import { PageLine } from './PageCount';

// A SCREENPLAY'S FOOT (Fable, Dec 25): the page she is on out of the script's, where a Page's own count stands. A page of a script is a minute of screen time, so it is the number its writer asks for first, and only Flux had it (flux3/FluxScriptFoot.tsx).
// The pages are the ones the sheets already wear, counted across its Sections; nothing is saved, and Free Write hides it as it hides a Page's.
export function ScriptFoot({ page, total }: { page: number; total: number }) {
  return <div className="desk-frame-instrument wz-pagecount-alone" data-style="count" data-script-foot=""><PageLine page={page} total={total} /></div>;
}
