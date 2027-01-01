// THE OWNER'S PAGE GATE (NOMAD, F3; TRUST's door plan, cleared by Fable Dec 15, 2:33 pm). On since the dashboard went live (Dec 30): #/owner exists and its code is downloaded only when that address is opened. It opens nothing by itself:
// who may see a number is decided on the server (/api/owner), and anyone else is sent to the front door. `?owner=1` before the hash is what the checks of NOMAD's screens use.
export const OWNER_PAGE_ON = true;

function asked(): boolean {
  try {
    return typeof location !== 'undefined' && new URLSearchParams(location.search).get('owner') === '1';
  } catch {
    return false;
  }
}

/** The owner's page exists on this load. Decided once, at load. */
export const OWNER_GATE: boolean = OWNER_PAGE_ON || asked();
