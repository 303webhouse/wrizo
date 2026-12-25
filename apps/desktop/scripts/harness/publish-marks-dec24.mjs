// PUBLISH-MARKS-DEC24. Publish lies over her Page, so nothing drawn beside her words stands on it (Fable, Dec 24, 3:48 pm: her Comment numbers stayed on the page beside the wrong lines).
//   M1  (control) in Draft the Comment's number stands in the margin
//   M2  Publish: no number, no Comment box and no marks bar; the sheet is there
//   M3  back from Publish the number stands again, and her words and her note are as they were
//   M4  the same from Revise
//   M5  with the Comment's box open, Publish takes it away too
// Run: node scripts/harness/publish-marks-dec24.mjs   (from apps/desktop, built)
process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default'; process.env.WS_ARBOR2 = 'default';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}  ${J(detail)}`); };
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'publish-marks-dec24');

const ID = 'pm-page';
const TEXT = 'The tide had gone out further than anyone could remember.\nHe had meant to be gone by now.\nBelow him a girl was walking out across the flats with a bucket.\nShe did not look up.';
const WORDS = 'gone by now';
const AT = TEXT.indexOf(WORDS);
const MARK = { id: 'pm1', q: WORDS, pre: TEXT.slice(Math.max(0, AT - 24), AT), post: TEXT.slice(AT + WORDS.length, AT + WORDS.length + 24), c: 1, note: 'Why did he stay?', at: '2026-12-01T00:00:00.000Z', h: AT };

try {
  fs.mkdirSync(OUT, { recursive: true });
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function'", 'the app', 60000); };
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await fresh();
    await ev("history.replaceState(null, '', '/?reorg=1#/'); null"); await fresh();
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(ID)}, text: ${J(TEXT)}, projectId: null, origin: 'journal', source: 'page', createdAt: '2026-12-01T00:00:00.000Z' }); W.wrizoPatchEntry(${J(ID)}, { pageSettings: { marks: [${J(MARK)}] } });
      localStorage.setItem('wrizo-mode-page-' + ${J(ID)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await ev(`location.hash = '#/page/${ID}'; null`);
    await until("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);

    const beside = () => ev(`({ numbers: document.querySelectorAll('[data-mark-number],[data-mark-more]').length, box: !!document.querySelector('[data-mark-box]'), bar: !!document.querySelector('[data-marks]'), sheet: !!document.querySelector('[data-reorg-pub]') })`);
    const strip = async (key) => { const pressed = await ev(`(() => { const b = document.querySelector('.desk-mode-strip [data-mode-key="${key}"]'); if (!b) return false; b.click(); return true; })()`); await sleep(1100); return pressed; };
    const kept = () => ev(`({ text: document.querySelector('.forward-only-editor')?.textContent, note: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(ID)})?.pageSettings?.marks || [])[0]?.note })`);
    const shot = async (name) => { fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };

    const d = await beside();
    ok('M1 (control) in Draft the Comment\'s number stands in the margin', d.numbers === 1 && !d.sheet, d);
    await shot('draft');

    const went = await strip('publish');
    const p = await beside();
    await shot('publish');
    ok('M2 Publish: no number, no Comment box, no marks bar; the sheet is there', went && p.sheet && p.numbers === 0 && !p.box && !p.bar, p);

    await strip('publish');
    const back = await beside();
    const k = await kept();
    ok('M3 back from Publish the number stands again; her words and her note are as they were', !back.sheet && back.numbers === 1 && k.text === TEXT && k.note === MARK.note, { back, k });

    await strip('revise');
    const r = await beside();
    await strip('publish');
    const rp = await beside();
    await strip('publish');
    const rb = await beside();
    ok('M4 from Revise too: the number in Revise, none in Publish, back after', r.numbers === 1 && rp.sheet && rp.numbers === 0 && !rp.box && !rb.sheet && rb.numbers === 1, { r, rp, rb });

    await ev("document.querySelector('[data-mark-number]')?.click(); null"); await sleep(700);
    const open = await beside();
    await strip('publish');
    const shut = await beside();
    ok('M5 with the Comment\'s box open, Publish takes it away too', open.box && shut.sheet && !shut.box && shut.numbers === 0, { open, shut });
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push(false); }
const failed = checks.filter((c) => !c).length;
console.log(failed || !checks.length ? `\nPUBLISH-MARKS-DEC24 VERIFY: FAIL - ${failed}/${checks.length}` : `\nPUBLISH-MARKS-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || !checks.length ? 1 : 0);
