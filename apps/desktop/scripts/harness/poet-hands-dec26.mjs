// A POET'S HANDS (NOMAD; Fable, Dec 26, 10:34 am: "a poet's evening in Nomad ... at 1366 x 625 by night. What stops the hands, worst first"). Real keys, no mouse.
//   P1  from Publish, "draft" in Find or Do brings the keyboard back to her words: what she types next is hers (it stayed on the tab, and Esc did not take it off)
//   P2  "sections" puts the keyboard on her own row, and Alt with an arrow moves that poem
//   P3  a collection's Contents lists the poems she began with Ctrl + Enter by the title at the head of each, with their pages, and "Poem 1" by its first line
//   P4  a poem of stepped lines and white space has as many pages in the PDF as the foot of her Page says
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, EXPECTED = 8;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 800)}`}`); };
const STAIR = 'down\n\tand down\n\t\tand down\nto the wet door\n\t(it was never locked)', LONG = Array.from({ length: 12 }, () => STAIR).join('\n\n') + '\n\n\n\n' + Array.from({ length: 6 }, () => 'The tide has nothing to add.').join('\n\n\n');
const VK = { Enter: 13, Escape: 27, ArrowUp: 38, ArrowDown: 40, End: 35 };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, { shift = false, ctrl = false, alt = false, wait = 80 } = {}) => { const text = k === 'Enter' && !ctrl ? '\r' : undefined, vk = VK[k] ?? k.toUpperCase().charCodeAt(0), p = { key: k, code: /^[a-z]$/i.test(k) ? 'Key' + k.toUpperCase() : /^\d$/.test(k) ? 'Digit' + k : k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: (alt ? 1 : 0) | (ctrl ? 2 : 0) | (shift ? 8 : 0) }; await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...p, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(wait); };
    const type = async (s) => { for (const ch of s) { if (ch === '\n') await key('Enter', { wait: 25 }); else await app.typeKeys(ch); } };
    const box = async (q, pick) => { await key('k', { ctrl: true, wait: 800 }); await type(q); await sleep(500); const r = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.innerText.replace(/\\s+/g, ' ').trim())"), at = pick ? r.findIndex((x) => pick.test(x)) : 0; for (let k = 0; k < at; k += 1) await key('ArrowDown'); await key('Enter', { wait: 2400 }); return r.slice(0, 3); };
    const words = () => ev("(document.querySelector('.forward-only-editor')?.innerText ?? '').replace(/\\u200b/g, '')"), onWords = () => ev("!!document.activeElement?.classList.contains('forward-only-editor')"), order = () => ev("[...document.querySelectorAll('[data-part-row] .reorg-parts-name')].map((e) => (e.value ?? e.innerText).trim())");
    await app.emulateDpr(1, 1366, 625);
    for (const theme of ['nomad', 'machina']) {
      const tag = `[${theme}]`; await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", 25000); await sleep(1500);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'poet-')); await app.enableDownloads(dir);
      const steps = [await box('poetry collection', /Poetry Collection/)]; await sleep(800); steps.push(await box('poem 1', /^Poem 1/)); await type('At low water the road comes up'); await sleep(2300);
      for (const name of ['Salt', 'Ferry']) { await key('Enter', { ctrl: true, wait: 2000 }); await type(`${name}\n\n${name} is what they called it then.`); await sleep(2400); }
      steps.push(await box('publish')); await sleep(1500); const rows = await ev("[...document.querySelectorAll('.reorg-pub-scroll .wz-toc-row')].map((e) => [e.textContent.trim(), +(e.getAttribute('data-p') ?? 0)])");
      // (successor, Dec 26, L126: what has nothing in it stays home, the unnamed Title Page and Notes with it, so the first poem is on page 2 and Notes on none; Fable, 12:17 pm.) The line before, verbatim:
      //>ok(`${tag} P3 the Contents lists the two poems begun with Ctrl + Enter by their titles, on pages of their own`, J(rows?.slice(0, 4)) === J([['At low water the road comes up', 3], ['Salt', 4], ['Ferry', 5], ['Notes', 6]]), { rows, steps });
      ok(`${tag} P3 the Contents lists the two poems begun with Ctrl + Enter by their titles, on pages of their own`, J(rows?.slice(0, 4)) === J([['At low water the road comes up', 2], ['Salt', 3], ['Ferry', 4], ['Notes', 0]]), { rows, steps });
      const r1 = await box('draft', /^Draft/), held = await onWords(), was = await words(); await type('x'); await sleep(200); const now = await words(); await key('z', { ctrl: true, wait: 300 }); ok(`${tag} P1 from Publish, "draft" brings the keyboard back to her words`, held && now.length === was.length + 1, { r1, held, was: was.slice(0, 40), now: now.slice(0, 40) });
      const r2 = await box('sections', /^Sections/); await sleep(900); const row = await ev("(() => { const a = document.activeElement; return a?.matches('[data-part-row]') ? [a.getAttribute('aria-current'), a.innerText.replace(/\\s+/g, ' ').trim()] : [null, a?.innerText?.slice(0, 40) ?? null]; })()"), a = await order(); await key('ArrowUp', { alt: true, wait: 1200 }); const b = await order(); ok(`${tag} P2 "sections" lands on her own row, and Alt with an arrow moves it`, row[0] === 'true' && /Ferry/.test(row[1]) && a.indexOf('Ferry') - b.indexOf('Ferry') === 1, { r2, row, a, b });
      await key('Escape', { wait: 700 }); await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'poet-long', text: ${J(LONG)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'journal' }); W.wrizoPatchEntry('poet-long', { pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, menuType: 'poem' } }); localStorage.setItem('wrizo-mode-page-poet-long', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/poet-long'; return true; })()`); await soft("document.querySelector('.forward-only-editor')?.innerText.includes('wet door')"); await sleep(3000);
      const foot = await ev("+(document.querySelector('.wz-pagecount')?.dataset.pageM ?? 0)"); await ev("document.querySelector('.forward-only-editor').focus(); null"); await key('E', { ctrl: true, shift: true, wait: 2200 }); await key('2', { wait: 900 }); await key('Enter', { wait: 7000 }); const f = fs.readdirSync(dir).find((n) => /\.pdf$/.test(n)), leaves = f ? +(fs.readFileSync(path.join(dir, f)).toString('latin1').match(/\/Type ?\/Pages\b[^>]*\/Count (\d+)|\/Count (\d+)[^>]*\/Type ?\/Pages\b/)?.slice(1).find(Boolean) ?? 0) : null;
      ok(`${tag} P4 the PDF of a stepped poem has the pages the foot says`, foot > 1 && leaves === foot, { foot, leaves, f });
    }
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`POET-HANDS-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
