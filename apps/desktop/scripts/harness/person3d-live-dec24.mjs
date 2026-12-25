// PEOPLE IN 3D, THE WINDOW ON THE CHARACTER SCREEN (INK; Fable's brief people-3d-brief-dec24.md). The kept numbers and the data are person3d-unit-dec24.mjs's; this is her hand on the screen.
//   P1  the screen of somebody with no such person fetches nothing of 3D; the third mark stands
//   P2  In 3D…: the person is drawn where the figure stands, the six tabs in the right column, and nothing is written
//   P3  the three looks and Head, Half and Whole each draw a different picture
//   P4  a Body slider and a Hair style each change the picture; Random Person lays out six small ones (three on a slow machine), and a press on one stands them on the sheet
//   P5  her hand on the picture turns the person
//   P6  Use as Portrait writes a version and one list of whole numbers on the Card, and nothing else; Undo puts back what stood there
//   P7  kept: after a reload the person stands on the screen, still, with no sliders; their small picture stands in the Cast, the others their initials
//   P8  Save as Picture gives a PNG; leaving the screen takes the canvas with it
//   P9  in Nomad the window stands with the screen's own words, whole
//   P12 (Fable, Dec 24, 5:18 pm) Save as 3D File gives her name as a .glb that a reader opens (the file itself is person3d-file-unit-dec24.mjs's)
//   P11 (Fable, Dec 24, 3:48 pm) the one she is making waits for her (the cube again, the next person); the first of the six is hers; the tabs bring the picture near; a slider is gray until she moves it, and its word twice puts it back; Keep
//   P10 (Fable, Dec 24, 2:53 pm) at Half the head stands near the top; at rest it is drawn twice as fine; the marks at the foot are solid; in Nomad the floor's shadow shows only with the feet, and the cut fades
//   P13 (Fable, Dec 24) in Nomad, where they stand nearer, Whole shows the whole person
// THE REAL APP, a real mouse; Chrome's software renderer draws (WS_WEBGL). Run: node scripts/harness/person3d-live-dec24.mjs (from apps/desktop; a box turn, or Actions). Frames go to WS_FRAMES, or beside a hosted run's logs.
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_MACHINA2: 'default', WS_WEBGL: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('PERSON3D-LIVE-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : J(detail)}]` : ''}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames-person3d') : '');

