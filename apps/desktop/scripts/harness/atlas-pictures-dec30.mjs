// PICTURES OF THE NEW MAP over a Map Board, for Fable's eyes (MAPS, Dec 30): four looks and two windows. It checks that each map stood, and that in each theme a place, a typed name and the Eraser work.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_WEBGL: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'shots') : process.env.WS_SHOTS;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let stood = 0, worked = 0;

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 60000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const meta = { id: 'as-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
  for (const [theme, w, h, dpr] of [['plateau', 2048, 1152, 1.25], ['nomad', 1366, 768, 1], ['flux', 2048, 1152, 1.25], ['machina', 2048, 1152, 1.25]]) {
    await app.emulateDpr(dpr, w, h);
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await app.goto('/');
    await q(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme',${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} localStorage.setItem('wrizo-atlas','1'); null`);
    await q("history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 'the seams');
    await q(`window.wrizoCreateJournalPage({ id: 'as-map', text: 'The Salt Road', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J([meta])}, source: 'page', origin: 'journal' }); window.wrizoFlushNow(); location.hash = '#/page/as-map'; null`);
    if (!(await until("!!document.querySelector('[data-atlas][data-stands]')", 'the map stands', 90000))) continue;
    stood += 1;
    // what is painted behind the middle of the map, told in the log (a sheet that should not show is found here)
    if (theme === 'flux') console.log('behind ' + await q(`(() => { const h = document.querySelector('[data-atlas]'), r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return JSON.stringify([...document.querySelectorAll('body, body *')].filter((e) => { if (h.contains(e)) return false; const b = e.getBoundingClientRect(); return b.width > 600 && b.height > 300 && b.left <= x && b.right >= x && b.top <= y && b.bottom >= y; }).map((e) => { const c = getComputedStyle(e), was = getComputedStyle(e, '::before'), after = getComputedStyle(e, '::after'); return { e: e.tagName + '.' + String(e.getAttribute('class') ?? '').slice(0, 80), bg: c.backgroundColor, img: c.backgroundImage.slice(0, 60), vis: c.visibility, before: was.content === 'none' ? '' : was.backgroundColor + ' ' + was.backgroundImage.slice(0, 40), after: after.content === 'none' ? '' : after.backgroundColor + ' ' + after.backgroundImage.slice(0, 40), cleared: e.hasAttribute('data-atlas-clear') }; }).filter((v) => v.e.startsWith('CANVAS') || v.e.startsWith('svg') || v.bg !== 'rgba(0, 0, 0, 0)' || v.img !== 'none' || v.before || v.after)); })()`));
    await sleep(4000);
    if (OUT) fs.writeFileSync(path.join(OUT, `${theme}-${w}-empty.png`), Buffer.from(await app.screenshot(), 'base64'));
    const tap = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`);
    const save = async (name) => { if (OUT) fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); console.log(`picture ${name}`); };
    await tap('[data-atlas-act=dice]');
    await sleep(9000);
    await save(`${theme}-${w}-rolled`);
    await tap('[data-atlas-tool=site]');
    await sleep(1500);
    const c = await q("(() => { const r = document.querySelector('[data-atlas] canvas').getBoundingClientRect(); return { x: Math.round(r.left + r.width * .5), y: Math.round(r.top + r.height * .42) }; })()");
    await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); await app.mouseUp(c.x, c.y);
    await sleep(9000);
    await save(`${theme}-${w}-place`);
    // and in this theme too: a place stands, a name of hers is typed, and the Eraser takes it
    const count = (is) => q(`(window.wrizoAtlas?.things() ?? []).filter((t) => t.is === ${J(is)}).length`);
    const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
    const places = await count('place');
    await tap('[data-atlas-tool=words]');
    await sleep(1500);
    await press(c.x, c.y + 90);
    if (await until("!!document.querySelector('.wz-atlas-typing')", 'the line to write on', 15000)) { await app.typeKeys('Vale of Salt'); await app.key('Enter'); }
    await until("(window.wrizoAtlas?.things() ?? []).some((t) => t.is === 'name')", 'the name', 30000);
    const named = await count('name');
    await sleep(3000);
    await save(`${theme}-${w}-named`);
    await tap('[data-atlas-tool=rub]');
    await sleep(1500);
    await q("[...document.querySelectorAll('[data-atlas] .wz-atlas-chip')].find((b) => b.textContent.trim() === 'Words')?.click(); null");   // the Eraser takes woods until she says otherwise
    await sleep(1000);
    await press(c.x, c.y + 90);
    await until("!(window.wrizoAtlas?.things() ?? []).some((t) => t.is === 'name')", 'the name gone', 30000);
    const left = await count('name');
    const good = places > 0 && named > 0 && left === 0;
    if (good) worked += 1;
    console.log(`${good ? 'PASS' : 'FAIL'}  ${theme}: a place, a typed name, and the Eraser  [${J({ places, named, left })}]`);
  }
});

const pass = stood === 4 && worked === 4;
console.log(pass ? '\nATLAS-PICTURES-DEC30 VERIFY: PASS (8 checks)' : `\nATLAS-PICTURES-DEC30 VERIFY: FAIL - ${8 - stood - worked}/8 failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nATLAS-PICTURES-DEC30 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(pass ? 0 : 1);
