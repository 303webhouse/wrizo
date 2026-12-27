// A FIRST CHART (INK; Fable, Dec 26, 12:39, L127): typed, changed and exported by somebody who has never made one. From a blank Page on a short laptop, Machina and Nomad, a mouse and the keys she would
// guess. Not a gate: it says what she sees at each step and takes a frame. Run: node scripts/harness/walk8-first-chart-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const unzip = (buf) => {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const out = {}; let p = buf.readUInt32LE(e + 16);
  for (let i = 0; i < buf.readUInt16LE(e + 10); i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data); p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  let room = 'machina';
  const frame = async (n) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `chart-${room}-${n}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  const say = (n, what) => console.log(`STEP ${room} ${n} :: ${J(what).slice(0, 900)}`);
  const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 5, p.y - 5); await app.mouseMove(p.x, p.y); await sleep(450); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const panel = () => ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p || p.getAttribute('data-open') !== 'true') return { open: false }; return { open: true, words: p.innerText.split('\\n').filter(Boolean).slice(0, 26), focus: (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName) }; })()");
  const block = async () => { await sleep(2600); return ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ch'); return (e?.text?.match(/```figure:chart[\\s\\S]*?```/) ?? [null])[0]; })()"); };

  for (room of ['machina', 'nomad']) {
    await app.emulateDpr(1, 1366, 625);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
    await ev(`window.wrizoTheme.set(${J(room)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
    await ev("window.wrizoCreateJournalPage({ id: 'ch', text: 'What we caught this week is below.\\n\\n', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-ch', 'drafting'); window.wrizoFlushNow(); null");
    await ev("location.hash = '#/page/ch'; null");
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1800);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");

    say('01-blank', { tabs: await ev("[...document.querySelectorAll('[id^=wz-sliver-tab-]')].map((t) => (t.getAttribute('aria-label') || t.textContent).trim())") });
    // she looks for it by name
    await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 6000);
    await app.cdp('Input.insertText', { text: 'chart' }); await sleep(600);
    say('02-find', { rows: await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.textContent.trim().slice(0, 60)).slice(0, 5)") });
    await frame('02-find');
    await ev("document.querySelector('[data-find-row=\"figures\"]')?.click(); null"); await sleep(1500);
    say('03-found', { panel: await panel(), lit: await ev("document.querySelector('.wz-lit-once')?.outerHTML.slice(0, 80) ?? null") });
    await frame('03-found');
    const pickedTab = await press('[data-middle-tab="figures"]', 1200);
    await menuAt(app, 'left', 'figures'); await sleep(700);
    say('04-figures', { pickedTab, panel: await panel() });
    await frame('04-figures');

    const made = await press('[data-figure-make="chart"]', 1500);
    say('05-chart', { made, panel: await panel(), ghost: await ev("document.querySelector('[data-chart-ghost]')?.getAttribute('data-chart-ghost') ?? null") });
    await frame('05-chart');
    // she types as into a small sheet: a name, a number, Enter to go down
    await app.typeKeys('Monday'); await app.key('Tab'); await app.typeKeys('12'); await app.key('Enter');
    await app.typeKeys('Tuesday'); await app.key('Tab'); await app.typeKeys('30'); await app.key('Enter');
    await app.typeKeys('Friday'); await app.key('Tab'); await app.typeKeys('18');
    say('06-typed', { panel: await panel(), block: await block(), focus: await ev("(document.activeElement?.getAttribute('aria-label') ?? '') + ' ' + (document.activeElement?.value ?? '')") });
    await frame('06-typed');

    await press('[data-chart-kind="pie"]', 900);
    say('07-pie', { panel: await panel(), block: await block() });
    await frame('07-pie');
    await press('[data-chart-row="1"] [data-chart-number]', 300); await app.keyCombo('a'); await app.typeKeys('45');
    say('08-changed', { block: await block() });
    await frame('08-changed');
    // she takes a row out: how?
    say('09-remove', { buttons: await ev("[...document.querySelectorAll('[data-figure-tools=chart] button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 20)") });
    await press('[data-chart-row="1"] [data-chart-name]', 300); await app.keyCombo('a'); await app.key('Backspace'); await app.key('Tab'); await app.keyCombo('a'); await app.key('Backspace');
    say('09b-emptied', { block: await block() });
    await press('[data-figure-caption-in]', 300); await app.typeKeys("The week's catch");
    say('10-caption', { block: await block() });
    await press('[data-figure-back]', 900);
    say('11-closed', { panel: await panel() });
    await frame('11-closed');

    await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
    await app.keyCombo('e', { shift: true }); await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 20000); await sleep(900);
    const files = {};
    for (const way of ['docx', 'pdf', 'html']) {
      const n = await ev('window.__blobs.length');
      await press(`[data-export-way="${way}"] .wz-export-pick`, 1800);
      if (way === 'pdf') await frame('12-pdf');
      await press('[data-export-go]', 3000); await until(`window.__blobs.length > ${n}`, way, 30000);
      const b64 = await ev("(async () => { const b = window.__blobs.at(-1); if (!b) return ''; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
      const bytes = Buffer.from(b64 ?? '', 'base64');
      if (way === 'docx') { const z = unzip(bytes), x = z['word/document.xml']?.toString('utf8') ?? ''; files.docx = { images: Object.keys(z).filter((k) => k.startsWith('word/media/')).length, caption: x.replace(/<[^>]+>/g, '').includes('catch') }; }
      else if (way === 'pdf') files.pdf = { images: (bytes.toString('latin1').match(/\/Subtype \/Image/g) ?? []).length, bytes: bytes.length };
      else { const h = bytes.toString('utf8'); files.html = { svg: (h.match(/<svg/g) ?? []).length, caption: h.includes('catch') }; }
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `chart-${room}.${way}`), bytes);
    }
    say('13-files', files);
  }
});
console.log('\nWALK8: done');
process.exit(0);
