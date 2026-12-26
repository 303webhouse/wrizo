// A SCREENPLAY'S FOOT IN FLUX (Nick, Dec 3; Fable, Dec 3, 5:15 pm): the page she is on out of the script's pages, and the one "+" with its box. No squares and
// no word count here. The pages are the ones the screenplay already paginates (counted across its Sections, as the sheets' own numbers are); nothing is saved,
// and nothing is listened for. Minimal removes it all, and so does Jacked In.
import type { RefObject } from 'react';
import { PageLine } from '../components/PageCount';
import { FluxDoc } from './FluxDoc';
import { FluxFootPlus } from './FluxFoot';
import { useJacked } from './jackIn';
import { useDistractionFree } from './useDistractionFree';

export function FluxScriptFoot({ entryId, paperRef, page, total }: { entryId: string; paperRef: RefObject<HTMLElement | null>; page: number; total: number }) {
  const jacked = useJacked();
  const quiet = useDistractionFree();
  if (jacked || quiet) return null;
  return (
    <>
      <FluxDoc paperRef={paperRef} entryId={entryId} />
      <div className="desk-frame-instrument wz-pagecount-alone" data-style="count">
        <span className="flux3-foot" data-flux3-foot="">
          <PageLine page={page} total={total} />
          <FluxFootPlus entryId={entryId} />
        </span>
      </div>
    </>
  );
}
