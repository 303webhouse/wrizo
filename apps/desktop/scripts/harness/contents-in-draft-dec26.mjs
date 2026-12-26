// HER TABLE OF CONTENTS SHOWS WHAT IT BUILDS (NOMAD; Fable, Dec 26, 12:09 pm: "it shows on her page in Draft what it builds, with the pages the foot counts, as the Sources Section does, in its gray, until she types in it.
// Nothing is saved. Not in Free Write."). It stood empty till Publish.
//   C1  in Draft, on a collection and on a novel: the names and the pages Publish gives, one for one. Four looks
//   C2  her first word puts the list away and is hers; cleared, the list is back
//   C3  nothing is saved: the Section has no words, and its record is what it was
//   C4  not in Free Write
//   C5  what stands under her page stands under the list, and her press lands in her editor
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, T = '2026-04-01T00:00:00.000Z', EXPECTED = 17, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } }, prose = (n) => Array.from({ length: n }, (_, i) => `The ferry was late again, and nobody on the wall said a word of it to him, for the ${i + 1}th time that winter.`).join('\n\n');
const POEMS = [['cd-toc', 'Table of Contents', ''], ['cd-p1', 'Poem 1', 'Low Water\n\nAt low water the road comes up'], ['cd-p2', '', 'Salt\n\nSalt is what they called it then,'], ['cd-p3', 'Leaving', `Leaving\n\n${Array.from({ length: 60 }, (_, i) => `line ${i + 1}${i % 4 === 3 ? '\n' : ''}`).join('\n')}`], ['cd-notes', 'Notes', 'For Ida.']];
const NOVEL = [['cd-ntoc', 'Table of Contents', ''], ['cd-c1', 'Chapter 1', prose(24)], ['cd-c2', 'Chapter 2', prose(30)], ['cd-c3', 'Chapter 3', prose(4)]];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft("!!document.querySelector('.forward-only-editor')"); await sleep(3200); }, tab = async (m, wait = 3000) => { await ev(`document.querySelector('.desk-mode-tab[data-mode-key="${m}"]')?.click(); null`); await sleep(wait); };
    const list = () => ev("[...document.querySelectorAll('[data-built-contents] .wz-toc-line')].map((e) => [e.textContent.trim(), +(e.dataset.p ?? 0)])"), published = () => ev("[...document.querySelectorAll('.reorg-pub-scroll .wz-toc-row')].filter((e) => !e.hasAttribute('data-off')).map((e) => [e.textContent.trim(), +(e.getAttribute('data-p') ?? 0)])"), kept = (id) => ev(`(() => { const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === '${id}'); return e ? [e.text, e.updatedAt] : null; })()`);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['nomad', 'machina', 'plateau', 'flux']) {
      const tag = `[${theme}]`; await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", 25000); await sleep(1300);
      await ev(`(() => { const W = window, set = (name, type, rows) => { const p = W.wrizoCreateProject(name, 'creative'); W.wrizoPatchProject(p.id, { docSettings: { menuType: type } }); rows.forEach(([id, n, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: ${J(T)}, source: 'page', origin: 'project', projectId: p.id, orderIndex: i }); W.wrizoPatchEntry(id, { pageSettings: { ...${J(PS)}, ...(n ? { name: n } : {}) } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }); }; set('Low Water', 'poem', ${J(POEMS)}); set('The Late Ferry', 'story', ${J(NOVEL)}); W.wrizoFlushNow(); return true; })()`);
      const got = []; for (const id of ['cd-toc', 'cd-ntoc']) { await go(id); const was = await kept(id), a = await list(); if (FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `contents-${theme}-${id}.png`), Buffer.from(await app.screenshot(), 'base64')); } const under = await ev("(() => { const l = document.querySelector('[data-built-contents]')?.getBoundingClientRect(), f = document.querySelector('[data-part-foot]')?.getBoundingClientRect(), r = document.querySelector('.wz-toc-line')?.getBoundingClientRect(), hit = r && document.elementFromPoint(r.left + 20, r.top + r.height / 2); return l && f && r ? [Math.round(l.bottom), Math.round(f.top), !!hit?.closest('.forward-only-editor')] : null; })()"); await tab('publish', 4500); const b = await published(); await tab('draft', 1500); got.push({ id, a, b, under, same: J(await kept(id)) === J(was) }); }
      ok(`${tag} C1 in Draft her Contents says what Publish says, names and pages, for a collection and a novel`, got.every((g) => g.a?.length >= 3 && J(g.a) === J(g.b) && g.a.every((x) => x[1] > 0)) && got[0].a[0][0] === 'Low Water' && got[0].a[1][0] === 'Salt', got);
      ok(`${tag} C5 what stands under her page stands under the list, and a press on it is a press in her editor`, got.every((g) => g.under && g.under[1] >= g.under[0] - 1 && g.under[2]), got.map((g) => g.under));
      await go('cd-toc'); await ev("document.querySelector('.forward-only-editor').focus(); null"); await app.typeKeys('My own list'); await sleep(500); const typed = [await list(), await ev("document.querySelector('.forward-only-editor').innerText.trim()")]; for (let i = 0; i < 11; i += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }); } await sleep(2600); const back = await list();
      ok(`${tag} C2 her first word puts it away and is hers; cleared, it is back`, typed[0].length === 0 && typed[1] === 'My own list' && back.length === got[0].a.length, { typed, back });
      await tab('freewrite', 2500); const free = await list(); ok(`${tag} C3, C4 nothing was saved by showing it, and Free Write shows none`, got.every((g) => g.same) && free.length === 0, { same: got.map((g) => g.same), free });
    }
    ok('C0 (premise) every look was read', count === 16, count);
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`CONTENTS-IN-DRAFT-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
