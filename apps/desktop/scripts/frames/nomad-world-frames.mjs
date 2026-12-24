// nomad-world-frames.mjs - the World room in Nomad beside the Wrizors' pictures 01, 02 and 06a. PRESETS-B's own world (people.mjs), worn in Nomad; -s is 1366 x 768, else 2560 x 1250. Run with tones=dark,light.
import people from './people.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shoot = (screen, w, after, rest = [w / 2, 6]) => async (app, ctx) => {
  process.env.WS_REORG = '1'; process.env.WS_PLACE = '1';
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); null");
  await people[screen](app, { ...ctx, theme: 'nomad', width: w });
  if (after) await app.evalJs(after);
  await app.mouseMove(...rest); await sleep(2600);
  console.log('WORLD', screen, w, await app.evalJs("JSON.stringify([document.documentElement.dataset.theme, document.documentElement.dataset.nomadRoom, location.hash.slice(0, 9), document.querySelector('.wz-world')?.dataset.tier, [...document.querySelectorAll('.wz-world-panel, .wz-split-board-wrap, .board-popup, .nomad-here, .wz-world-pages, .nomad-door')].map((e) => { const r = e.getBoundingClientRect(); return [String(e.className).split(' ').pop(), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })])"));
};
export default {
  warm: shoot('world-room', 1366), room: shoot('world-room', 2560), 'room-s': shoot('world-room', 1366), card: shoot('world-room-card', 2560), 'card-s': shoot('world-room-card', 1366), first: shoot('world-first', 2560), 'first-s': shoot('world-first', 1366),
  beside: shoot('world-room', 2560, "document.querySelector('[data-world-split=\"all\"]')?.click(); null"), 'beside-s': shoot('world-room', 1366, "document.querySelector('[data-world-split=\"all\"]')?.click(); null"),
  rail: shoot('world-room', 1366, "document.querySelector('.nomad-here')?.click(); null", [40, 560]),
};
