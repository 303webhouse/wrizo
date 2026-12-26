// A PICTURE'S CAPTION GOES INTO THE CAPTION (INK; walk 5, Dec 26: the words landed in her text). A paper Page with a table, a real picture file, real presses and keys.
//   PC1  the Picture button, then the Caption box pressed and typed in as soon as it is there: the words are the picture's caption, and none of them is in her text
// Run: node scripts/harness/figures-picture-caption-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 2;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const DIR = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'piccap-'));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 1200) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 6, p.y - 6); await app.mouseMove(p.x, p.y); await sleep(700);   // (the menu is faded while she types: her pointer wakes it before she presses, as a hand does)
  await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const setFiles = async (selector, files) => { const doc = await app.cdp('DOM.getDocument', { depth: 0 }); const node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector }); if (!node.nodeId) return false; await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files }); return true; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("typeof window.wrizoCreateProject === 'function'", 'the seams');
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
  await ev(`(() => { const W = window, p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: 'pc', text: ${J('What the boat carried is below.\n\n```figure:table Cargo\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n```\n\n')}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-pc', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/pc'; null");
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1200);
  const k = await ev(`(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#2C6E8F'; g.fillRect(0, 0, 640, 400); return c.toDataURL('image/png').split(',')[1]; })()`);
  const stored = () => ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'pc')?.text ?? ''; })()");
  const look = () => ev("(() => { const i = document.querySelector('[data-figure-caption-in]'); return { there: !!i, value: i?.value ?? null, focused: document.activeElement === i, active: (document.activeElement?.tagName ?? '') + '.' + String(document.activeElement?.className ?? '').slice(0, 30), open: document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') }; })()");
  const run = async (n, words) => {
    const file = path.join(DIR, `p${n}.png`); fs.writeFileSync(file, Buffer.from(k, 'base64'));
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await sleep(300); await app.key('Enter'); await sleep(600);
    await menuAt(app, 'left', 'figures'); await until("!!document.querySelector('[data-figure-file]')", 'the makes', 8000);
    const had = (await stored()).split('](file:').length;
    await setFiles('[data-figure-file]', [file]);
    await until("!!document.querySelector('[data-figures] [data-figure-caption-in]')", 'the caption box', 15000);
    await sleep(n === 1 ? 100 : 2500);   // at once, and after a moment
    await press('[data-figure-caption-in]', 200);
    const before = await look();
    await app.typeKeys(words); await sleep(2800);
    const after = await look(), text = await stored();
    const line = (text.match(/!\[[^\n]*\]\(file:[^\n]*/g) ?? [])[n - 1] ?? '';
    const loose = text.split('\n').some((l) => l.startsWith(words.slice(0, 6)));
    ok(`PC${n}: the Caption box ${n === 1 ? 'pressed as soon as it is there' : 'pressed a moment later'} takes her words, and her text takes none`, had >= 1 && line.includes(words.split(' ')[0]) && !loose, { before, after, line, text: text.slice(-200) });
    await press('[data-figure-back]', 900);
  };
  await run(1, 'Dawn over the quay');
  await run(2, 'Noon over the quay');
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFIGURES-PICTURE-CAPTION VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFIGURES-PICTURE-CAPTION VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
