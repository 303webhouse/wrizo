// ARBOR'S DAY ROOM: NO WORD ON A LIGHT MENU IN THE CHOSEN COLOUR AT LESS THAN 4.5 TO 1 (Fable, Dec 4, 5:41 pm: the chosen face's name read at 1.6 to 1.9).
// Every menu is opened by a real pointer, its folds opened, and every word she can see there that wears the brass is measured against the ground it stands on. Night is read too: it passes today and must stay.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');   // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'arbor-day-choice');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

const MENUS = '.wz-sliver-panel, .wz-tutor-panel, .wz-cascade-panel, .wz-theme-picker, [data-doc-menu], .wz-split-menu, .reorg-top-drop';
// every word on a menu that wears the brass (or sits chosen in a list), with its contrast against the ground under it
const READ = `(() => {
  const parse = (s) => { const m = (String(s).match(/-?[0-9.]+(e-?[0-9]+)?/g) || []).map(Number); const k = String(s).startsWith('color(') ? 255 : 1; return { r: (m[0] || 0) * k, g: (m[1] || 0) * k, b: (m[2] || 0) * k, a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const mix = (over, under) => ({ r: over.r * over.a + under.r * (1 - over.a), g: over.g * over.a + under.g * (1 - over.a), b: over.b * over.a + under.b * (1 - over.a), a: 1 });
  const ground = (el) => { const layers = []; for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a > 0) layers.push(c); if (c.a > 0.99) break; }
    return layers.reverse().reduce((under, over) => mix(over, under), { r: 255, g: 255, b: 255, a: 1 }); };
  const brass = (c) => c.r > 190 && c.g > 100 && c.g < 190 && c.b < 90;
  const seen = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const out = [];
  for (const menu of document.querySelectorAll(${J(MENUS)})) for (const e of [menu, ...menu.querySelectorAll('*')]) {
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' ').replace(/\\s+/g, ' ').trim();
    if (!/[A-Za-z0-9?]/.test(own) || !seen(e)) continue;
    const st = getComputedStyle(e); const ink = parse(st.color);
    if (!brass(ink)) continue;
    const g = ground(e); const a = lum(mix(ink, g)), b = lum(g);
    out.push({ word: own.slice(0, 32), cls: (e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || (e.parentElement && e.parentElement.getAttribute('class')) || '').trim().split(/\\s+/)[0]).slice(0, 44), ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100, light: lum(g) > 0.35 });
  }
  return out; })()`;

