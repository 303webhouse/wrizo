// A CARD OPENS AT THE SIDE WHILE THE DICE TRAY IS OPEN (TUTOR-B; Fable, Dec 22, 8:58 pm: "With the tray open, a Card opens at the side, not in the middle"; again in today-dec23.md). The real app, a real pointer.
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   A1  with the tray shut a Card opens in the middle, over the blurred Board, as before
//   A2  with the tray open it opens at the Board's right, wholly above the tray, and the Board is not blurred
//   A3  the tray stays pressable with the Card open
//   A4  a name pressed while an empty Card is open shows in the Card, and what she types next does not lose it
//   A5  a rolled word pressed while a Place Card is open fills its field, and the Card shows it
//   A6  shut and opened again after the tray is shut, the Card is in the middle
//   A7  in every theme by day and night, at 2560 and 1366: inside the window, above the tray, the tray pressable
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/card-aside. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/studio-card-aside.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'card-aside');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const TRAY = '[data-dice-tray]';
const card = (id) => `.board-box[data-box-id="${id}"]`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; let look = '';
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + Math.min(r.height / 2, 14)); const top = document.elementFromPoint(x, y); return { x, y, covered: top && (top === e || e.contains(top)) ? null : String(top?.className || top?.tagName) }; })()`);
  const press = async (sel, wait = 400) => {
    const at = await spot(sel);
    if (!at || at.covered) { unreached.push(`${look} ${sel}: ${at ? 'covered by ' + at.covered : 'not there'}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true;
  };
  const open = async (id, wait = 900) => {
    const at = await spot(card(id));
    if (!at || at.covered) { unreached.push(`${look} open ${id}: ${at ? 'covered by ' + at.covered : 'not there'}`); return false; }
    await app.mouseMove(at.x, at.y);
    for (const clickCount of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount });
    await sleep(wait); return true;
  };
  const esc = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600); };
  const shut = async () => { for (let k = 0; k < 2 && (await ev("!!document.querySelector('.board-popup')")); k += 1) { await ev("document.querySelector('.board-popup-editor')?.focus(); null"); await esc(); } };
  const state = () => ev(`(() => { const R = (s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) } : null; };
    return { vw: innerWidth, vh: innerHeight, card: R('.board-popup'), tray: R(${J(TRAY)}), frame: R('.board-canvas-wrap'), blurred: !!document.querySelector('.board-canvas-blurred'), words: document.querySelector('.board-popup-editor')?.innerText ?? null }; })()`);
  const stored = (id) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ca-b'); const b = (e?.boxes ?? []).find((x) => x.id === ${J(id)}); return b ? { text: b.text ?? '', fields: b.fields ?? {} } : null; })()`);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const middle = (s) => !!s.card && Math.abs((s.card.l + s.card.r) / 2 - s.vw / 2) < s.vw * 0.12 && s.blurred;
  const aside = (s) => !!s.card && !!s.tray && !!s.frame && s.card.r >= s.frame.r - 60 && s.card.r <= s.vw && s.card.l >= 0 && s.card.t >= 0 && s.card.w >= 300 && s.card.b <= s.tray.t && !s.blurred;

  const board = async ({ theme = 'machina', room = null, page = 'dark', width = 1366, height = 768 } = {}) => {
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(300);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'ca-b', text: 'Salt road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'kind-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, cardKindDef: { id: 'k1', name: 'Place', fields: [{ id: 'f-size', name: 'Size', type: 'text' }] } },
        { id: 'ca-empty', kind: 'text', text: '', x: 0.04, y: 0.04, w: 0.2, h: 0.08, z: 1 },
        { id: 'ca-port', kind: 'text', text: 'Port Ash', x: 0.3, y: 0.04, w: 0.2, h: 0.1, z: 2, cardKind: 'k1' },
      ] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/ca-b'; null");
    await until(`!!document.querySelector(${J(card('ca-port'))}) && !document.querySelector('.wz-splash')`, 'the Board');
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    await sleep(1500);
  };

  // ---- A1 to A6, Machina at 1366 ----
  look = 'machina 1366';
  await board();
  await open('ca-port');
  const before = await state();
  ok('A1 with the tray shut a Card opens in the middle, over the blurred Board', middle(before) && before.tray === null, before);
  await shut();
  await press('[data-dice-mark]', 1500);
  await press('[data-dice-tool="names"]');
  await press('[data-dice-samples]', 200); await app.cdp('Input.insertText', { text: 'Varn Orrin Kettle Maren Hallow' }); await sleep(250);
  await press('[data-dice-go]', 700);
  await open('ca-empty');
  const at = await state();
  ok('A2 with the tray open the Card opens at the Board\'s right, wholly above the tray, and the Board is not blurred', aside(at), at);
  const first = await spot('[data-dice-name]:nth-of-type(1)');
  ok('A3 the tray stays pressable with the Card open', !!first && !first.covered, first);
  const name = await ev("document.querySelector('[data-dice-name]')?.textContent.trim() ?? ''");
  await press('[data-dice-name]:nth-of-type(1)', 900);
  const shown = await state();
  await ev("(() => { const e = document.querySelector('.board-popup-editor'); if (!e) return; e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); })(); null");
  await app.cdp('Input.insertText', { text: ' of the salt' }); await sleep(2800);
  const kept = await stored('ca-empty');
  ok('A4 a name pressed with the empty Card open shows in it, and typing on keeps it', !!name && (shown.words ?? '').includes(name) && !!kept && kept.text.includes(name) && kept.text.includes('of the salt'), { name, shown: shown.words, kept });
  await shot('machina-night__1366__names');
  await shut();
  await press('[data-dice-tool="roll"]'); await press('[data-dice-set="place"]'); await press('[data-dice-go]', 500);
  await open('ca-port');
  const word = await ev("document.querySelector('[data-dice-line=\"size\"]')?.getAttribute('data-word') ?? ''");
  await press('button[data-dice-word="size"]', 2800);
  const port = await stored('ca-port');
  const seen = await ev(`(() => { const p = document.querySelector('.board-popup'); return !!p && ([...p.querySelectorAll('input, textarea')].some((i) => i.value === ${J(word)}) || p.textContent.includes(${J(word)})); })()`);
  ok('A5 a rolled word pressed with the Place Card open fills its Size, and the Card shows it', !!word && port?.fields?.['f-size'] === word && seen && aside(await state()), { word, port, seen });
  await shot('machina-night__1366__place');
  await shut();
  await press('[data-dice-mark]', 600);
  await open('ca-port');
  const after = await state();
  ok('A6 the tray shut again, a Card opens in the middle again', middle(after), after);
  await shut();

  // ---- A7: every theme ----
  const LOOKS = [['machina', 'light', 'light'], ['machina', 'dark', 'dark'], ['plateau', 'light', 'light'], ['plateau', 'dark', 'dark'], ['flux', null, 'light'], ['flux', null, 'dark'], ['nomad', 'light', 'light'], ['nomad', 'dark', 'dark']];
  const bad = [];
  for (const [theme, room, page] of LOOKS) for (const [width, height] of [[2560, 1250], [1366, 768]]) {
    const tag = `${theme === 'plateau' ? 'arbor' : theme}-${room ?? page}__${width}`;
    look = tag;
    await board({ theme, room, page, width, height });
    await press('[data-dice-mark]', 1500);
    await open('ca-port');
    const s = await state();
    const tool = await spot('[data-dice-tool="roll"]');
    if (!aside(s) || !tool || tool.covered) bad.push(`${tag}: ${J({ card: s.card, tray: s.tray, frame: s.frame, blurred: s.blurred, tool: tool?.covered })}`);
    await shot(tag);
    await shut();
  }
  ok('A7 in every theme by day and night at 2560 and 1366 the Card stands at the right, above the tray, and the tray is pressable', bad.length === 0, bad.slice(0, 5));
  ok('A0 every control pressed was reached by a real pointer', unreached.length === 0, unreached.slice(0, 8));
}, { label: 'studio-card-aside' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 2400)}]`}`); }
console.log(fails === 0 ? `\nSTUDIO-CARD-ASIDE VERIFY: PASS (${checks.length} checks)` : `\nSTUDIO-CARD-ASIDE VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
