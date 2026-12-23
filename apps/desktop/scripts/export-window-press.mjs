// THE PUBLISH SHEET'S FIVE EXPORT BUTTONS WENT INTO THE EXPORT WINDOW (Machina; Fable, Dec 23). A check that pressed one gets the same file by the window's own arrow; where a theme still has the row, its button.
export const outOf = (kind) => `(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const old = document.querySelector('[data-reorg-pub] [data-pub-export="${kind}"]'); if (old) { if (old.disabled) return false; window.__said = ''; old.click(); return true; }
  const door = document.querySelector('[data-reorg-pub] [data-pub-window]'); if (!door) return false; door.click(); await wait(400);
  const arrow = document.querySelector('[data-export-quick="${kind}"]'); if (arrow) { arrow.click(); await wait(900); }
  window.__said = document.querySelector('[data-export-said]')?.textContent || '';
  document.querySelector('[data-export-close]')?.click(); await wait(200); return !!arrow; })()`;

// what Publish offers, by name: its own row where a theme still has it, else the window's five cards
export const rowOf = `(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
  const row = [...document.querySelectorAll('[data-reorg-pub] [data-pub-export]')].map((b) => ({ k: b.getAttribute('data-pub-export'), t: b.textContent.trim(), seen: seen(b) }));
  if (row.length) return row;
  document.querySelector('[data-reorg-pub] [data-pub-window]')?.click(); await wait(500);
  const cards = [...document.querySelectorAll('[data-export-way]')].map((c) => ({ k: c.getAttribute('data-export-way'), t: c.querySelector('.wz-export-name').textContent.trim(), seen: seen(c) }));
  document.querySelector('[data-export-close]')?.click(); await wait(200); return cards; })()`;

// the three text formats' names on the window's cards, and the word on the sheet's one door to it
export const cardsOf = `(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const door = document.querySelector('[data-reorg-pub] [data-pub-window]'); if (!door) return {};
  const word = door.textContent.trim(); door.click(); await wait(500);
  const name = (k) => document.querySelector('[data-export-way="' + k + '"] .wz-export-name')?.firstChild?.textContent.trim() || '';
  const out = { door: word, md: name('md'), txt: name('txt'), html: name('html') };
  document.querySelector('[data-export-close]')?.click(); await wait(200); return out; })()`;
