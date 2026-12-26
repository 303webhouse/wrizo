// FLUX3 - loaded only under ?flux3=1 (main.tsx imports this module dynamically behind the flag, so nothing here reaches a writer without it).
// It marks the root and loads flux-v3.css: every Flux 3 rule is scoped to :root[data-flux3][data-theme='flux'], so the other themes never
// see one, and without the flag the file is never fetched at all (POLISH's request, Nov 5: never an @import in index.css).
import './flux-v3.css';
import './flux-current.css';   // the hands' current and the stage current (fluxCurrent.ts): one layer, drawn only after a click
import './fluxCurrent';
import './flux-chrome.css';   // Flux's beams, boxes and the one selected mark (Nick, Nov 30, the review plan section 5); loaded last, so it dresses over the sheets above
// (the v5 splash's door commands wear Chakra Petch 600: main.tsx declares it with the rest, since a face declared late lays every open line out again; Fable, Dec 26)

document.documentElement.setAttribute('data-flux3', '');
// the mark restyles a page that may already be open, which moves its words with no selection change: the block caret is told, or it stands where the page was (flux-caret-settle.mjs; POLISH, Nov 23)
document.dispatchEvent(new Event('wz-caret-moved'));
