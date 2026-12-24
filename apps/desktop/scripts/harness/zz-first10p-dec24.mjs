// POLISH: A CAMERA, never merged. The first ten minutes of a new writer's world (Fable, Dec 24, 6:36 am), every step by a real press, a picture and the controls in sight after each.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'first10-dec24');
const THEMES = (process.env.WALK_THEMES || 'plateau').split(',');
const SIZES = (process.env.WALK_SIZES || '2560x1250').split(',').map((s) => s.split('x').map(Number));
const missed = [];
let shots = 0;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 40), timeout: ms }); return true; } catch { return false; } };
    for (const [W, H] of SIZES) for (const theme of THEMES) {
      const tag = `${W}-${theme}`;
      let n = 0;
      const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${tag}-${String(++n).padStart(2, '0')}-${name}.png`), Buffer.from(s.data, 'base64')); shots += 1; };
      // what can be pressed or typed in right now, one short line each
      const dump = async (step) => { const list = await ev(`(() => { const out = []; for (const e of document.querySelectorAll('button, input, textarea, [contenteditable=true], [role=button], [role=option], [role=menuitem], [role=menuitemradio], [role=tab]')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || getComputedStyle(e).visibility === 'hidden') continue; const d = [...e.attributes].filter((a) => a.name.startsWith('data-') && a.name !== 'data-testid').map((a) => a.name.slice(5) + (a.value ? '=' + a.value.slice(0, 16) : '')).slice(0, 3).join(' '); out.push((d || e.className.toString().split(' ')[0] || e.tagName) + ' "' + (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || '').trim().slice(0, 30) + '"'); } return out.slice(0, 90); })()`); console.log(`SEEN ${tag} ${step} :: ${list.join(' | ')}`); };
      const find = (sel, word) => `[...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden'${word ? ` && (e.textContent || e.getAttribute('aria-label') || '').trim().toLowerCase().includes(${J(word.toLowerCase())})` : ''})`;
      const press = async (sel, { word, wait = 1100, label = sel } = {}) => {
        const pt = await ev(`(() => { const b = ${find(sel, word)}; if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
        if (!pt) { missed.push(`${tag} ${label}: not in sight`); return false; }
        await app.mouseMove(pt.x, pt.y); await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(wait);
        return true;
      };
      const type = async (text) => { await app.cdp('Input.insertText', { text }); await sleep(500); };
      const step = async (name, act) => { try { await act(); } catch (e) { missed.push(`${tag} ${name}: ${String((e && e.message) || e).slice(0, 160)}`); } await app.mouseMove(3, 3); await sleep(500); await shot(name); await dump(name); };
      try {
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
        await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/'); null");
        await app.reload();
        await until("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
        await sleep(1200);
        await step('arrival', async () => {});
        await step('new', async () => { await until("!!document.querySelector('[data-door=write], .wz-btn')", 25000); await sleep(1500); if (!(await press('[data-door=write]', { wait: 3000, label: 'Write on arrival' }))) await press('.wz-btn', { word: 'New', wait: 2500, label: 'New on arrival' }); });
        await step('leave-free-write', async () => { await press('[data-flux3-leave]', { wait: 2000, label: 'Leave Free Write' }); });
        await step('projects', async () => { await press('[data-reorg-rail] [data-category=reorg-projects]', { label: 'Projects on the rail' }); });
        await step('new-project', async () => { await press('[data-new=project]', { label: 'New Project' }); });
        await step('worldbuilding', async () => { await press('[data-guide] [data-guide-option=worldbuilding]', { label: 'Worldbuilding' }); });
        await step('project-made', async () => { await press('[data-guide] [data-guide-start]', { wait: 3000, label: 'Start' }); });
        await step('world', async () => { await press('[data-world-door]', { wait: 2600, label: 'the World door' }); });
        await step('map-door', async () => { await press('[data-world-first="map"]', { wait: 2600, label: 'the empty Map door' }); });
        await step('randomize', async () => { if (!(await press('[data-beginning="terrain"]', { wait: 6000, label: 'Randomize Terrain' }))) { await press('[data-dice-mark]', { label: 'the dice' }); await press('[data-dice-tool="terrain"]', { wait: 6000, label: 'terrain in the dice' }); } });
        await step('keep', async () => { await press('[data-terrain-keep]', { wait: 3000, label: 'Keep' }); });
        await step('place-brush', async () => { if (!(await ev("!!document.querySelector('[data-draw-tray]')"))) await press('[data-beginning="draw"]', { label: 'Draw Terrain' }); await press('[data-draw-tool="place"]', { label: 'the Place brush' }); });
        await step('place-put', async () => { const at = await ev("(() => { const s = document.querySelector('[data-draw-sheet]'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.45), y: Math.round(r.top + Math.min(r.height, innerHeight - r.top) * 0.42) }; })()"); if (!at) { missed.push(`${tag} a Place: no sheet`); return; } await app.mouseDown(at.x, at.y); await sleep(50); await app.mouseUp(at.x, at.y); await sleep(1200); });
        await step('place-named', async () => { await type('Saltmarsh'); await app.key('Enter'); await sleep(1500); await press('[data-draw-close]', { label: 'close Draw Terrain' }); });
        await step('dice', async () => { await press('[data-dice-mark]', { label: 'the dice' }); });
        await step('place-rolled', async () => { await press('[data-dice-tool="roll"]', { label: 'the roll tool' }); await press('[data-dice-set="place"]', { label: 'Place' }); await press('[data-dice-go]', { label: 'Roll' }); });
        await step('names', async () => { await press('[data-dice-tool="names"]', { label: 'names' }); if (await press('[data-dice-samples]', { wait: 300, label: 'the sounds line' })) await type('Maren, Hesper, Jory, Varn'); await press('[data-dice-go]', { label: 'Roll names' }); });
        await step('name-taken', async () => { await press('[data-dice-name]', { wait: 1800, label: 'a rolled name' }); });
        await step('world-again', async () => { if (!(await ev(`!!${find('[data-world-panel="people"]')}`))) await press('[data-world-door]', { wait: 2600, label: 'the World door again' }); });
        await step('person', async () => { if (!(await press('[data-world-first="people"]', { wait: 1600, label: 'first Person' }))) await press('[data-world-add="people"]', { wait: 1600, label: 'add Person' }); await type('Maren Oake'); });
        await step('face-tray', async () => { await press('[data-dice-mark]', { label: 'the dice' }); await press('[data-dice-tool="people"]', { wait: 2500, label: 'Silhouettes' }); });
        await step('face-picked', async () => { const at = await ev("(() => { const s = document.querySelector('[data-ppl-sheet]'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.5), y: Math.round(r.top + r.height * 0.55), w: r.width }; })()"); if (!at) { missed.push(`${tag} a figure: no tray`); return; } for (const dx of [0, 36, -36, 72, -72]) { await app.mouseDown(at.x + dx, at.y); await sleep(50); await app.mouseUp(at.x + dx, at.y); await sleep(700); if (await ev("!!document.querySelector('[data-ppl-keep]:not([disabled])')")) break; } });
        await step('face-kept', async () => { await press('[data-ppl-keep]:not([disabled])', { wait: 1800, label: 'Keep the face' }); });
        await step('person-after', async () => { await app.key('Escape'); await sleep(700); if (!(await ev(`!!${find('[data-world-panel="people"]')}`))) await press('[data-world-door]', { wait: 2600, label: 'the World door' }); await press('[data-world-card]', { wait: 1600, label: 'her Person' }); });
        await step('event-one', async () => { await app.key('Escape'); await sleep(700); if (await ev(`!!${find('[data-world-other="timeline"]')}`)) await press('[data-world-other="timeline"]', { label: 'Timeline' }); if (!(await press('[data-world-first="timeline"]', { wait: 1500, label: 'first Event' }))) await press('[data-world-add="timeline"]', { wait: 1500, label: 'add Event' }); await type('Ledger 371'); await app.key('Enter'); await sleep(300); await type('The Glass Abbey is founded'); });
        console.log(`POPUP ${tag} ` + JSON.stringify(await ev("(() => [...document.querySelectorAll('[role=dialog] textarea, [role=dialog] input, [role=dialog] [contenteditable=true], [role=dialog] .board-popup-body, [role=dialog] .board-popup-strip')].map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.tagName, String(e.className).slice(0, 40), Math.round(r.width), Math.round(r.height), c.visibility, c.display]; }))()")));
        await step('event-tab', async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 }); await sleep(300); await type('TYPED-AFTER-SHIFT-TAB'); });
        await step('event-two', async () => { await app.key('Escape'); await sleep(900); await press('[data-world-add="timeline"]', { wait: 1500, label: 'add a second Event' }); await type('Ledger 398'); await app.key('Enter'); await sleep(300); await type('The flood'); });
        await step('second-person', async () => { await app.key('Escape'); await sleep(700); if (await ev(`!!${find('[data-world-other="people"]')}`)) await press('[data-world-other="people"]', { label: 'People' }); await press('[data-world-add="people"]', { wait: 1600, label: 'add a second Person' }); await type('Jory Oake'); await sleep(600); await app.key('Escape'); await sleep(900); await press('[data-world-card]', { word: 'Maren', wait: 1600, label: 'Maren again' }); });
        await step('parent-set', async () => { const got = await ev("(() => { const s = [...document.querySelectorAll('[role=dialog] select')].find((x) => [...x.options].some((o) => /Jory/.test(o.textContent))); if (!s) return null; const o = [...s.options].find((x) => /Jory/.test(x.textContent)); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, o.value); s.dispatchEvent(new Event('change', { bubbles: true })); return s.closest('[data-card-field]')?.textContent.slice(0, 40) || 'set'; })()"); console.log(`PARENT ${tag} ${got}`); await sleep(900); });
        await step('boards', async () => { await app.key('Escape'); await sleep(700); await press('[data-reorg-rail] [data-category=plan]', { wait: 1500, label: 'Boards on the rail' }); });
        await step('people-board', async () => { await press('.wz-reorg-projects button, .wz-cascade button, [data-reorg-rail] ~ * button, aside button, [class*=cascade] button', { word: 'People', wait: 2500, label: 'the People Board' }); });
        await step('family-chart', async () => { await press('[data-view="chart"]', { wait: 2500, label: 'the family chart' }); });
        await step('world-after', async () => { await app.key('Escape'); await sleep(1500); });
        await step('back-to-page', async () => { if (!(await press('[data-world-pages]', { wait: 2600, label: 'Pages' }))) { await press('[data-reorg-rail] [data-category=reorg-docs]', { label: 'Pages on the rail' }); } });
      } catch (e) { missed.push(`${tag}: ${String((e && e.message) || e).slice(0, 200)}`); }
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); missed.push('harness'); }
missed.forEach((m) => console.log('MISSED ' + m));
console.log(shots > 0 ? `\nZZ-FIRST10: PASS (1 checks) - ${shots} pictures, ${missed.length} missed` : '\nZZ-FIRST10: FAIL - 1/1');
process.exit(shots > 0 ? 0 : 1);
