// TUTOR-B's lines from POLISH's notes walk (Fable, Dec 10, 9:25 am), behind ?notes=1, Machina. Real pointer presses. Red first.
//
//   W1  the Tags tab's icons show their names, on hover and on focus
//   W2  Merge's list for the last tag in the list is wholly in view
//   W3  a press on a chip on a Card opens that tag's view; Back returns to the Board, scrolled where she was
//   W4  a press anywhere else on the Card does what it did: it selects, and she stays on the Board
//   W5  by keyboard, Enter on a chip is the same door
//   W6  the icons in a tag's view show their names, on hover and on focus
//   W7  "Add a Tag" asks for "Tag"; the remove act reads "Remove #ch3 From These Cards"
//   W8  a Card in a tag's view wears the paper and ink it wears on its Board, on the light page and the dark
//   W9  a tick box in a tag's view ticks, without selecting the Card
//   W10 a chip in a tag's view opens that tag's view
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import { OPEN_PANEL } from './find-panel-door.mjs';
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92);
const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, y) => ({ id, kind: 'text', text, x, y, w: 0.26, h: 0.1, z: 0 });
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'notes-walk-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return r.width && r.height && hit && (b === hit || b.contains(hit)) ? { x, y } : null; })()`);
    const press = async (sel) => {
      const p = await at(sel);
      if (!p) return false;
      await app.mouseMove(p.x, p.y);
      await app.mouseDown(p.x, p.y);
      await app.mouseUp(p.x, p.y);
      await sleep(600);
      return true;
    };
    const hover = async (sel) => { await app.mouseMove(2, 2); await sleep(200); const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(500); return true; };
    // the name drawn over the app, and whether it is the topmost thing where it stands
    const tip = () => ev(`(() => { const t = document.querySelector('[data-ink-pop]'); if (!t) return null; const r = t.getBoundingClientRect(); const was = t.style.pointerEvents; t.style.pointerEvents = 'auto'; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); t.style.pointerEvents = was; return { text: t.textContent, top: !!hit && t.contains(hit), inWindow: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; })()`);
    const named = (got, text) => !!got && got.text === text && got.top && got.inWindow;
    const open = async (hash) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&notes=1#${hash}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the app', timeout: 20000 });
      await sleep(1600);
    };
    const hash = () => ev('location.hash');
    const viewTag = () => ev("document.querySelector('[data-tag-view]')?.dataset.tagView ?? null");
    const words = (board, id) => ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(board)})?.boxes || []).find((b) => b.id === ${J(id)})?.text ?? null`);
    const tone = async (page) => { await ev(`document.documentElement.setAttribute('data-page', '${page}'); null`); await sleep(700); return ev("document.documentElement.getAttribute('data-page')"); };
    const paper = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const s = getComputedStyle(e); return { back: s.backgroundColor, ink: s.color, edge: s.borderTopColor }; })()`);
    const shot = async (name) => { fs.mkdirSync(FRAMES, { recursive: true }); const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(s.data, 'base64')); };
    const toTags = async () => {
      // PARKED (TRUST, Dec 25; piece J: the top row opens Find or Do), the old line verbatim:
      //> await press('[data-top-search]');
      await app.evalJs(OPEN_PANEL);
      await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-tags]')", { label: 'Search', timeout: 8000 });
      await press('[data-search-tags]');
      await sleep(500);
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    const many = [...Array(14)].map((_, i) => card(`m${i}`, `#t${String(i).padStart(2, '0')} note`, 0.02 + (i % 3) * 0.3, 0.02 + Math.floor(i / 3) * 0.12));
    await ev(`(() => {
      const W = window;
      const board = (id, text, boxes) => W.wrizoApplyRemoteBoard({ id, text, pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: ${J(AT)}, updatedAt: ${J(AT)}, boxes });
      W.wrizoCreateJournalPage({ id: 'w-page', text: 'Chapter one', createdAt: ${J(AT)}, source: 'page', origin: 'loose' });
      board('w-one', 'The Drowned Kingdom', ${J([card('c1', 'The Warden keeps the gate. #warden #ch3', 0.05, 0.05), card('c2', `${B}[ ${B}] third thing #ch3`, 0.4, 0.05), card('c3', 'far below #deep', 0.05, 1.4)])});
      board('w-two', 'Research', ${J([card('r1', 'tides #ch3', 0.05, 0.05)])});
      board('w-many', 'Many', ${J(many)});
      W.wrizoFlushNow();
      return null;
    })()`);

    // the Tags tab
    await open('/page/w-page');
    await toTags();
    const hovered = await hover('[data-tag-row="ch3"] [data-tag-rename]');
    const byHover = await tip();
    await ev("document.querySelector('[data-tag-row=\"ch3\"] [data-tag-rename]')?.focus(); null");
    await app.mouseMove(2, 2);
    await app.key('Tab');
    await sleep(500);
    const byFocus = await tip();
    await hover('[data-tag-sort]');
    const sortTip = await tip();
    ok('W1 the Tags tab\'s icons show their names, on hover and on focus', hovered && named(byHover, 'Rename') && named(byFocus, 'Merge') && !!sortTip && sortTip.text.length > 0 && sortTip.top, { byHover, byFocus, sortTip });

    await app.mouseMove(2, 2);
    const last = await ev("(() => { const body = document.querySelector('[data-search-menu] .reorg-search-body'); body.scrollTop = body.scrollHeight; const rows = body.querySelectorAll('[data-tag-row]'); return rows[rows.length - 1].dataset.tagRow; })()");
    await sleep(400);
    const merged = await press(`[data-tag-row="${last}"] [data-tag-merge]`);
    const inView = await ev("(() => { const body = document.querySelector('[data-search-menu] .reorg-search-body')?.getBoundingClientRect(); const into = document.querySelector('.reorg-tag-into')?.getBoundingClientRect(); return body && into ? { bodyBottom: Math.round(body.bottom), intoBottom: Math.round(into.bottom), intoTop: Math.round(into.top), bodyTop: Math.round(body.top) } : null; })()");
    await shot('w2-merge-list');
    ok('W2 Merge\'s list for the last tag is wholly in view', merged && !!inView && inView.intoBottom <= inView.bodyBottom && inView.intoTop >= inView.bodyTop, { last, inView });

    // a chip on a Card, on its Board
    await open('/page/w-one');
    await app.waitFor("!!document.querySelector('.board-box[data-box-id=\"c1\"] .wz-tag')", { label: 'the chips', timeout: 15000 });
    await press('.board-box[data-box-id="c1"] .board-text');
    const elsewhere = { hash: await hash(), selected: await ev("document.querySelector('.board-box[data-box-id=\"c1\"]')?.dataset.selected") };
    ok('W4 a press elsewhere on the Card selects it; she stays on the Board', /#\/page\/w-one/.test(elsewhere.hash) && elsewhere.selected === 'true', elsewhere);

    const scrollIt = () => ev("(() => { let n = document.querySelector('.board-box[data-box-id=\"c3\"]'); n.scrollIntoView({ block: 'center' }); const out = []; for (; n; n = n.parentElement) if (n.scrollTop) out.push(Math.round(n.scrollTop)); return out; })()");
    const wasAt = await scrollIt();
    await sleep(500);
    const hit = await press('.board-box[data-box-id="c3"] .wz-tag[data-tag="deep"]');
    await sleep(1200);
    const opened = await viewTag();
    const back = await ev("document.querySelector('[data-view-back]')?.textContent.trim() ?? null");
    await press('[data-view-back]');
    await sleep(1500);
    const nowAt = await ev("(() => { let n = document.querySelector('.board-box[data-box-id=\"c3\"]'); const out = []; for (; n; n = n.parentElement) if (n.scrollTop) out.push(Math.round(n.scrollTop)); return out; })()");
    ok('W3 a press on a chip opens that tag\'s view; Back returns to the Board where she was', hit && opened === 'deep' && /The Drowned Kingdom/.test(back ?? '') && /#\/page\/w-one/.test(await hash()) && wasAt.length > 0 && J(nowAt) === J(wasAt), { hit, opened, back, wasAt, nowAt });

    await open('/page/w-one');
    await app.waitFor("!!document.querySelector('.board-box[data-box-id=\"c1\"] .wz-tag')", { label: 'the chips again', timeout: 15000 });
    const focused = await ev("(() => { const c = document.querySelector('.board-box[data-box-id=\"c1\"] .wz-tag[data-tag=\"warden\"]'); c.focus(); return document.activeElement === c; })()");
    await app.key('Enter');
    await sleep(1200);
    ok('W5 by keyboard, Enter on a chip is the same door', focused && (await viewTag()) === 'warden', { focused, view: await viewTag() });

    // the view of #ch3
    await open('/tags/ch3');
    await app.waitFor("!!document.querySelector('[data-view-card=\"c1\"]')", { label: 'the view', timeout: 15000 });
    await press('[data-view-card="c1"]');
    await hover('[data-view-act="copy"]');
    const barHover = await tip();
    await shot('w6-view-name');
    await ev("document.querySelector('[data-view-act=\"copy\"]')?.focus(); null");
    await app.mouseMove(2, 2);
    await app.key('Tab');
    await sleep(500);
    const barFocus = await tip();
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('W6 the icons in a tag\'s view show their names, on hover and on focus', named(barHover, 'Copy') && named(barFocus, 'Place on a Page'), { barHover, barFocus });
    ok('W6 the icons in a tag\'s view show their names, on hover and on focus', named(barHover, 'Copy') && named(barFocus, 'Place on Page'), { barHover, barFocus });

    await app.mouseMove(2, 2);
    const removeName = await ev("document.querySelector('[data-view-act=\"remove\"]')?.getAttribute('aria-label') ?? null");
    await press('[data-view-act="tag"]');
    const asks = await ev("(() => { const i = document.querySelector('[data-view-newtag]'); return i ? [i.getAttribute('placeholder'), i.getAttribute('aria-label')] : null; })()");
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('W7 "Add a Tag" asks for "Tag"; the remove act reads "Remove #ch3 From These Cards"', J(asks) === J(['Tag', 'Tag']) && removeName === 'Remove #ch3 From These Cards', { asks, removeName });
    ok('W7 "Add a Tag" asks for "Tag"; the remove act reads "Remove #ch3 From These Notes"', J(asks) === J(['Tag', 'Tag']) && removeName === 'Remove #ch3 From These Notes', { asks, removeName });

    const worn = {};
    for (const page of ['light', 'dark']) {
      await open('/page/w-one');
      await app.waitFor("!!document.querySelector('.board-box[data-box-id=\"c1\"] .board-text')", { label: 'the Board', timeout: 15000 });
      const own = await ev("document.documentElement.getAttribute('data-page')");
      const a = await tone(page);
      const onBoard = await paper('.board-box[data-box-id="c1"] .board-text');
      await open('/tags/ch3');
      await app.waitFor("!!document.querySelector('[data-view-card=\"c1\"]')", { label: 'the view', timeout: 15000 });
      const ownThere = await ev("document.documentElement.getAttribute('data-page')");
      const b = await tone(page);
      const inTheView = await paper('[data-view-card="c1"] .board-text');
      await shot(`w8-view-${page}`);
      worn[page] = { read: a === page && b === page && own === ownThere, onBoard, inTheView };
    }
    ok('W8 a Card in a tag\'s view wears its Board\'s paper and ink, light page and dark', ['light', 'dark'].every((p) => worn[p].read && J(worn[p].onBoard) === J(worn[p].inTheView)) && worn.light.onBoard.back !== worn.dark.onBoard.back, worn);

    await open('/tags/ch3');
    await app.waitFor("!!document.querySelector('[data-view-card=\"c2\"]')", { label: 'the view', timeout: 15000 });
    const ticked = await press('[data-view-card="c2"] .wz-tick-box');
    await sleep(700);
    const one = await words('w-one', 'c2');
    const afterTick = await ev("({ picked: document.querySelector('[data-view-card=\"c2\"]')?.getAttribute('aria-pressed'), box: document.querySelector('[data-view-card=\"c2\"] .wz-tick-box')?.getAttribute('aria-checked') })");
    await press('[data-view-card="c2"] .wz-tick-box');
    await sleep(700);
    const two = await words('w-one', 'c2');
    ok('W9 a tick box in a tag\'s view ticks, without selecting the Card', ticked && one === `${B}[x${B}] third thing #ch3` && two === `${B}[ ${B}] third thing #ch3` && afterTick.picked === 'false' && afterTick.box === 'true', { ticked, one, two, afterTick });

    const door = await press('[data-view-card="c1"] .wz-tag[data-tag="warden"]');
    await sleep(900);
    ok('W10 a chip in a tag\'s view opens that tag\'s view', door && (await viewTag()) === 'warden', { door, view: await viewTag() });
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nNOTES-WALK-TUTOR VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
