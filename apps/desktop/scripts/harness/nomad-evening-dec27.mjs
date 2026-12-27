// AN EVENING IN NOMAD (Fable, Dec 26, 11:18 pm: "open EVERY window ... For each one question only: does this belong to the desert, or is it another theme's furniture in Nomad's colors?"; styles/nomad-evening.css; scripts/nomad-rules.mjs says the rules and where they are written).
//   E0   the Plan's list of presets has a ground of its own: its names stood on the words behind it
//   E1   each window, menu and place below: square corners, no line round a fill or in place of one, no head in small capitals, no word under 13; by night and by day, 2560 x 1250, and by night 1366 x 768
//   E2   (premise) each of them was open and read
//   E3   Machina is not touched: the same places there wear their own corners and lines as before (a Board's More has its line)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { RULES, GROUND } = await import('../nomad-rules.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 58, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (q, wait = 1100) => { const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 16, p[1] + 9); await sleep(60); await app.mouseMove(p[0], p[1]); await sleep(110); await app.mouseDown(p[0], p[1]); await sleep(80); await app.mouseUp(p[0], p[1]); await sleep(wait); return true; };
    const said = (word, q = 'button') => `[...document.querySelectorAll(${J(q)})].filter((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith(${J(word)}))`;
    const sign = async (id) => { if (!(await ev("!!document.querySelector('[data-sign-of]')"))) await press('[data-nomad-one-sign]'); return press(`[data-sign-of="${id}"]`, 1500); };
    const page = async (tone, mode = 'drafting') => { await ev(`localStorage.setItem('wrizo-mode-page-zp', '${mode}'); null`); await at(app, '#/page/zp', tone); };
    const pid = () => ev("JSON.parse(localStorage.getItem('writer-studio-projects') || '[]')[0]?.id ?? ''");
    // [its name, how it is opened, what is read]
    const PLACES = [
      ["the Plan's presets", async (t) => { await page(t); return (await menuAt(app, 'right', 'plan')) && press('.wz-tutor-panel [data-plan-presets]'); }, '.wz-back-plan-preset-list'],
      ['Publish', async (t) => { await page(t); await press('[data-mode-key="publish"]', 2200); return ev("!!document.querySelector('.reorg-pub-btn')"); }, '.reorg-pub-btn'],
      ['the Export window', async (t) => { await page(t); await press('[data-mode-key="publish"]', 2200); return press(said('Export', '.reorg-pub-btn, .reorg-pub button'), 2600); }, '.wz-export'],
      ['Notes in the Back menu', async (t) => { await page(t); return menuAt(app, 'right', 'links'); }, '.wz-tutor-panel[data-open="true"] .wz-drawer-slide'],
      ['Feedback', async (t) => { await page(t); return menuAt(app, 'right', 'tutor'); }, '.wz-tutor-panel[data-open="true"] .wz-drawer-slide'],
      ['Ink', async (t) => { await page(t); return menuAt(app, 'left', 'ink'); }, '.wz-sliver[data-open="true"] .wz-drawer-slide'],
      ["the small menu at the rail's foot", async (t) => { await page(t); return press(said('Desk menu')); }, '.gh-corner-menu'],
      ['the Sections in the top row', async (t) => { await page(t); return press(said('All the Sections')); }, '.reorg-top-parts-drop'],
      ['every preset, in the New window', async (t) => { await page(t); await press('.wz-reorg-rail [data-category="reorg-docs"]'); await press('.wz-one-new', 1500); return press(said('Every Preset'), 1600); }, '.wz-new'],
      ['Free Write', async (t) => { await page(t, 'freewrite'); await press('[data-mode-key="freewrite"]', 2400); return ev("!!document.querySelector('.wz-dictate-mic')"); }, '.wz-dictate'],
      ["a Board's More", async (t) => { await at(app, '#/page/zb', t); return press(said('More')); }, '.wz-view-menu'],
      ["a Card's shapes", async (t) => { await at(app, '#/page/zb', t); return press('.board-box[data-box-id="c2"]', 1400); }, '.nomad-shape-strip'],
      ["a Card's Styling", async (t) => { await at(app, '#/page/zb', t); await sign('card'); return press(said('Open Styling')); }, '.board-popup-dock'],
      ['the Guide', async (t) => { await at(app, '#/page/zb', t); await sign('preset'); return press(said('Not Sure?'), 1800); }, '.help-panel'],
      ['her Notes', async (t) => { await at(app, '#/page/nn-notes', t); return true; }, '.wz-noteshome'],
      ["a tag's notes", async (t) => { await at(app, '#/tags/ch3', t); return true; }, '.wz-tagview'],
      ['Import Notes', async (t) => { await at(app, '#/import-notes', t); return true; }, '.wz-folder'],
      ['Import into a Project', async (t) => { await at(app, `#/project/${await pid()}/import`, t); return true; }, '.import-draft'],
    ];
    for (const [W, H, tone] of [[2560, 1250, 'dark'], [2560, 1250, 'light'], [1366, 768, 'dark']]) {
      const tag = `[${W}, ${tone === 'dark' ? 'night' : 'day'}]`, read = []; await app.emulateDpr(1, W, H); await rooms(app);
      for (const [n, [name, open, q]] of PLACES.entries()) {
        let got = null; try { const did = await open(tone); await sleep(300); got = { did, ...(await ev(RULES(q))) }; if (FRAMES) fs.writeFileSync(path.join(FRAMES, `evening-${W}-${tone}-${String(n + 1).padStart(2, '0')}.png`), Buffer.from(await app.screenshot(), 'base64')); if (!n) { const g = await ev(GROUND(q)); ok(`${tag} E0 the Plan's list of presets has a ground of its own`, g?.ground > 0.85 && g.words > 100, g); } } catch (e) { got = { threw: String(e).slice(0, 200) }; }
        if (got.layers && got.did) read.push(name); ok(`${tag} E1 ${name}`, !!got.layers && got.did && Object.keys(got.bad).length === 0, got);
      }
      if (read.length < PLACES.length) console.log(`READ ${tag} not opened: ${PLACES.map((p) => p[0]).filter((p) => !read.includes(p)).join('; ')}`);
    }
    await ev("localStorage.setItem('wrizo-theme', 'machina'); null"); await app.emulateDpr(1, 2560, 1250); await ev("history.replaceState(null, '', '/?reorg=1#/page/zb'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'Machina', timeout: 25000 }).catch(() => {}); await sleep(3000);
    const m = { did: await press(said('More')), theme: await ev("document.documentElement.getAttribute('data-theme')"), ...(await ev(RULES('.wz-view-menu'))) }; ok("E3 in Machina a Board's More keeps its line", m.theme === 'machina' && m.did && m.layers === 1 && !!m.bad['a line round a fill'], m);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-EVENING-DEC27 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
