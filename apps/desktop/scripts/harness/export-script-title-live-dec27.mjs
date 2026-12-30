// A SCREENPLAY WITH NO TITLE PAGE (EXPORT, L131; Fable, Dec 27, 5:30: "one line in Before You Export, "This Script Has No Title Page", with "Add One". The approved Section lists stay.")
//   ST1  a script with no Title Page: Before You Export says so, with "Add One"
//   ST2  pressed: the window shuts, the script has a Title Page Section, and she is on it
//   ST3  opened again from there, the line is gone
//   ST4  This Page of a made script goes without one by its own rule: nothing is said there
// Run: node scripts/harness/export-script-title-live-dec27.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const W = '[data-export-window]', LINE = `${W} [data-bx-line="noTitlePage"]`;
    const press = async (sel, wait = 800) => { const there = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
    const open = async (id, fresh = true) => {
      if (fresh) {
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
        await ev(`location.hash = '#/page/${id}'; null`);
        await until(`location.hash.includes('/page/${id}') && !!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')`, 'the script', 45000);
        await sleep(1500);
      }
      await app.keyCombo('e', { shift: true }); await sleep(900);
      return until(`!!document.querySelector('${W} [data-export-way]')`, 'the window', 15000);
    };
    const line = () => ev(`(() => { const e = document.querySelector(${J(LINE)}); return e ? { words: e.querySelector('span')?.textContent ?? '', add: e.querySelector('.wz-export-bx-add')?.textContent ?? '' } : null; })()`);
    const titles = () => ev("(() => { const P = window.wrizoParts, me = P.partById('sc'); return P.partsOfDoc(me.docId).parts.filter((p) => p.template === 'title').map((p) => p.id); })()");   // asked of the app
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `script-title-${name}.png`), Buffer.from(data, 'base64')); };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Harbor'), b = W.wrizoCreateBinder('Night Ferry', 'essay', d.id, 'academic');
      const rows = [['scene', 'INT. FERRY - NIGHT'], ['action', 'The deck is empty, and the engine hums under everything.']];   // (a script's words live in script.scenes)
      W.wrizoCreateJournalPage({ id: 'sc', createdAt: '2026-12-27T00:00:00.000Z', origin: 'project', source: 'page', projectId: b.id, orderIndex: 0, pageType: 'script', text: rows.map((r) => r[1]).join('\\n\\n') });
      const scenes = []; rows.forEach(([t, text], i) => { const el = { id: 'sc-' + i, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
      W.wrizoPatchEntry('sc', { script: { v: 1, scenes }, pageSettings: { name: 'The Crossing' } }); return W.wrizoFlushNow(); })()`);

    const up = await open('sc');
    await press(`${W} [data-export-way="pdf-script"] .wz-export-pick`);
    const said = await line(); await frame('line-2560');
    ok('ST1 a script with no Title Page: Before You Export says so, with "Add One"', up && said?.words === 'This Script Has No Title Page' && said?.add === 'Add One', { up, said });

    await press(`${W} [data-export-way="pdf-page"] .wz-export-pick`);
    const onPage = await line();
    await press(`${W} [data-export-way="pdf-script"] .wz-export-pick`);
    await press(LINE, 2000);
    const gone = !(await ev(`!!document.querySelector(${J(W)})`)), at = await ev('location.hash'), made = await titles();
    ok('ST2 pressed: the window shuts, the script has a Title Page, and she is on it', gone && made.length === 1 && at.endsWith(`/page/${made[0]}`), { gone, at, made });
    await frame('added-2560');

    await ev('window.wrizoFlushNow()'); await sleep(300);
    const again = await open('sc');
    await press(`${W} [data-export-way="pdf-script"] .wz-export-pick`);
    const after = await line();
    ok('ST3 opened again, the line is gone', again && after === null, { again, after });
    ok('ST4 This Page of a made script says nothing of it', said !== null && onPage === null, { onPage });
  });
} catch (e) {
  console.log(`FAIL  ${e && e.stack ? e.stack : e}`);
  fails += 1;
}
console.log(fails || count !== 4 ? `\nEXPORT-SCRIPT-TITLE-LIVE-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (4 expected)` : `\nEXPORT-SCRIPT-TITLE-LIVE-DEC27 VERIFY: PASS ${count}/4`);
process.exit(fails || count !== 4 ? 1 : 0);
