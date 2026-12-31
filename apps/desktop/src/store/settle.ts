// WHAT STANDS IS TOLD, AND LOOKED AT AGAIN: FOUR TIMES AT MOST (Fable, Dec 25). A Page's size is measured, laid, and told to everything that measured the old edges by a `resize`; the measuring itself listens for a
// `resize`, so that a second look settles what the first one moved. Where a hundredth of a pixel, read back, gives the other of two sizes (a Page beside another, a list and both menus open: 0.8178, 0.8177, 0.8178...)
// the two sent each other round until the browser broke it off, a stall each time and an error. `look` says whether what stands has changed; `tell` tells the rest.
// AND A BRAKE (Fable, Dec 31): two that still find each other changed, each woken by the other's mark, would hold the window for good, her words in it. More looks than any hand can ask for in so short a time: it rests, and looks again after.
const REST = 400, MOST = 120;
export function settled(look: () => boolean, tell: () => void): () => void {
  let looking = false, since = 0, looks = 0, later = 0;
  const run = (): void => {
    if (looking) return;   // its own telling is no news to it: the next look below is
    const now = performance.now();
    if (now - since > REST) { since = now; looks = 0; }
    if (looks >= MOST) { if (!later) later = window.setTimeout(() => { later = 0; since = 0; run(); }, REST); return; }
    looking = true;
    try { for (let i = 0; i < 4 && look(); i += 1) { looks += 1; tell(); } } finally { looking = false; }
  };
  return run;
}
