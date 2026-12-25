// EXPORT: WITH CHANGES SHOWN, in the window (the Wrizors' picture 4; Track Changes' kept copy, store/track.ts). Word alone; off each time the window opens.
//   CW1  a Page Track Changes follows, Word chosen: the switch is there, off, with her count; no line about cut words yet, and the picture is unmarked
//   CW2  on: it says the words she took out go with the file, and the small page shows them struck and the new ones with a line under them
//   CW3  Export Word writes Word's own del and ins, the author empty
//   CW4  off again when the window opens again, and after another way is chosen
//   CW5  nothing is saved by it: her Page's row is what it was
//   CW6  no switch on a Page Track Changes does not follow, on PDF, or As a Submission
//   CW7  a book with an Index: the file's Index is still Word's one field, and nothing shows as changed but what she changed
//   CW0  every page opened and every control was reached
// Run: node scripts/harness/export-win-changes-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['CW1', 'CW2', 'CW3', 'CW4', 'CW5', 'CW6', 'CW7', 'CW0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const KEPT = ['The tide had gone out at dawn and did not come back.', 'Odren waited on the quay with his coat over his arm.', 'Nobody came for him that day.'].join('\n\n');
const NOW = ['The tide had gone out at first light and did not come back.', 'Odren waited on the quay with his coat over his arm.', 'Nobody came for him that day.', 'The bell rang twice.'].join('\n\n');
const NOTE = 'The words you took out go with the file.';

