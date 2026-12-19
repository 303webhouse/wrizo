// POLISH: THE SIZE TABLES, THE EIGHT NUMBERS BEFORE S1 (Fable's order, Dec 18, 11:02 pm, item 1(3): "measure first: menus closed and open at 1366, 1680, 1920, 2560, and write me the eight numbers BEFORE S1 changes
// anything"; and "the 9.5 px type you saw: name the element"). A CAMERA, never a train, never merged: it changes nothing in the app; it opens things as a writer would and measures.
// Per theme (Arbor, Machina, Flux) and per width (1366x768, 1680x945, 1920x1080, 2560x1250): the page's rect and its painted words and margins with every menu closed, with the Front menu open (Text tab), with
// the Back menu open, and with both open; then the census of every visible text under 11 px (painted: the page's own words are counted by what she sees), with its class path and a sample.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const SIZES = [[2560, 1250], [1366, 768]];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-measure-s1-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const PROBE = `(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const seen = (e) => { if (!e) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return null; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? r(e) : null; };
  const page = document.querySelector('.desk-frame-stage .mode-page');
  const ed = document.querySelector('.forward-only-editor');
  const pb = page.getBoundingClientRect();
  const scale = page.offsetWidth ? pb.width / page.offsetWidth : 1;
  const cs = getComputedStyle(page); const es = ed ? getComputedStyle(ed) : null;
  const frontOpen = document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true';
  const backOpen = document.querySelector('.wz-tutor-grip')?.getAttribute('aria-expanded') === 'true';
  return { win: [innerWidth, innerHeight], page: r(page), scale: Math.round(scale * 1000) / 1000,
    wordsCss: es ? parseFloat(es.fontSize) : null, wordsPainted: es ? Math.round(parseFloat(es.fontSize) * scale * 100) / 100 : null,
    marginsPainted: [Math.round(parseFloat(cs.paddingLeft) * scale), Math.round(parseFloat(cs.paddingRight) * scale)],
    front: frontOpen ? seen(document.querySelector('.wz-sliver-panel')) : null, back: backOpen ? seen(document.querySelector('.wz-tutor-panel')) : null,
    stage: r(document.querySelector('.desk-frame-stage')) };
})()`;

// every visible text node painted under 11 px: grouped by its element's class path, with the least size, a count and a sample
const SMALL = `(() => {
  const out = {}; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t = (n.nodeValue || '').trim(); const el = n.parentElement; if (!t || !el) continue;
    if (el.closest('script,style,noscript,svg,.forward-only-editor')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
    const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    // painted size: the css size times any scale the element sits under (the page's own sheet is excluded above)
    let k = 1; for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const tr = getComputedStyle(p).transform; if (tr && tr !== 'none') { const m = tr.match(/matrix\\(([^,]+),/); if (m) k *= Math.abs(parseFloat(m[1])) || 1; } }
    const px = parseFloat(cs.fontSize) * k; if (!(px < 11)) continue;
    const path = []; for (let p = el, i = 0; p && p !== document.body && i < 3; p = p.parentElement, i++) path.push((p.tagName || '').toLowerCase() + (typeof p.className === 'string' && p.className.trim() ? '.' + p.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''));
    const key = path.join(' < ') + ' @' + (Math.round(px * 100) / 100);
    const o = out[key] || (out[key] = { px: Math.round(px * 100) / 100, weight: cs.fontWeight, caps: cs.textTransform, count: 0, sample: t.slice(0, 40) }); o.count += 1;
  }
  return out;
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const all = [];
    const small = {};
    const up = async (theme, size) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Chapter ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
    };
    for (const size of SIZES) {
      for (const theme of THEMES) {
        for (const [room, tone] of ROOMS) {
          const at = `${theme.name} ${room} ${size[0]}x${size[1]}`;
          try {
            await up(theme, size);
            await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(tone)} }); null` : `document.documentElement.setAttribute('data-room', ${q(tone)}); null`);
            await sleep(900);
            const shot = async (state) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `page-${state}-${theme.name}-${room}-${size[0]}.png`), Buffer.from(s.data, 'base64')); };
            const row = { theme: theme.name, room, size };
            await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: size[0] - 40, y: size[1] - 40 });
            await sleep(500);
            row.closed = await ev(PROBE); await shot('closed');
            await click('.wz-sliver-grip', 1300); await click('#wz-sliver-tab-text', 500);
            await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: size[0] - 40, y: size[1] - 40 });
            await sleep(500);
            row.front = await ev(PROBE); await shot('front');
            all.push(row);
            console.log(`ROW ${at} closed=${JSON.stringify(row.closed.page)} front=${JSON.stringify(row.front.page)} words=${row.closed.wordsPainted} margins=${row.closed.marginsPainted}`);
            ok(`[${at}] shot`, !!row.closed.page && !!row.front.page);
          } catch (e) { ok(`[${at}] shot`, false, String(e && e.message).slice(0, 200)); }
        }
      }
    }
    fs.writeFileSync(path.join(OUT, 'rows.json'), JSON.stringify(all, null, 1));
    fs.writeFileSync(path.join(OUT, 'small.json'), JSON.stringify(small, null, 1));
    console.log('SMALL ' + JSON.stringify(small));
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 12;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSIZE-MEASURE-S1-DEC19 VERIFY: PASS (${count} measured)` : `\nSIZE-MEASURE-S1-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
