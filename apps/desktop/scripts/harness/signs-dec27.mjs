// THE SIGNS, DRAWN, IN ALL FOUR LOOKS (NOMAD, Dec 27; Fable, 2:32 am, with VISUAL-B's eye on each look; scripts/ui-signs.mjs, styles/72-signs.css, styles/nomad-marks.css). 2560 x 1250. Machina, Arbor and Flux in their first room, Nomad by night.
//   S1  every ×, ✕, ▾, ⌄, ▸ and ▴ that is typed on the screen stands in that look's own face of signs, and the face is there: the New window, Export, the Text menu, Notes, her World with a Card open
//   S2  what she writes in never has it: her Page, a Card, a new note
//   S3  × is as high as a small letter, so "5 × 8" is still read as times: its ink is 0.4 to 0.56 of the letter's size, and ✕ is larger
//   S4  no button with words in it stands in the browser's own letters
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { default: people } = await import('../frames/people.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 16, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const FACE = { machina: 'Machina Signs', plateau: 'Arbor Signs', flux: 'Flux Signs', nomad: 'Nomad Marks' };
const READ = (face) => `(() => { const seen = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && cs.visibility !== 'hidden' && +cs.opacity > 0.05; }, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), typed = [], drawn = []; while (w.nextNode()) { const t = w.currentNode.data; if (!/[\\u00d7\\u2715\\u25be\\u25b8\\u25b4\\u2304]/.test(t)) continue; const e = w.currentNode.parentElement; if (!e || !seen(e) || e.closest('.forward-only-editor, .board-popup-editor, .board-text, textarea, svg, .wz-read-rate, .wz-anim-speed')) continue; const f = getComputedStyle(e).fontFamily; (f.replace(/["']/g, '').startsWith(${J(face)}) ? drawn : typed).push([String(e.className).slice(0, 30) || e.tagName, t.trim().slice(0, 14), f.slice(0, 22)]); }
  const arial = [...document.querySelectorAll('button')].filter((e) => seen(e) && /[a-z]{2}/i.test(e.innerText || '') && /^["']?Arial/.test(getComputedStyle(e).fontFamily)).map((e) => [String(e.className).slice(0, 30), e.innerText.trim().slice(0, 20)]); return { typed, drawn: drawn.map((d) => d[1].replace(/[^\\u00d7\\u2715\\u25be\\u25b8\\u25b4\\u2304]/g, '')).join(''), loaded: [...document.fonts].some((f) => f.family.replace(/["']/g, '') === ${J(face)} && f.status === 'loaded'), arial }; })()`;
const INK = (face) => `(async () => { await document.fonts.load("100px '${face}'", '\\u00d7\\u2715'); const c = document.createElement('canvas').getContext('2d'); c.font = "100px '${face}'"; const h = (t) => { const m = c.measureText(t); return Math.round(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100; }; return { times: h('\\u00d7'), cross: h('\\u2715'), there: document.fonts.check("100px '${face}'", '\\u00d7') && [...document.fonts].some((f) => f.family.replace(/["']/g, '') === '${face}') }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (q, wait = 1100) => { const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 16, p[1] + 9); await sleep(60); await app.mouseMove(...p); await sleep(110); await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); await sleep(wait); return true; };
    const said = (word, q = 'button') => `[...document.querySelectorAll(${J(q)})].filter((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith(${J(word)}))`, esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600); };
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      const tag = `[${theme}]`, face = FACE[theme], typed = [], arial = [], where = []; let drawn = '', loaded = false; const hand = {};
      const look = async (at, shot = true) => { const r = await ev(READ(face)); typed.push(...r.typed.map((v) => [at, ...v])); arial.push(...r.arial.map((v) => [at, ...v])); drawn += r.drawn; loaded ||= r.loaded; where.push([at, r.drawn.length + r.typed.length]); if (FRAMES && shot) fs.writeFileSync(path.join(FRAMES, `signs-${theme}-${at.replace(/\W+/g, '-')}.png`), Buffer.from(await app.screenshot(), 'base64')); };
      const go = async (hash) => { await ev(`location.hash = ${J(hash)}; null`); await sleep(2200); await app.mouseMove(1280, 4); await sleep(300); };
      try {
        await app.emulateDpr(1, 2560, 1250); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
        await people['world-room'](app, { width: 2560, tone: 'dark', theme }); await sleep(1200); const worn = await ev("document.documentElement.getAttribute('data-theme')"); if (worn !== theme) throw new Error(`the look is ${worn}`);
        await press('[data-world-card="maren"] .wz-world-name', 1700); hand.card = await ev("(() => { const e = document.querySelector('.board-popup-editor'); return e && getComputedStyle(e).fontFamily; })()"); await look('World'); await esc();
        await go('#/page/w-page'); hand.page = await ev("getComputedStyle(document.querySelector('.forward-only-editor')).fontFamily"); await menuAt(app, 'left', 'text'); await look('Text'); await esc(); await esc();
        await press('[data-category="reorg-docs"]', 1300); await press('.wz-one-new', 1600); await look('New'); await esc(); await esc();
        await go('#/page/w-page'); await press('[data-mode-key="publish"]', 2200); await press(said('Opens the Export'), 2800); await look('Export'); await esc(); await esc();
        await go('#/page/w-page'); await press(said('Notes', '.wz-reorg-rail button'), 1200); await look('Notes', false); await press(said('New Note'), 1300); hand.note = await ev("(() => { const e = document.querySelector('.wz-note-box textarea, .wz-note-box [contenteditable]'); return e && getComputedStyle(e).fontFamily; })()"); await look('a new note', false);
      } catch (e) { where.push(['threw', String(e).slice(0, 220)]); }
      ok(`${tag} S1 every typed sign is drawn in the look's own face, in the five places`, typed.length === 0 && loaded && /×/.test(drawn) && /▾/.test(drawn) && where.filter(([, n]) => typeof n === 'number' && n > 0).length >= 4 && !where.some(([w]) => w === 'threw'), { typed: typed.slice(0, 12), n: typed.length, drawn, loaded, where });
      ok(`${tag} S2 what she writes in keeps its own letters`, Object.keys(hand).length === 3 && Object.values(hand).every((f) => f && !f.includes(face)), hand);
      const ink = await ev(INK(face)); ok(`${tag} S3 × is as high as a small letter and ✕ is larger`, ink.there && ink.times >= 0.4 && ink.times <= 0.56 && ink.cross > ink.times + 0.05, ink);
      ok(`${tag} S4 no button's words stand in the browser's own letters`, arial.length === 0 && where.length >= 5, arial.slice(0, 14));
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`SIGNS-DEC27 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
