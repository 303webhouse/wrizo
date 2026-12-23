// TRUST: FRAMES OF A SOURCE CARD'S BOXES (Cite step 2). 2560 x 1250 first, then 1366; four themes, day and night. A camera, not a check. Not for a train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 300)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const SIZES = [[2560, 1250], [1366, 768]];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-source-card-dec23-frames');
const BIB = '@article{cole2019, author={Cole, Ben and Vale, Mira}, title={Two clocks, one harbour}, journal={Harbour Studies}, volume={14}, number={2}, pages={88--107}, year={2021}, doi={10.1000/hs.14}}';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(FRAMES, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    const room = (theme, label) => ev(theme === 'flux' ? `window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${label}' }); true` : `document.documentElement.setAttribute('data-room', '${label}'); true`);
    const press = async (sel, wait) => { const at = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (at) { await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); } await sleep(wait); };
    for (const [w, h] of SIZES) {
      await app.emulateDpr(1, w, h);
      for (const [theme, name] of THEMES) for (const [label, read] of ROOMS) {
        const tag = `${name}-${label}-${w}`;
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad-tour-seen','1');" : ''} true`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoParts && !!window.wrizoDocSettings", { label: 'seams', timeout: 30000 }).catch(() => {});
        await ev(`(() => { window.wrizoCreateJournalPage({ id: 'sc', text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoParts.setPartTemplate('sc', 'bibliography'); window.wrizoParts.renamePart('sc', 'References'); window.wrizoDocSettings.set('sc', { styleGuide: 'apa' }); localStorage.setItem('wrizo-mode-page-sc', 'drafting'); window.wrizoFlushNow(); return null; })()`);
        await ev("history.replaceState(null, '', '/#/page/sc'); true"); await app.reload();
        await app.waitFor("!!document.querySelector('[data-title-templates] [data-template-pick=\"import\"]')", { label: 'import', timeout: 25000 }).catch(() => {}); await sleep(900);
        await press('[data-title-templates] [data-template-pick="import"]', 700);
        if (await ev("!!document.querySelector('[data-refs-paste]')")) await app.setText(BIB, '[data-refs-paste]');
        await sleep(200); await press('[data-refs-read]', 700); await press('[data-refs-add]', 3000);
        const board = await ev("(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const b = all.find((x) => x.pageType === 'board' && (x.boxes || []).some((y) => y.cardKind === 'source')); return b ? b.id : null; })()");
        await ev(`history.replaceState(null, '', '/#/page/${board}'); true`); await app.reload();
        await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]')", { label: 'board', timeout: 25000 }).catch(() => {});
        await room(theme, read); await sleep(1200);
        const at = await ev("(() => { const el = document.querySelector('.board-canvas [data-box-id]'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
        if (at) { await app.doubleClick(at.x, at.y); await sleep(1400); }
        await app.mouseMove(w - 40, h - 40); await sleep(200);
        await shot(`source-card-${tag}.png`);
        const n = await ev("document.querySelectorAll('.board-popup [data-card-field]').length");
        ok(`[${tag}] the Card is open with its boxes`, n === 12, n);
      }
    }
  });
} catch (e) { ok('the camera ran', false, e && e.message); }
console.log(`\nTRUST-FRAMES-SOURCE-CARD-DEC23 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
