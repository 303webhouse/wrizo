// THE OWNER'S PAGE GATE (NOMAD, F3; TRUST's door plan, cleared by Fable Dec 15, 2:33 pm). Off until the door is turned on for real: with it off there is no #/owner route and the page's code is never downloaded.
// `?owner=1` before the hash (/?owner=1#/owner) stands the page up for a check or a look, on that load only: nothing is remembered on the device. It opens nothing by itself: who may see a number is decided on the server (/api/owner).
export const OWNER_PAGE_ON = false;

function asked(): boolean {
  try {
    return typeof location !== 'undefined' && new URLSearchParams(location.search).get('owner') === '1';
  } catch {
    return false;
  }
}

/** The owner's page exists on this load. Decided once, at load. */
export const OWNER_GATE: boolean = OWNER_PAGE_ON || asked();
