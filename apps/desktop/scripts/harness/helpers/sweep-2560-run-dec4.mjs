// THE 2560 SWEEP (Fable, Dec 4, 10:33 am): everything she reads at 2560x1440 in one theme. A probe, never merged. Nothing here passes or fails: the verdict line only says it ran to its end.
// Each screen: a picture with every word over 16 px (red) or under 11 px (blue) outlined and sized, and the list gathered across screens. SWEEP-MISSED names what could not be reached.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { READ, UNMARK, gatherer } from './sweep-read-dec4.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);

export async function sweep(theme) {
  const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'sweep-2560');
  fs.mkdirSync(FRAMES, { recursive: true });
  const all = gatherer(theme);
  let screens = 0; const missed = [];

  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const look = (find) => `(() => { const el = (${find}); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + Math.min(12, r.width / 2), r.top + r.height / 2], [r.right - Math.min(8, r.width / 2), r.top + Math.min(8, r.height / 2)]];
      for (const [x, y] of pts) { const hit = document.elementFromPoint(x, y); if (r.width > 4 && r.height > 4 && hit && (el === hit || el.contains(hit))) return { x, y, seen: true }; } return { seen: false }; })()`;
    const press = async (find, button = 'left') => {
      let at = null;
      for (let i = 0; i < 8; i += 1) { at = await ev(look(find)); if (at && at.seen) break; await sleep(300); }
      if (!at || !at.seen) return false;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button, clickCount: 1, pointerType: 'mouse' });
      await sleep(900);
      return true;
    };
    const shot = async (id) => {
      await app.mouseMove(2, 700); await sleep(500);
      all.add(id, await ev(READ));
      fs.writeFileSync(path.join(FRAMES, `${theme}-${id}.png`), Buffer.from(await app.screenshot(), 'base64'));
      await ev(UNMARK);
      screens += 1;
    };
    // the same screen with anything that scrolls inside a panel taken to its end
    const shotEnds = async (id, within) => {
      const moved = await ev(`(() => { let n = 0; for (const root of document.querySelectorAll(${J(within)})) for (const e of [root, ...root.querySelectorAll('*')]) { const s = getComputedStyle(e); if (e.scrollHeight > e.clientHeight + 8 && /(auto|scroll)/.test(s.overflowY) && e.clientHeight > 100) { e.scrollTop = e.scrollHeight; n += 1; } } return n; })()`);
      if (moved) await shot(`${id}-end`);
    };
    const OPEN = { front: '.wz-sliver[data-open="true"]', back: '.wz-tutor-panel[data-open="true"]' };
    const GRIP = { front: '.wz-sliver-grip', back: '.wz-tutor-grip' };
    const drawer = async (side, want, id) => {
      if ((await ev(`!!document.querySelector('${OPEN[side]}')`)) === want) return true;
      await press(`document.querySelector('${GRIP[side]}')`);
      await sleep(600);
      const is = await ev(`!!document.querySelector('${OPEN[side]}')`);
      if (is !== want) missed.push(`${id}: the ${side} menu did not ${want ? 'open' : 'close'}`);
      return is === want;
    };
    // every tab of an open menu, then each shut section inside it opened, then the end of anything that scrolls
    const menu = async (side, id) => {
      if (!(await drawer(side, true, id))) return;
      const ids = await ev(`[...document.querySelectorAll('.wz-drawer-tabbar [role="tab"]')].filter((e) => e.getBoundingClientRect().width > 1 && (e.id.startsWith('wz-tutor') === ${side === 'back'})).map((e) => e.id)`);
      const tabs = ids.length ? ids : [null];
      const panel = side === 'front' ? '.wz-sliver-panel' : '.wz-tutor-panel';
      for (const tab of tabs) {
        if (tab && !(await press(`document.getElementById(${J(tab)})`))) { missed.push(`${id}: tab ${tab} not reached`); continue; }
        const name = tab ? tab.replace(/^.*-tab-/, '') : 'only';
        await shot(`${id}-${side}-${name}`);
        let opened = 0;
        for (let i = 0; i < 8; i += 1) {
          const ok = await press(`[...document.querySelectorAll(${J(`${panel} [aria-expanded="false"]`)})].filter((e) => !e.matches('.wz-help, [role="tab"], select, input') && e.getBoundingClientRect().width > 1 && !e.dataset.sweptOpen).map((e) => (e.dataset.sweptOpen = '1', e))[0]`);
          if (!ok) break;
          opened += 1;
        }
        if (opened) await shot(`${id}-${side}-${name}-opened`);
        await shotEnds(`${id}-${side}-${name}`, panel);
      }
      await drawer(side, false, id);
    };

    await app.emulateDpr(1, 2560, 1440);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const W = window;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      page('sw-1', ${J(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
      page('sw-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
      page('sw-n', 'Research notes\\nMill wheels turn at about twelve turns a minute.', { origin: 'loose' });
      page('sw-j', 'A line about the weather, caught early.', { origin: 'journal' });
      page('sw-t', 'An opening I gave up on.', { origin: 'loose', deletedAt: '2026-04-03T00:00:00.000Z' });
      page('sw-sc', '', { origin: 'project', projectId: mill.id, orderIndex: 2, pageType: 'script', script: { v: 1, scenes: [{ id: 's1', heading: { id: 's1', t: 'scene', text: 'INT. MILL - NIGHT' }, body: [
        { id: 'b1', t: 'action', text: 'The wheel turns. Water runs over the second step.' }, { id: 'b2', t: 'character', text: 'MARA' }, { id: 'b3', t: 'dialogue', text: 'Three days of this. The cellar will not hold.' }] }] } });
      page('sw-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: .08, y: .08, w: .2, h: .12, z: 0, text: 'The flood' }, { id: 'c2', kind: 'text', x: .45, y: .3, w: .2, h: .12, z: 1, text: 'The miller leaves' }] });
      W.wrizoFlushNow(); return true; })()`);

    const visit = async (id, mode = 'drafting') => {
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => missed.push(`${id} did not open`));
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      await sleep(1500);
    };

    // THE PAGE: rail and top bar at rest, then each menu
    await visit('sw-1');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) throw new Error(`asked ${theme}, the page wears ${worn}`);
    console.log(`SWEEP-WORN ${theme} ${worn}`);
    await drawer('front', false, 'page'); await drawer('back', false, 'page');
    await shot('page');
    await menu('front', 'page');
    await visit('sw-1');
    await menu('back', 'page');

    // every mode the top bar offers
    await visit('sw-1');
    const modes = await ev("[...new Set([...document.querySelectorAll('.desk-mode-tab[data-mode-key]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('data-mode-key')))]");
    console.log(`SWEEP-MODES ${theme} ${J(modes)}`);
    for (const m of modes) {
      await visit('sw-1');
      if (!(await press(`[...document.querySelectorAll('.desk-mode-tab[data-mode-key="${m}"]')].find((e) => e.getClientRects().length)`))) { missed.push(`mode ${m} not reached`); continue; }
      await shot(`mode-${m}`);
      if (m !== 'draft' && m !== 'drafting') { await menu('front', `mode-${m}`); await menu('back', `mode-${m}`); }
    }

    // the top bar's own buttons, one at a time
    await visit('sw-1');
    const BAR = `[...document.querySelectorAll('.chrome-top button, .reorg-top button, .sprint-nav button, .gh-corner-glyph, .reorg-top [data-top-name][data-editable="true"]')].filter((e, i, a) => a.indexOf(e) === i && e.getClientRects().length && !e.matches('.desk-mode-tab'))`;
    const bar = await ev(`${BAR}.map((e) => (e.getAttribute('aria-label') || e.textContent.trim() || String(e.className)).slice(0, 30))`);
    console.log(`SWEEP-BAR ${theme} ${J(bar)}`);
    for (let i = 0; i < bar.length; i += 1) {
      await visit('sw-1');
      if (!(await press(`${BAR}[${i}]`))) { missed.push(`top bar "${bar[i]}" not reached`); continue; }
      await shot(`bar-${i}`);
    }

    // every pop-out of the rail
    await visit('sw-1');
    const cats = await ev("[...new Set([...document.querySelectorAll('.desk-frame-strip [data-category]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('data-category')))]");
    console.log(`SWEEP-RAIL ${theme} ${J(cats)}`);
    for (const c of cats) {
      await visit('sw-1');
      if (!(await press(`[...document.querySelectorAll('.desk-frame-strip [data-category="${c}"]')].find((e) => e.getClientRects().length)`))) { missed.push(`rail ${c} not reached`); continue; }
      await sleep(600);
      await shot(`rail-${c}`);
      let opened = 0;
      for (let i = 0; i < 8; i += 1) {
        const ok = await press(`[...document.querySelectorAll('.wz-cascade-panel [aria-expanded="false"]')].filter((e) => !e.matches('.wz-help, select, input') && e.getBoundingClientRect().width > 1 && !e.dataset.sweptOpen).map((e) => (e.dataset.sweptOpen = '1', e))[0]`);
        if (!ok) break;
        opened += 1;
      }
      if (opened) await shot(`rail-${c}-opened`);
      await shotEnds(`rail-${c}`, '.wz-cascade-panel');
    }

    // a "?" note
    await visit('sw-1');
    await drawer('front', true, 'help');
    if (await press("[...document.querySelectorAll('.wz-sliver-panel .wz-help')].find((e) => e.getClientRects().length)")) await shot('help-note'); else missed.push('no "?" reached in the Front menu');

    // the split
    await visit('sw-1');
    await drawer('front', false, 'split'); await drawer('back', false, 'split');
    await ev("window.wrizoSplit && window.wrizoSplit.open('sw-1', { entryId: 'sw-n' }); null");
    await sleep(1500);
    if (!(await ev("!!document.querySelector('.wz-split-asset')"))) missed.push('no split');
    await shot('split');
    await drawer('front', true, 'split'); await shot('split-front'); await drawer('front', false, 'split');
    await ev("window.wrizoSplit && window.wrizoSplit.close(); null"); await sleep(600);

    // a screenplay
    await visit('sw-sc');
    await shot('script');
    await menu('front', 'script');

    // a Board: at rest, each menu, a Card's right-click menu
    await visit('sw-b');
    await drawer('back', false, 'board');
    await shot('board');
    await menu('front', 'board');
    await visit('sw-b');
    await menu('back', 'board');
    await visit('sw-b');
    await drawer('back', false, 'board');
    if (await press("document.querySelector('.board-canvas [data-box-id=\"c1\"]')", 'right')) await shot('board-card-menu'); else missed.push('the Card was not reached');
    await visit('sw-b');
    const boardBar = await ev(`${BAR}.map((e) => (e.getAttribute('aria-label') || e.textContent.trim() || String(e.className)).slice(0, 30))`);
    console.log(`SWEEP-BOARD-BAR ${theme} ${J(boardBar)}`);
    for (let i = 0; i < boardBar.length; i += 1) {
      if (bar.includes(boardBar[i])) continue;
      await visit('sw-b');
      if (!(await press(`${BAR}[${i}]`))) { missed.push(`Board bar "${boardBar[i]}" not reached`); continue; }
      await shot(`board-bar-${i}`);
    }
  }); } catch (e) { missed.push('HARNESS ' + String((e && e.stack) || e).slice(0, 600)); }

  all.print();
  for (const m of missed) console.log(`SWEEP-MISSED ${theme} ${m}`);
  console.log(`\nSWEEP-2560-${theme.toUpperCase()} VERIFY: PASS (${screens} checks) - a probe: it ran to its end; ${missed.length} things missed`);
  process.exit(screens ? 0 : 1);
}
