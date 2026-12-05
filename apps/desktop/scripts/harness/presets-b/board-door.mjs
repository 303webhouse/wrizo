// PRESETS-B (Dec 4): a Board's picker stands as doors (components/BoardPresets.tsx), and a Preset's card is on the page only once its door is open. A script for the page: open the doors in turn until that card is there.
// Resolves true when it is. A check that is about the picker itself presses the doors with a real pointer; this is for the checks that only pass through on their way to a deal.
export const openDoorFor = (id) => `(async () => { const sel = '[data-deck-id="${id}"], [data-visual-id="${id}"]';
  for (const d of ['story', 'script', 'paper', 'work', 'visual']) {
    if (document.querySelector(sel)) return true;
    const door = document.querySelector('.wz-bp [data-door="' + d + '"]');
    if (door && door.getAttribute('aria-expanded') !== 'true') { door.click(); await new Promise((r) => setTimeout(r, 250)); }
  }
  return !!document.querySelector(sel); })()`;