const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link' }] } };
const person = (id, text, k) => ({ id, kind: 'text', x: 0.02 + (k * 0.2), y: 0.04, w: 0.14, h: 0.12, z: 1, text, cardKind: 'person', fields: {}, updatedAt: AT });
const BOXES = [def, person('maren', 'Maren Oake\nHarbormaster of Varn.', 0), person('jory', 'Jory Oake', 1)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { unreached.push(label); return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const press = async (sel, wait = 700) => {
    const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return { x, y, covered: !(top && (e === top || e.contains(top))) }; })()`);
    if (!hit) { unreached.push(sel); return false; }
    if (hit.covered) unreached.push(`${sel} (covered)`);
    await app.mouseMove(hit.x, hit.y); await app.mouseDown(hit.x, hit.y); await app.mouseUp(hit.x, hit.y); await sleep(wait);
    return true;
  };
  // the picture as it stands, small: how much of it is drawn, and one number for what it is
  const picture = () => ev(`(() => { const c = document.querySelector('[data-p3-canvas]'); if (!c || !c.width) return null; const s = document.createElement('canvas'); s.width = 160; s.height = 200; const g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 160, 200); const d = g.getImageData(0, 0, 160, 200).data; let on = 0, sum = 0, top = 1, foot = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 40) { on++; if (top === 1) top = Math.floor(i / 640) / 200; if (d[i + 3] > 200) foot = Math.floor(i / 640) / 200; } sum = (sum * 31 + (d[i] >> 3) + (d[i + 1] >> 3) * 33 + (d[i + 2] >> 3) * 1089 + (d[i + 3] >> 6) * 35937) % 1000000007; } return { on: on / 32000, sum, w: c.width, h: c.height, top, foot, fine: c.width / c.clientWidth }; })()`);
  // two pictures alike, and (where it is told what stood there) not the one before the press: a slow machine draws later than it answers (Fable, Dec 24)
  const settled = async (not) => { let was = null; for (let i = 0; i < 50; i++) { await sleep(600); const now = await picture(); if (now && was && now.sum === was.sum && now.on > 0 && now.sum !== not) return now; was = now; } return was; };
  // what she keeps is written at the pause: sent on first, or a slow machine reads the Card before it (Fable, Dec 24)
  const card = (id = 'maren') => ev(`(() => { window.wrizoFlushNow?.(); const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === 'p3-cast'); const b = e?.boxes.find((x) => x.id === ${J(id)}); return { fields: b?.fields ?? null, text: b?.text ?? null }; })()`);
  const saved = () => ev(`(async () => { await new Promise((r) => setTimeout(r, 800)); window.wrizoFlushNow?.(); return JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text, e.boxes])); })()`);
  const threeD = () => ev(`performance.getEntriesByType('resource').map((r) => r.name.split('/').pop()).filter((n) => /person3d|PersonWindow|view-/i.test(n))`);
  const boot = async (w, h, theme, extra = '') => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); ${extra} localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
    await ev(`(() => { const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoCreateJournalPage({ id: 'p3-cast', text: 'People', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes: ${J(BOXES)} }); window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
  };
  const open = async (id) => { await ev(`location.hash = ${J(`#/who/p3-cast/${id}`)}; null`); await soft(`!!document.querySelector('[data-who="${id}"] [data-who-figure], [data-who="${id}"] [data-p3-stage]')`, `the screen of ${id}`); await sleep(600); };

  // PARKED WHOLE (Nick, Dec 24, 11:36 pm: the 3D people stop; Fable): everything from P1 on, below, as it stood. What is asked now: the door is away in every look, on a machine that could draw it, and nothing of it is fetched.
  if (process.env.PEOPLE_3D_CHECKS !== '1') {
    const away = [];
    for (const [theme, w, h] of [['machina', 1366, 768], ['plateau', 2560, 1250], ['flux', 2560, 1250], ['nomad', 1366, 768]]) {
      await boot(w, h, theme); await open('maren');
      const got = await ev(`({ theme: document.documentElement.getAttribute('data-theme'), draws: !!document.createElement('canvas').getContext('webgl2'), door: !!document.querySelector('[data-who-p3]'), stage: !!document.querySelector('[data-p3-stage]'), figure: !!document.querySelector('[data-who-figure]'), tools: document.querySelectorAll('.wz-who-tool').length })`);
      away.push({ ...got, fetched: await threeD() }); await frame(`away-${theme}-${w}`);
    }
    ok('P0 the 3D people are away: no mark for them on the screen in any look, on a machine that can draw 3D, the figure stands, and nothing of 3D is fetched', away.length === 4 && away.every((a) => a.draws && !a.door && !a.stage && a.figure && a.tools >= 1 && a.fetched.length === 0), away);
    return;
  }

  await boot(1366, 768, 'machina');
  await open('maren');
  const before = await threeD();
  const mark = await ev(`(() => { const b = document.querySelector('[data-who-p3]'); return b ? { name: b.getAttribute('aria-label'), title: b.title, words: b.textContent.trim() } : null; })()`);
  ok('P1 nothing of 3D is fetched before she asks, and the mark stands, named', before.length === 0 && mark?.name === 'In 3D…' && mark.title === 'In 3D…' && !mark.words, { before, mark });

  const was = await saved();
  await press('[data-who-p3]');
  const drawn = await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'the person drawn', 60000);
  const first = drawn ? await settled() : null;
  const stands = await ev(`(() => { const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
    return { fig: box('.wz-who-fig'), stage: box('[data-p3-stage]'), panel: box('[data-p3-panel]'), side: box('[data-who-p3-side]'), said: !!document.querySelector('.wz-who-said'), tabs: [...document.querySelectorAll('[data-p3-tab]')].map((e) => e.textContent), figure: !!document.querySelector('[data-who-figure]') }; })()`);
  await frame('machina-ink-1366');
  ok('P2 the person stands where the figure stood, the six tabs in the right column over the lines, and nothing is written', drawn && first.on > 0.05 && first.on < 0.9 && JSON.stringify(stands.tabs) === JSON.stringify(['People', 'Body', 'Clothes', 'Face', 'Hair', 'Mood']) && !stands.figure && !stands.said && !!stands.panel && !!stands.side && stands.stage[0] === stands.fig[0] && (await saved()) === was, { drawn, first, stands });

  const sums = new Set([first?.sum]);
  for (const k of ['painted', 'stone']) { await press(`[data-p3-looks="${k}"]`); sums.add((await settled())?.sum); await frame(`machina-${k}-1366`); }
  await press('[data-p3-looks="painted"]'); await settled();
  const seen = new Set();
  for (const k of ['head', 'half', 'whole']) { await press(`[data-p3-seen="${k}"]`); seen.add((await settled())?.sum); if (k === 'head') await frame('machina-head-1366'); }
  ok('P3 the three looks and the three views each draw a different picture', sums.size === 3 && seen.size === 3, { looks: sums.size, views: seen.size });

  await press('[data-p3-seen="half"]'); const at = await settled();
  await press('[data-p3-tab="body"]');
  await ev(`(() => { const i = document.querySelector('[data-p3-slider="p3Weight"]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, '1'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  const heavier = await settled();
  await press('[data-p3-tab="hair"]'); await press('[data-p3-chip="bun"]'); const bunned = await settled();
  await press('[data-p3-tab="people"]'); await press('[data-p3-anyone]', 500);
  await soft("document.querySelectorAll('[data-p3-one] img').length >= 3", 'the small ones', 60000); await sleep(8000);
  const six = await ev(`({ n: document.querySelectorAll('[data-p3-one] img').length, urls: new Set([...document.querySelectorAll('[data-p3-one] img')].map((i) => i.src)).size })`);
  await frame('machina-six-1366');
  const untouched = await settled();
  await press('[data-p3-one="1"]'); const other = await settled();
  await frame('machina-random-1366');
  ok('P4 a Body slider and a Hair style each change the picture; Random Person lays out small ones without moving the person, and a press on one stands them there', !!at && heavier.sum !== at.sum && bunned.sum !== heavier.sum && (six.n === 6 || six.n === 3) && six.urls === six.n && untouched.sum === bunned.sum && other.sum !== bunned.sum, { at: at?.sum, heavier: heavier?.sum, bunned: bunned?.sum, six, other: other?.sum });

  const mid = await ev(`(() => { const r = document.querySelector('[data-p3-canvas]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  await app.mouseDown(mid.x, mid.y); for (const d of [30, 70, 120]) { await app.mouseMove(mid.x + d, mid.y); await sleep(100); } await app.mouseUp(mid.x + 120, mid.y);
  const turned = await settled();
  ok('P5 her hand on the picture turns the person', !!turned && turned.sum !== other.sum, { was: other.sum, now: turned?.sum });

  await press('[data-p3-use]', 1200);
  const kept = (await card()).fields?.portrait;
  // SUPERSEDED (Dec 24, L119, the wardrobe: seven rows and four colors after the first eighty numbers), kept verbatim:
  //>const shape = !!kept && kept.e === '' && JSON.stringify(Object.keys(kept).sort()) === '["e","p3"]' && kept.p3.v === 1 && kept.p3.n.length === 80 && kept.p3.n.every((v) => Number.isInteger(v));
  const shape = !!kept && kept.e === '' && JSON.stringify(Object.keys(kept).sort()) === '["e","p3"]' && kept.p3.v === 1 && kept.p3.n.length === 91 && kept.p3.n.every((v) => Number.isInteger(v));
  const says = await ev(`document.querySelector('[data-p3-kept]')?.textContent ?? null`);
  await press('[data-p3-undo]', 1200);
  const undone = (await card()).fields?.portrait ?? null;
  ok('P6 Use as Portrait writes a version and one list of whole numbers, nothing else; Undo puts back what stood there', shape && says === 'Kept · Undo' && undone === null && (await card()).text === 'Maren Oake\nHarbormaster of Varn.', { kept: kept && { keys: Object.keys(kept), n: kept.p3?.n.length }, says, undone });

  await press('[data-p3-use]', 1500);
  const keptAgain = (await card()).fields?.portrait;
  await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 30000);
  await open('maren');
  const still = await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'the kept person drawn', 60000);
  const stoodPic = still ? await settled() : null;
  await soft("!!document.querySelector('[data-who-cast=\"maren\"] [data-who-three]')", 'the small picture in the Cast', 30000);
  const standing = await ev(`({ panel: !!document.querySelector('[data-p3-panel]'), said: !!document.querySelector('.wz-who-said'), cls: document.querySelector('[data-p3-stage]')?.className, cast: document.querySelector('[data-who-cast="maren"] [data-who-three]')?.getAttribute('href')?.slice(0, 22) ?? null, other: !!document.querySelector('[data-who-cast="jory"] .wz-who-nobody') })`);   // (parked, Fable, Dec 24: a plain shape stands for nobody yet, not an initial (the Wrizors' C1): other: .wz-who-letter's text, 'J')
  await frame('machina-kept-1366');
  ok('P7 kept: after a reload the person stands, still, with the lines and Timeline at the right; their small picture stands in the Cast', !!keptAgain?.p3 && still && stoodPic.on > 0.05 && !standing.panel && standing.said && standing.cls.includes('still') && standing.cast === 'data:image/png;base64,' && standing.other === true, { still, standing });

  await press('[data-who-p3]'); await soft("!!document.querySelector('[data-p3-save]:not(:disabled)')", 'the window again', 30000); await settled();
  await ev("window.__saved = []; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__saved.push({ name: this.download, head: this.href.slice(0, 22), size: this.href.length }); return; } return click.call(this); }; null");
  await press('[data-p3-save]');
  const file = await ev('window.__saved');
  // P12: her as a 3D file: the download's own bytes begin as a glTF file does, and the window says what goes into it
  await ev("window.__glb = null; const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (x) => { window.__glb = x; return make(x); }; window.__saved = []; null");
  await press('[data-p3-file]', 500);
  await soft('window.__saved.length === 1', 'the 3D file', 30000);
  const three = await ev("(async () => { const x = window.__glb; if (!x) return null; const d = new DataView(await x.slice(0, 20).arrayBuffer()); return { name: window.__saved[0]?.name, magic: d.getUint32(0, true), size: x.size, whole: d.getUint32(8, true) === x.size, note: document.querySelector('[data-p3-file-note]')?.textContent ?? null }; })()");
  ok('P12 Save as 3D File gives a .glb under their name, whole, and the window says what goes into it', !!three && three.name === 'Maren Oake.glb' && three.magic === 0x46546c67 && three.whole && three.size > 200000 && /3D file/.test(three.note ?? ''), three);
  await open('jory');
  const gone = await ev(`({ canvas: document.querySelectorAll('[data-p3-canvas]').length, figure: document.querySelector('[data-who-figure]')?.getAttribute('data-who-figure') ?? null })`);
  ok('P8 Save as Picture gives a PNG; another person\'s screen has no canvas left over', file.length === 1 && file[0].head === 'data:image/png;base64,' && file[0].size > 5000 && file[0].name === 'Maren Oake.png' && gone.canvas === 0 && gone.figure === 'initial', { file, gone });

  // the one she is making, on the next person's Card
  await press('[data-who-p3]');
  await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'Jory drawn', 60000);
  const state = () => ev(`(() => { const w = document.querySelector('[data-p3-slider="p3Weight"]'); return { seen: document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-seen-view'), weight: w?.value ?? null, moved: w?.hasAttribute('data-moved') ?? null, keep: document.querySelector('[data-p3-use]')?.textContent ?? null }; })()`);
  await press('[data-p3-tab="face"]'); const face = await state();
  const skin = await ev("!!document.querySelector('[data-p3-panel] .wz-p3-swatches')");
  await press('[data-p3-tab="body"]'); const rest = await state();
  await ev(`(() => { const i = document.querySelector('[data-p3-slider="p3Weight"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '0.9'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(600);
  const shaped = await state();
  await press('[data-who-p3]', 900);
  await press('[data-who-p3]', 900); await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'opened again', 60000);
  await press('[data-p3-tab="body"]'); const again = await state();
  await open('maren'); await open('jory'); await press('[data-who-p3]');
  await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'Jory again', 60000);
  await press('[data-p3-tab="body"]'); const back = await state();
  const word = await ev(`(() => { const r = document.querySelector('[data-p3-slider="p3Weight"]').previousElementSibling.getBoundingClientRect(); return { x: r.left + 8, y: r.top + r.height / 2 }; })()`);
  for (const n of [1, 2]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: word.x, y: word.y, button: 'left', buttons: 1, clickCount: n, pointerType: 'mouse' }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: word.x, y: word.y, button: 'left', buttons: 0, clickCount: n, pointerType: 'mouse' }); }
  await sleep(600);
  const put = await state();
  await press('[data-p3-seen="half"]'); await press('[data-p3-tab="face"]'); const stays = await ev("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-seen-view')");
  await press('[data-p3-tab="people"]'); await press('[data-p3-anyone]', 500);
  await soft("document.querySelectorAll('[data-p3-one] img').length >= 3", 'six again', 60000);
  const own = await ev("document.querySelector('[data-p3-one]')?.getAttribute('aria-pressed')");
  ok('P11 the one she is making waits for her; the first of the six is hers; the tabs bring the picture near until she picks; a slider is gray until moved and its word puts it back; Keep',
    face.seen === 'head' && skin && rest.seen === 'whole' && rest.moved === false && rest.keep === 'Keep' && shaped.moved === true && shaped.weight === '0.9' && again.weight === '0.9' && again.moved === true && back.weight === '0.9' && put.weight === rest.weight && put.moved === false && stays === 'half' && own === 'true',
    { face, rest, shaped, again, back, put, stays, own });
  // P14 (the wardrobe, Fable 6:15 pm): Legs and Feet rows; a piece pressed is worn; a row she locked stays through Random Person
  await press('[data-p3-tab="clothes"]');
  const bare = await settled();
  await press('[data-p3-piece="legs:shorts"]'); await press('[data-p3-piece="feet:sandals"]');
  const dressed = await settled(bare.sum);
  await press('[data-p3-lock="legs"]'); await press('[data-p3-tint="legs"]'); await press('[data-p3-row="legs"] [data-p3-color="#3f5676"]');
  await press('[data-p3-tab="people"]'); await press('[data-p3-anyone]', 500);
  await soft("document.querySelectorAll('[data-p3-one] img').length >= 3", 'six, one locked', 60000);
  await press('[data-p3-one="1"]', 900);
  await press('[data-p3-tab="clothes"]');
  const row = await ev("({ legs: document.querySelector('[data-p3-row=\"legs\"] .wz-p3-chip[aria-pressed=\"true\"]')?.getAttribute('data-p3-piece'), color: document.querySelector('[data-p3-tint=\"legs\"]')?.style.background, lock: document.querySelector('[data-p3-lock=\"legs\"]')?.getAttribute('aria-pressed') })");
  ok('P14 a piece pressed is worn at once; a row she locked keeps its piece and color through Random Person', bare.sum !== dressed.sum && row.legs === 'legs:shorts' && row.lock === 'true' && /63, 86, 118/.test(row.color ?? ''), { row, drawn: [bare.sum, dressed.sum] });
  // P15 (the wardrobe's steps three to five): one of the thirteen sets dresses every row at one press; a head piece chosen after it is worn at once
  await press('[data-p3-chip="space"]', 900);
  const suit = await settled(dressed.sum);
  const rows = await ev("['top','back','head','hands'].map((r) => document.querySelector(`[data-p3-row=\\\"${r}\\\"] .wz-p3-chip[aria-pressed=\\\"true\\\"]`)?.getAttribute('data-p3-piece'))");
  await press('[data-p3-piece="head:crown"]', 900);
  const crowned = await settled(suit.sum);
  ok('P15 a set dresses every row at one press; a head piece chosen after it is worn at once', String(rows) === 'top:sweater,back:pack,head:helm,hands:gloves' && suit.sum !== crowned.sum, { rows, drawn: [suit.sum, crowned.sum] });
  await press('[data-who-p3]', 600);

  await boot(2560, 1250, 'machina');
  await open('maren'); await press('[data-who-p3]');
  if (await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'the person at 2560', 90000)) { await press('[data-p3-anyone]'); await settled(); await frame('machina-ink-2560'); await press('[data-p3-looks="painted"]'); await settled(); await frame('machina-painted-2560'); }
  await boot(2560, 1250, 'nomad', "localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1');");
  await open('maren'); await press('[data-who-p3]');
  const there = await soft("document.querySelector('[data-p3-stage]')?.getAttribute('data-p3-stage') === 'here'", 'the person in Nomad', 90000);
  if (there) { await press('[data-p3-anyone]'); await settled(); await frame('nomad-ink-2560'); await press('[data-p3-looks="painted"]'); await settled(); await frame('nomad-painted-2560'); }
  const nomad = await ev(`(() => { const p = document.querySelector('[data-p3-panel]'); const r = p?.getBoundingClientRect(); const c = (e) => getComputedStyle(e).color; return { theme: document.documentElement.getAttribute('data-theme'), inside: !!r && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, tabs: document.querySelectorAll('[data-p3-tab]').length, ink: p ? c(p) : null }; })()`);
  ok('P9 in Nomad the window stands whole', there && nomad.theme === 'nomad' && nomad.inside && nomad.tabs === 6, nomad);
  const look = async () => ({ pic: await settled(), css: await ev(`(() => { const fig = document.querySelector('.wz-who-fig'), host = document.querySelector('.wz-p3-host'); const bg = [...document.querySelectorAll('.wz-p3-seen > .wz-who-tool, .wz-p3-looks > .wz-who-tool')].map((e) => getComputedStyle(e)); return { shadow: getComputedStyle(fig, '::after').display !== 'none', mask: (getComputedStyle(host).maskImage || getComputedStyle(host).webkitMaskImage || 'none') !== 'none', solid: bg.length === 6 && bg.every((s) => s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/, 0(\\.\\d+)?\\)$/.test(s.backgroundColor)) }; })()`) });
  await press('[data-p3-seen="half"]'); const half = await look(); await frame('nomad-half-2560');
  await press('[data-p3-seen="whole"]'); const whole = await look(); await frame('nomad-whole-2560');
  await press('[data-p3-seen="head"]'); const head = await look(); await frame('nomad-head-2560');
  ok('P10 at Half the head stands near the top, at Head it stands high; at rest twice as fine; the foot marks solid; the floor only with the feet, and the cut fades', half.pic.top <= 0.16 && head.pic.top <= 0.27 && half.pic.fine >= 1.9 && half.css.solid && !half.css.shadow && half.css.mask && whole.css.shadow && !whole.css.mask && !head.css.shadow && head.css.mask, { half, whole: whole.css, head: head.css });
  ok('P13 in Nomad, where they stand nearer, Whole still shows the whole person: the head clear of the sheet\'s top, the feet clear of its foot (Fable, Dec 24)', whole.pic.top >= 0.01 && whole.pic.top <= 0.2 && whole.pic.foot >= 0.8 && whole.pic.foot <= 0.985, whole.pic);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPERSON3D-LIVE-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
