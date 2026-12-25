// BRING IN NAMES HER PROJECT AS EVERY LIST DOES (EXPORT, found on Fable's walk, Dec 25: an empty account's Bring In asked "Which project?" and offered one,
// "Top Drawer", a name she sees nowhere else: her lists call it "My Project").
//   IP1  the picker offers her one Project by the name the list wears
//   IP2  picked, the screen says she is bringing it to that name
//   IP3  the plan says where it lands by that name
//   IP4  and so does the line that says it is done
//   IP1, IP2 superseded the same day (Fable: with one Project there is no question); IP5  with two she is asked
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const draft = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ip-')), 'Tide Notes.txt');
fs.writeFileSync(draft, 'The boats come home at dusk and she counts them from the gallery.\n\nOne is late.\n');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    const press = async (sel, wait = 800) => { let p = null; for (let i = 0; i < 25 && !p; i += 1) { p = await at(sel); if (!p) await sleep(200); } if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(40); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const words = () => ev("(document.querySelector('.import-draft') || document.body).innerText");

    for (const look of ['machina', 'plateau']) {
      const tag = `[${look} 1366]`;
      try {
        await app.emulateDpr(1, 1366, 768);
        await app.goto('/journal');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null");
        await app.reload();
        await app.waitFor("!!localStorage.getItem('wz.owner') && /top-set-/.test(localStorage.getItem('writer-studio-projects') || '')", { label: 'her first Project', timeout: 30000 });
        await ev(`window.wrizoTheme?.set(${J(look)}); window.machina2Clock?.('23:00'); null`);
        await ev("location.hash = '#/import'; null");
        // SUPERSEDED (EXPORT, Dec 25; Fable, on the walk's find 8: "with one Project there is no question"). As these stood:
        //> await app.waitFor("!!document.querySelector('.import-binder')", { label: 'the picker' });
        //> await sleep(700);
        //> const picks = await ev("[...document.querySelectorAll('.import-binder')].map((b) => b.textContent.trim())");
        //> const one = await words();
        //> ok(`${tag} IP1 the picker offers her one Project by the name the list wears`, picks.length === 1 && picks[0] === 'My Project' && !/Top Drawer/i.test(one), { picks, one });
        //> await press('.import-binder', 1200);
        //> const two = await words();
        //> ok(`${tag} IP2 picked, the screen says she is bringing it to that name`, /My Project/i.test(two) && !/Top Drawer/i.test(two), two);
        await app.waitFor("!!document.querySelector('[data-import-open]')", { label: 'open a file' }).catch(() => {});
        await sleep(700);
        const asked = await ev("({ picks: document.querySelectorAll('.import-binder').length, open: !!document.querySelector('[data-import-open]') })");
        const two = await words();
        ok(`${tag} IP1 [successor] with one Project there is no question: "Open a File" stands at once`, asked.picks === 0 && asked.open, { asked, two });
        const eyebrow = await ev("document.querySelector('.import-eyebrow')?.textContent || ''");
        ok(`${tag} IP2 [successor] the screen says she is bringing it to that Project, by the name the list wears`, /→ My Project$/.test(eyebrow.trim()) && !/Top Drawer/i.test(two), { eyebrow, two });
        const doc = await app.cdp('DOM.getDocument', { depth: -1 });
        const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
        await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId ?? node.result?.nodeId, files: [draft] });
        await app.waitFor("!!document.querySelector('[data-file-go]')", { label: 'the plan', timeout: 30000 });
        await sleep(700);
        const where = await ev("document.querySelector('[data-file-where]')?.textContent || ''");
        const three = await words();
        ok(`${tag} IP3 the plan says where it lands by that name`, !/Top Drawer/i.test(three) && where.length > 0, { where, three });
        await press('[data-file-go]', 800);
        await app.waitFor("!!document.querySelector('[data-file-done]')", { label: 'done', timeout: 30000 });
        await sleep(500);
        const done = await ev("document.querySelector('[data-file-done]')?.textContent || ''");
        ok(`${tag} IP4 and so does the line that says it is done`, /My Project/.test(done) && !/Top Drawer/i.test(done), done);
        // two Projects, and the question stands as it did (the screen chooses when it opens, so she leaves it first)
        await ev("window.wrizoCreateProject('Second Book'); window.wrizoFlushNow(); location.hash = '#/journal'; null");
        await sleep(700);
        await ev("location.hash = '#/import'; null");
        await app.waitFor("!!document.querySelector('.import-binder')", { label: 'the picker' }).catch(() => {});
        await sleep(500);
        const both = await ev("[...document.querySelectorAll('.import-binder')].map((b) => b.textContent.trim()).sort()");
        ok(`${tag} IP5 with two Projects she is asked which, as before`, J(both) === J(['My Project', 'Second Book']), both);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  }, { label: 'export-import-place-dec25' });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-IMPORT-PLACE-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