for (const room of ['day', 'night']) {
  const found = new Map(); let screens = 0; const missed = []; let face = null;
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const look = (find) => `(() => { const el = (${find}); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y);
      return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)) }; })()`;
    const press = async (find) => {
      let at = null;
      for (let i = 0; i < 6; i += 1) { at = await ev(look(find)); if (at && at.seen) break; await sleep(300); }
      if (!at || !at.seen) return false;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
      await sleep(800);
      return true;
    };
    const read = async (id) => {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 760, button: 'none', pointerType: 'mouse' });
      await sleep(300);
      let fresh = 0;
      for (const f of await ev(READ)) { const k = `${f.cls}|${f.word}`; const had = found.get(k); if (!had || f.ratio < had.ratio) { found.set(k, { ...f, screen: id }); fresh += 1; } }
      // the two screens that carried the brass are always pictured, so there is an after to set beside the before
      if (fresh || id === 'page-front-text-opened' || id === 'rail-settings') fs.writeFileSync(path.join(FRAMES, `${room}-${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
      screens += 1;
    };
    const q = (s) => `[...document.querySelectorAll(${J(s)})].find((e) => e.getClientRects().length)`;
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      page('ac-1', 'Chapter One\\nThe rain had not stopped for three days.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
      page('ac-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: .08, y: .08, w: .2, h: .12, z: 0, text: 'The flood' }] });
      W.wrizoFlushNow(); return true; })()`);
    const visit = async (id, ready = '.desk-frame-stage') => {
      await ev(`localStorage.setItem('wrizo-theme','plateau'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
      await app.reload();
      await app.waitFor(`!!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, { label: id, timeout: 25000 }).catch(() => missed.push(`${id} did not open`));
      await ev(`document.documentElement.setAttribute('data-room', '${room === 'day' ? 'light' : 'dark'}'); true`);
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      await sleep(1500);
    };
    // open every fold, one press at a time
    const folds = async (root) => { for (let i = 0; i < 8; i += 1) { if (!(await press(`[...document.querySelectorAll('${root} [aria-expanded="false"]')].filter((e) => !e.matches('.wz-help, [role="tab"], select, input, [data-door], [data-doc-kind]') && e.getBoundingClientRect().width > 1 && !e.dataset.swept).map((e) => (e.dataset.swept = '1', e))[0]`))) break; } };
    const side = async (which, id) => {
      const grip = which === 'front' ? '.wz-sliver-grip' : '.wz-tutor-grip'; const open = which === 'front' ? '.wz-sliver[data-open="true"]' : '.wz-tutor-panel[data-open="true"]';
      if (!(await ev(`!!document.querySelector('${open}')`)) && !(await press(`document.querySelector('${grip}')`))) { missed.push(`${id} ${which} menu`); return; }
      const ids = await ev(`[...document.querySelectorAll('.wz-drawer-tabbar [role="tab"]')].filter((e) => e.getBoundingClientRect().width > 1 && (e.id.startsWith('wz-tutor') === ${which === 'back'})).map((e) => e.id)`);
      for (const tab of (ids.length ? ids : [null])) {
        // [EXPORT, Dec 25] the Edge: the open menu's own tab is not pressed again (that shuts it)
        if (tab && !(await ev(`(() => { const t = document.getElementById(${J(tab)}); const p = document.querySelector(${J(which === 'back' ? '.wz-tutor-panel' : '.wz-sliver')}); return !!t && !!p && p.getAttribute('data-open') === 'true' && t.getAttribute('aria-selected') === 'true'; })()`)) && !(await press(`document.getElementById(${J(tab)})`))) continue;
        const name = `${id}-${which}-${tab ? tab.replace(/^.*-tab-/, '') : 'only'}`;
        await read(name);
        await folds(which === 'front' ? '.wz-sliver-panel' : '.wz-tutor-panel');
        await read(`${name}-opened`);
      }
    };

    await visit('ac-1');
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`W0 [${room}] the page wears Arbor in its ${room} room`, worn[0] === 'plateau' && worn[1] === room, worn);
    await side('front', 'page');
    // the chosen face's own name, in the list
    await visit('ac-1');
    if (await menuAt(app, 'left', 'text', 900)) {
      await folds('.wz-sliver-panel');
      face = await ev("(() => { const r = [...document.querySelectorAll('.wz-type-row[data-current=\"true\"]')].find((e) => e.getClientRects().length); if (!r) return null; r.scrollIntoView({ block: 'center' }); return r.textContent.trim().slice(0, 30); })()");
      await sleep(300); await read('page-face');
      // her words selected: the list's rows speak for the selection
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return false; ed.focus(); const range = document.createRange(); range.selectNodeContents(ed); const s = getSelection(); s.removeAllRanges(); s.addRange(range); document.dispatchEvent(new Event('selectionchange')); return true; })()");
      await sleep(700); await read('page-face-selection');
    } else missed.push('the Text tab');
    // Sections' drop-down, each of its lists
    for (const item of ['style', 'setup', 'special', 'presets']) {
      await visit('ac-1');
      if (!((await menuAt(app, 'left', 'parts', 900)) && (await press(q('.wz-sliver [data-doc-kind]'))) && (await press(q(`[data-doc-menu] [data-doc-menu-item="${item}"]`))))) { missed.push(`Sections ${item}`); continue; }
      await read(`sections-${item}`);
      const note = await press(`[...document.querySelectorAll('[data-doc-menu] .wz-drawer-note-btn')].find((e) => e.getClientRects().length)`);
      if (note) await read(`sections-${item}-note`);
    }
    await visit('ac-1'); await side('back', 'page');
    // a "?" held open on each side
    await visit('ac-1');
    if (await press("document.querySelector('.wz-sliver-grip')")) { if (await press(q('.wz-sliver-panel .wz-drawer-note-btn, .wz-sliver-panel .wz-help'))) await read('front-note'); }
    // the rail's pop-outs
    await visit('ac-1');
    const cats = await ev("[...new Set([...document.querySelectorAll('.desk-frame-strip [data-category]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('data-category')))]");
    for (const c of cats) {
      await visit('ac-1');
      if (!(await press(`[...document.querySelectorAll('.desk-frame-strip [data-category="${c}"]')].find((e) => e.getClientRects().length)`))) { missed.push(`rail ${c}`); continue; }
      await read(`rail-${c}`);
      await folds('.wz-cascade-panel');
      await read(`rail-${c}-opened`);
    }
    await visit('ac-b', '.board-canvas'); await side('front', 'board'); await visit('ac-b', '.board-canvas'); await side('back', 'board');
  }); } catch (e) { ok(`HARNESS [${room}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
  const all = [...found.values()].sort((a, b) => a.ratio - b.ratio);
  for (const f of all) console.log(`BRASS ${room} ${J(f)}`);
  for (const m of missed) console.log(`MISSED ${room} ${m}`);
  const low = all.filter((f) => f.ratio < 4.5);
  ok(`C1 [${room}] the chosen face's name is on the screen to be read`, !!face, face);
  ok(`C2 [${room}] every brass word on a menu reads 4.5 to 1 or better (${screens} screens read)`, screens > 20 && low.length === 0, { screens, low: low.slice(0, 14).map((f) => `${f.ratio} ${f.cls} "${f.word}" @${f.screen}`) });
}
console.log(`\nARBOR-DAY-CHOICE-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
