// THE DEC 9 SCREENS ON A PHONE (POLISH; Fable, Dec 9, 8:48 pm: "every new Dec 9 screen at 390 px: a list of what breaks under 600 px, frames, no mends yet"). A LOOK, not a guard: it mends nothing and never merges.
// Machina, ?reorg=1&plans=1, a 390 x 844 touch screen. Each screen is first reached THERE, by a real pointer on its own door. A door that cannot be reached is the finding; the screen is then opened at 1366 and the
// window narrowed to 390, so what the screen itself does at that width is seen too. For each: where it stands against the window, what spills sideways, which of its controls are off the window, covered, or under
// 44 px, and which words are cut. A check passes when its screen was drawn and framed, whatever it found: the findings are the "FOUND" lines.
// Run (the Actions harness):  node apps/desktop/scripts/harness/dec9-390-frames.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'dec9-390');
fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); };

const LOOK = (rootSel) => `(() => {
  const W = window.innerWidth, H = window.innerHeight;
  const root = document.querySelector(${J(rootSel)}); if (!root) return null;
  const R = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.className || e.tagName).toString().trim().replace(/\\s+/g, ' ').slice(0, 28);
  const controls = [...root.querySelectorAll('button, a[href], input, textarea, select, [role=radio], [role=menuitem], [role=tab]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; });
  const off = [], covered = [], small = [];
  for (const e of controls) {
    const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || x > W || y < 0 || y > H) { off.push(name(e)); continue; }
    const hit = document.elementFromPoint(x, y);
    if (!(hit && (hit === e || e.contains(hit) || hit.contains(e)))) covered.push(name(e));
    if (r.height < 43.5 || r.width < 43.5) small.push(name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  const cut = [...root.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').map(name);
  const box = root.getBoundingClientRect();
  return { window: [W, H], box: R(root), outside: { left: Math.max(0, Math.round(-box.left)), right: Math.max(0, Math.round(box.right - W)), top: Math.max(0, Math.round(-box.top)), bottom: Math.max(0, Math.round(box.bottom - H)) },
    scrolls: root.scrollHeight > root.clientHeight + 1 ? getComputedStyle(root).overflowY : 'no', sideways: document.documentElement.scrollWidth - W, controls: controls.length, off, covered, small: small.slice(0, 14), smallN: small.length, cut: [...new Set(cut)].slice(0, 12) };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const size = async (w, h) => { await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }); await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: w < 600 }); await sleep(900); };
  const phone = () => size(390, 844);
  const desk = () => size(1366, 768);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const shot = async (n) => fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64'));
  // a real pointer, only on a control seen to be there and under it; else the reason
  const press = async (sel, ms = 700) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'not there' }; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no size' };
      const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || x > window.innerWidth || y < 0 || y > window.innerHeight) return { why: 'off the window at ' + Math.round(x) + ',' + Math.round(y) };
      let o = 1; for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); if (o < 0.2 || getComputedStyle(e).visibility === 'hidden') return { why: 'not seen' };
      const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit ? String(hit.getAttribute('class') || hit.tagName).split(' ')[0] : 'nothing') }; })()`);
    if (at.why) return `${sel}: ${at.why}`;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(ms);
    return null;
  };
  const through = async (steps) => { for (const s of steps) { const why = await press(s); if (why) return why; } return null; };
  const open = async (id, mode = 'drafting') => {
    await ev(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', ${J(mode)}); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&workshop=1&plans=1#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor, .show-as-btn')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(1100);
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await wait("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoParts && !!window.wrizoPairing && !!window.wrizoTheme", 20000);
  await ev(`(() => {
    const W = window, at = '2026-04-01T00:00:00.000Z';
    W.wrizoCreateJournalPage({ id: 'ph-page', text: 'The ferry house stood where the road gave up.', createdAt: at, source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'ph-empty', text: '', createdAt: at, source: 'page', origin: 'loose' });
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    const board = (id, name, boxes) => W.wrizoCreateJournalPage({ id, text: name, createdAt: at, source: 'page', origin: 'loose', pageType: 'board', boxes });
    board('ph-plan-a', 'Three Acts', [row('a1', 'The Ordinary Tide', 0), row('a2', 'The Stone Road', 1), row('a3', 'The Warden of the Drowned Gate', 2)]);
    W.wrizoPairing.pair('ph-plan-a', 'ph-page');
    board('ph-plan-b', 'A second shape for the middle', [{ id: 'mb', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan' }, row('b1', 'Crossing', 0)]);
    W.wrizoAddPageLink('ph-page', { bEntryId: 'ph-plan-b' });
    W.wrizoFlushNow();
  })()`);

  // the Tabletop Campaign, made at the desk through the guide (it brings the Session Notes Page)
  await open('ph-page');
  const made = await through(['[data-reorg-rail] [data-category=reorg-projects]', '[data-new=project]', '[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=game]', '[data-guide] [data-guide-start]']);
  await sleep(2200);
  const ids = await ev(`(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const d = g('writer-studio-drawers').find((x) => !x.deletedAt && x.name === 'Tabletop Campaign'); const sets = g('writer-studio-projects').filter((p) => d && p.drawerId === d.id);
    const notes = sets.find((p) => p.kind === 'session-notes'); const page = g('writer-studio-journal-entries').find((e) => notes && e.projectId === notes.id && e.pageType !== 'board'); if (page) window.wrizoPatchEntry(page.id, { text: 'The party reached the Kell bridge at dusk and Tamsin cut the ropes while Brannoc was still crossing.' });
    window.wrizoFlushNow(); return { drawer: d ? d.id : null, notes: page ? page.id : null }; })()`);
  console.log(`SETUP the campaign: ${made ?? 'made'}  ${J(ids)}`);

  // one screen: reach it on the phone; if its door cannot be reached there, open it at the desk and narrow
  const screen = async (key, label, { page, mode, doors, root, after }) => {
    await phone();
    await open(page, mode);
    const why = await through(doors);
    let how = 'on the phone';
    let there = !why && (await wait(`!!document.querySelector(${J(root)})`, 4000));
    if (!there) {
      await shot(`${key}-door-390`);
      console.log(`FOUND ${label}: cannot be reached at 390 - ${why ?? 'the door opens nothing'}`);
      await desk(); await open(page, mode);
      const atDesk = await through(doors);
      there = !atDesk && (await wait(`!!document.querySelector(${J(root)})`, 4000));
      if (!there) console.log(`FOUND ${label}: not opened at 1366 either - ${atDesk}`);
      await phone();
      how = 'opened at 1366, then narrowed';
    }
    if (after && there) await after();
    const look = await ev(LOOK(root));
    await shot(`${key}-390`);
    console.log(`FOUND ${label} (${how}): ${look ? J(look) : 'gone when the window narrowed'}`);
    ok(`${label} drawn and framed`, !!there);
    await desk();
  };

  await phone();
  await open('ph-page');
  await shot('page-390');
  console.log(`FOUND the Page itself: ${J(await ev(LOOK('body')))}`);
  console.log(`FOUND the doors on a phone Page: ${J(await ev("({ rail: !!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]'), sections: !!document.querySelector('.wz-sliver-grip'), back: !!document.querySelector('.wz-tutor-grip'), phoneShell: !!document.querySelector('.mc-shell') })"))}`);
  await desk();

  await screen('session-notes-preset', 'Session Notes preset', { page: 'ph-empty', doors: ['.wz-sliver-grip', '#wz-sliver-tab-parts', '.wz-sliver [data-reorg-parts] [data-doc-kind]', '[data-doc-menu] [data-doc-menu-item=presets]'], root: '[data-doc-menu]',
    after: async () => { await ev("document.querySelector('[data-preset-pick=session-notes]')?.scrollIntoView({ block: 'center' })"); await sleep(400); } });
  await screen('project-screen', 'Project screen', { page: 'ph-page', doors: ['[data-reorg-rail] [data-category=reorg-projects]', `[data-room-door=${J(ids.drawer)}]`], root: '[data-project-room]' });
  await screen('session-to-story', 'Session to Story box', { page: ids.notes, doors: [`[data-story-open=${J(ids.notes)}]`], root: '[data-story-box]' });
  await screen('new-board', 'New Board box', { page: 'ph-page', doors: ['[data-reorg-rail] [data-category=reorg-projects]', `[data-reorg-project=${J(ids.drawer)}] .wz-reorg-row-open`, '.wz-reorg-list [data-new=board]'], root: '[data-new-board]' });
  await screen('plan-switcher', 'Plan switcher (closed)', { page: 'ph-page', doors: ['.wz-tutor-grip', '#wz-tutor-tab-plan'], root: '.wz-tutor-panel' });
  await screen('plan-switcher-open', 'Plan switcher (list open)', { page: 'ph-page', doors: ['.wz-tutor-grip', '#wz-tutor-tab-plan', '[data-plan-switcher]'], root: '.wz-tutor-panel' });
});

const EXPECTED = 6;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nDEC9-390 VERIFY: PASS (${count} checks)` : `\nDEC9-390 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
