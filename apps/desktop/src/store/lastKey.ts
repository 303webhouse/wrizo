// WHEN SHE LAST PRESSED A LETTER. The mark `data-wz-writing` stays until her mouse moves, and the store hears of her words only seconds after them; a room that waits for her to pause (Nomad's land, its walk and its turning light) asks here. One number is written at a key, nothing else: no
// listener, no event (components/useChromeDissolve.ts, noteWrite).
let at = -1e9;
export const letterPressed = (): void => { at = performance.now(); };
export const sinceALetter = (): number => performance.now() - at;