/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk }); await sleep(600); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const spy = () => ev(`(() => { window.__dl = []; window.__blobs = []; if (window.__spied) return null; window.__spied = 1;
    HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
  const word = async () => {
    await ev('window.__blobs.length = 0; null');
    await press('[data-export-window] [data-export-go]', 400);
    if (!(await until("window.__blobs.some((b) => b.type.startsWith('application/vnd'))", 'the Word file', 30000))) return {};
    const got = await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.type.startsWith('application/vnd')).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); })()");
    return unzip(Buffer.from(got, 'base64'));
  };
  const choose = (w, wait = 700) => press(`[data-export-way="${w}"] .wz-export-pick`, wait);
  const look = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const s = w.querySelector('[data-switch="exportChanges"]'), pv = w.querySelector('[data-export-preview]');
    const tag = (t) => [...(pv?.querySelectorAll(t) ?? [])].map((e) => ({ s: e.textContent, deco: getComputedStyle(e).textDecorationLine }));
    return { offered: !!s, on: s?.getAttribute('aria-checked') ?? null, n: w.querySelector('[data-export-changes-n]')?.textContent ?? null, note: w.querySelector('[data-export-changes-note]')?.textContent ?? null,
      marked: !!pv?.querySelector('[data-export-marked]'), del: tag('del'), ins: tag('ins') }; })()`);
  const open = async () => {
    const was = await ev("!!document.querySelector('[data-export-window]')");
    if (!was) { await app.keyCombo('e', { shift: true }); await sleep(900); }
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 10000))) shut.push('window');
    await choose('docx');
  };
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(id);
    await sleep(1200);
  };
  const close = async () => { await stroke('Escape', 'Escape', 27); await until("!document.querySelector('[data-export-window]')", 'closed', 5000); };

  const tag = Date.now().toString(36);
  const tracked = `cw-${tag}-a`, plain = `cw-${tag}-b`, ch = `cw-${tag}-c`, ix = `cw-${tag}-i`;
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: ${J(tracked)}, text: ${J(NOW)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: ${J(plain)}, text: ${J(NOW)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:01.000Z' });
    W.wrizoPatchEntry(${J(tracked)}, { pageSettings: ${J({ ...PS, name: 'Low Water', track: { at: '2026-04-02', words: KEPT } })} });
    W.wrizoPatchEntry(${J(plain)}, { pageSettings: ${J({ ...PS, name: 'Unfollowed' })} });
    W.wrizoFlushNow(); return null; })()`);
  await fresh();
  await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
  await fresh();
  await spy();
  const row = () => ev(`(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') ?? '[]').find((e) => e.id === ${J(tracked)}) ?? null); })()`);

  // ---- CW1: offered, off
  await goto(tracked);
  const before = await row();
  await open();
  const a = await look();
  ok('CW1 Word on a followed Page shows the switch, off, with her count and no line about cut words; the small page is unmarked', a?.offered && a.on === 'false' && a.n === '2' && !a.note && !a.marked && !a.del.length, a);
  await frame('changes-off-machina-night-2560');

  // ---- CW2: on
  await press('[data-export-window] [data-switch="exportChanges"]', 900);
  const b = await look();
  ok('CW2 on: it says the words she took out go with the file, and the small page shows them struck and the new ones with a line under them',
    b?.on === 'true' && b.note === NOTE && b.marked && b.del.some((d) => d.s === 'dawn' && d.deco.includes('line-through')) && b.ins.some((i) => i.s === 'first light' && i.deco.includes('underline')) && b.ins.some((i) => i.s.includes('The bell rang twice.')), b);
  await frame('changes-on-machina-night-2560');

  // ---- CW3: the file
  const files = await word();
  const xml = files['word/document.xml'] ?? '';
  ok('CW3 Export Word writes Word\'s own del and ins, with an empty author and no date', /<w:del w:id="\d+" w:author=""><w:r>(?:(?!<\/w:r>).)*<w:delText[^>]*>dawn</.test(xml) && /<w:ins w:id="\d+" w:author=""><w:r>(?:(?!<\/w:r>).)*<w:t[^>]*>first light</.test(xml) && !/w:date=/.test(xml), { said: xml.slice(-900) });

  // ---- CW4: off again
  await close();
  await open();
  const c = await look();
  await press('[data-export-window] [data-switch="exportChanges"]', 700);
  await choose('pdf');
  const onPdf = await look();
  await choose('docx');
  const d = await look();
  ok('CW4 off again when the window opens again, and after another way is chosen', c?.on === 'false' && !c.marked && d?.on === 'false' && !d.marked, { again: c?.on, back: d?.on });
  await close();

  // ---- CW5: nothing of hers is saved by it. What the window has always kept is the way she last sent the Page out (reorg/exportMemory.ts), which Export Word writes here as anywhere
  const after = await row();
  const A = JSON.parse(before ?? 'null'), B = JSON.parse(after ?? 'null');
  const differ = Object.keys({ ...A, ...B }).filter((k) => J(A?.[k]) !== J(B?.[k]));
  const { export: keptWas = null, ...setWas } = A?.pageSettings ?? {}, { export: keptNow = null, ...setNow } = B?.pageSettings ?? {};
  ok('CW5 nothing is saved by it but the way she last sent it out: her words, her kept copy and her settings are what they were',
    !!A && !!B && differ.every((k) => k === 'pageSettings' || k === 'updatedAt') && J(setWas) === J(setNow) && Object.keys(keptNow ?? {}).every((k) => k === 'last') && !/change|show/i.test(J(keptNow ?? {})), { differ, keptWas, keptNow });

  // ---- CW6: where it isn't
  await open();
  await press('[data-export-window] [data-switch="exportSubmission"]', 700);
  const sub = await look();
  await press('[data-export-window] [data-switch="exportSubmission"]', 500);
  await close();
  await goto(plain);
  await open();
  const e = await look();
  await frame('changes-none-2560');
  await close();
  ok('CW6 no switch on a Page it does not follow, on PDF, or As a Submission', e?.offered === false && onPdf?.offered === false && sub?.offered === false, { plain: e?.offered, pdf: onPdf?.offered, submission: sub?.offered });

  // ---- CW7: with an Index going out too
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); const pid = p.id ?? p;
    W.wrizoCreateJournalPage({ id: ${J(ch)}, text: ${J(NOW)}, source: 'page', origin: 'project', projectId: pid, createdAt: '2026-04-01T00:00:02.000Z' });
    W.wrizoCreateJournalPage({ id: ${J(ix)}, text: '', source: 'page', origin: 'project', projectId: pid, createdAt: '2026-04-01T00:00:03.000Z' });
    W.wrizoPatchEntry(${J(ch)}, { orderIndex: 0, pageSettings: ${J({ ...PS, name: 'The Quay', track: { at: '2026-04-02', words: KEPT } })} });
    W.wrizoPatchEntry(${J(ix)}, { orderIndex: 1, pageSettings: ${J({ ...PS, name: 'Index' })} });
    W.wrizoPatchProject(pid, { docSettings: { index: ${J({ v: 1, entries: { quay: { term: 'quay', at: '2026-04-02' }, tide: { term: 'tide', at: '2026-04-02' } } })} } });
    W.wrizoFlushNow(); return null; })()`);
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  await spy();
  await goto(ch);
  await open();
  await press('[data-export-window] [data-switch="exportChanges"]', 900);
  const booked = (await word())['word/document.xml'] ?? '';
  const within = (kind) => [...booked.matchAll(new RegExp(`<w:${kind} [^>]*[^/]>([\\s\\S]*?)</w:${kind}>`, 'g'))].map((m) => [...m[1].matchAll(/<w:(?:t|delText)(?: [^>]*)?>([^<]*)</g)].map((x) => x[1]).join('')).join('|');
  ok('CW7 with an Index: Word\'s one INDEX field, and only what she changed shows as changed', /<w:instrText[^>]*> ?INDEX /.test(booked) && within('del') === 'dawn' && within('ins').replace(/\|/g, '') === 'first lightThe bell rang twice.', { del: within('del'), ins: within('ins'), index: /INDEX/.test(booked) });
  await close();

  // a picture by day, on a laptop
  await goto(tracked);
  await app.emulateDpr(1, 1366, 768);
  await ev("window.wrizoTheme.set('plateau'); null"); await sleep(600);
  await open();
  await press('[data-export-window] [data-switch="exportChanges"]', 900);
  await frame('changes-on-plateau-day-1366');
  await close();
  ok('CW0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached, shut });
});

for (const name of NAMES) {
  const c = checks.find((x) => x.name.startsWith(`${name} `)) ?? { name, pass: false, detail: 'never reached' };
  console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
}
const failed = NAMES.filter((n) => !checks.find((c) => c.name.startsWith(`${n} `))?.pass);
console.log(failed.length === 0 ? `\nEXPORT-WIN-CHANGES-LIVE-DEC24 VERIFY: PASS (${NAMES.length} checks)` : `\nEXPORT-WIN-CHANGES-LIVE-DEC24 VERIFY: FAIL - ${failed.length} of ${NAMES.length} not passed`);
process.exit(failed.length === 0 ? 0 : 1);
