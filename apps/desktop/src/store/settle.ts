// WHAT STANDS IS TOLD, AND LOOKED AT AGAIN: FOUR TIMES AT MOST (Fable, Dec 25). A Page's size is measured, laid, and told to everything that measured the old edges by a `resize`; the measuring itself listens for a
// `resize`, so that a second look settles what the first one moved. Where a hundredth of a pixel, read back, gives the other of two sizes (a Page beside another, a list and both menus open: 0.8178, 0.8177, 0.8178...)
// the two sent each other round until the browser broke it off, a stall each time and an error. `look` says whether what stands has changed; `tell` tells the rest.
export function settled(look: () => boolean, tell: () => void): () => void {
  let looking = false;
  return () => {
    if (looking) return;   // its own telling is no news to it: the next look below is
    looking = true;
    try { for (let i = 0; i < 4 && look(); i += 1) tell(); } finally { looking = false; }
  };
}
