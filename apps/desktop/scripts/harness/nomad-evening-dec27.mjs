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
const { default: people, openCard } = await import('../frames/people.mjs');
const { RULES, GROUND } = await import('../nomad-rules.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 66, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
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
      ['the Export window', async (t) => { await page(t); await press('[data-mode-key="publish"]', 2200); return press(said('Opens the Export'), 2800); }, '.wz-export'],
      ['Notes in the Back menu', async (t) => { await page(t); return menuAt(app, 'right', 'links'); }, '.wz-tutor-panel[data-open="true"] .wz-drawer-slide'],
      ['Feedback', async (t) => { await page(t); return menuAt(app, 'right', 'tutor'); }, '.wz-tutor-panel[data-open="true"] .wz-drawer-slide'],
      ['Ink', async (t) => { await page(t); return menuAt(app, 'left', 'ink'); }, '.wz-sliver[data-open="true"] .wz-drawer-slide'],
      ["the small menu at the rail's foot", async (t) => { await page(t); return press(said('Desk menu')); }, '.gh-corner-menu'],
      // SUCCESSOR (FIX, Dec 31: the count's button is named for its number first now, "Section 1 of 2. All the Sections of this page"; it is pressed by what it is). The old line:
      //> ['the Sections in the top row', async (t) => { await page(t); return press(said('All the Sections')); }, '.reorg-top-parts-drop'],
      ['the Sections in the top row', async (t) => { await page(t); return press('button[data-top-part-count]'); }, '.reorg-top-parts-drop'],
      ['every preset, in the New window', async (t) => { await page(t); await press('.wz-reorg-rail [data-category="reorg-docs"]'); await press('.wz-one-new', 1500); return press(said('Every Preset'), 1600); }, '.wz-new'],
      ['Free Write', async (t) => { await page(t, 'freewrite'); await press('[data-mode-key="freewrite"]', 2400); return ev("!!document.querySelector('.wz-dictate-mic')"); }, '.wz-dictate'],
      ["a Board's More", async (t) => { await at(app, '#/page/zb', t); return press(said('More')); }, '.wz-view-menu'],
      ["a Card's shapes", async (t) => { await at(app, '#/page/zb', t); return press('.board-box[data-box-id="c2"]', 1400); }, '.nomad-shape-strip'],
      // SUCCESSOR (FIX, Jan 1: L137's new note opens in its own window, where the Styling stands under the Aa tab). The old line:
      //> ["a Card's Styling", async (t) => { await at(app, '#/page/zb', t); await sign('card'); return press(said('Open Styling')); }, '.board-popup-dock'],
      ["a Card's Styling", async (t) => { await at(app, '#/page/zb', t); await sign('card'); await sleep(900); if (!(await ev("!!document.querySelector('.board-popup-dock')"))) await press('[data-note-tab="text"]', 900); return ev("!!document.querySelector('.board-popup-dock')"); }, '.board-popup-dock'],
      ['the Guide', async (t) => { await at(app, '#/page/zb', t); await sign('preset'); return press(said('Not Sure?'), 1800); }, '.help-panel'],
      ['a Card, opened', async (t) => { await at(app, '#/page/zb', t); await openCard(app, 'c2'); return true; }, '.board-popup'],
      ['her Notes', async (t) => { await at(app, '#/page/nn-notes', t); return true; }, '.wz-noteshome'],
      ["a tag's notes", async (t) => { await at(app, '#/tags/ch3', t); return true; }, '.wz-tagview'],
      ['Import Notes', async (t) => { await at(app, '#/import-notes', t); return true; }, '.wz-importwin' /* it was '.wz-folder', the old frame */],
      // SUPERSEDED (NOMAD, Dec 27: the import page is EXPORT's Import window now), kept verbatim:
      //>['Import into a Project', async (t) => { await at(app, `#/project/${await pid()}/import`, t); return true; }, '.import-draft'],
      ['the Import window, into a Project', async (t) => { await at(app, `#/project/${await pid()}/import`, t); await sleep(900); return ev("!!document.querySelector('.wz-importwin')"); }, '.wz-importwin'],
    ];
    for (const [W, H, tone] of [[2560, 1250, 'dark'], [2560, 1250, 'light'], [1366, 768, 'dark']]) {
      const tag = `[${W}, ${tone === 'dark' ? 'night' : 'day'}]`, read = []; await app.emulateDpr(1, W, H); await rooms(app);
      for (const [n, [name, open, q]] of PLACES.entries()) {
        let got = null; try { const did = await open(tone); await sleep(300); got = { did, ...(await ev(RULES(q))) }; if (FRAMES) fs.writeFileSync(path.join(FRAMES, `evening-${W}-${tone}-${String(n + 1).padStart(2, '0')}.png`), Buffer.from(await app.screenshot(), 'base64')); if (!n) { const g = await ev(GROUND(q)); ok(`${tag} E0 the Plan's list of presets has a ground of its own`, g?.ground > 0.85 && g.words > 100, g); } } catch (e) { got = { threw: String(e).slice(0, 200) }; }
        if (got.layers && got.did) read.push(name); ok(`${tag} E1 ${name}`, !!got.layers && got.did && Object.keys(got.bad).length === 0, got);
      }
      if (read.length < PLACES.length) console.log(`READ ${tag} not opened: ${PLACES.map((p) => p[0]).filter((p) => !read.includes(p)).join('; ')}`);
    }
    // by day the chosen line of the New window's list is the day's orange: 4.5 to 1 on its own ground
    await app.emulateDpr(1, 2560, 1250); await rooms(app); await page('light'); await press('.wz-reorg-rail [data-category="reorg-docs"]'); await press('.wz-one-new', 1500); const listed = await press('.wz-new-place button', 700), pair = await ev("(() => { const b = document.querySelector('.wz-new-list button[aria-pressed=\"true\"]'), l = b?.closest('.wz-new-list'); if (!b) return null; const L = (c) => { const m = c.match(/[\\d.]+/g).map(Number), f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); }, x = L(getComputedStyle(b).color), y = L(getComputedStyle(l).backgroundColor); return [Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100, getComputedStyle(b).color]; })()");
    ok("E4 [2560, day] what is chosen in the New window's list reads at 4.5 to 1", listed && pair?.[0] >= 4.5, { listed, pair });
    // her World: a person's Card, and Faces
    for (const tone of ['dark', 'light']) {
      const tag = `[2560, ${tone === 'dark' ? 'night' : 'day'}]`; await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); null"); await people['world-room'](app, { width: 2560, tone, theme: 'nomad' });
      for (const [n, [name, open, q]] of [["a person's Card, opened", async () => { await at(app, '#/page/w-cast', tone); await openCard(app, 'maren'); return true; }, '.board-popup'], ['Faces', async () => { await at(app, '#/who/w-cast/maren', tone); return press(said('Faces'), 6000); }, '.wz-faces']].entries()) {
        let got = null; try { const did = await open(); await sleep(400); got = { did, ...(await ev(RULES(q))) }; if (FRAMES) fs.writeFileSync(path.join(FRAMES, `evening-2560-${tone}-w${n + 1}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch (e) { got = { threw: String(e).slice(0, 200) }; }
        ok(`${tag} E1 ${name}`, !!got.layers && got.did && Object.keys(got.bad).length === 0, got);
      }
    }
    await ev("localStorage.setItem('wrizo-theme', 'machina'); null"); await app.emulateDpr(1, 2560, 1250); await rooms(app); await ev("localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/page/zb'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'Machina', timeout: 25000 }).catch(() => {}); await sleep(3000);
    const m = { did: await press(said('More')), theme: await ev("document.documentElement.getAttribute('data-theme')"), ...(await ev(RULES('.wz-view-menu'))) }; ok("E3 in Machina a Board's More keeps its line", m.theme === 'machina' && m.did && m.layers === 1 && !!m.bad['a line round a fill'], m);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-EVENING-DEC27 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
