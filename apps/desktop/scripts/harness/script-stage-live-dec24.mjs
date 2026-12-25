// A STAGE PLAY'S PAGE (SCRIPT; next-wave-2 brief §4; Fable, Dec 24, 2:40 pm; my ten lines, reports/SCRIPT.md 1:19 pm). One fact, pageSettings.scriptForm: 'stage'. Machina.
// A play "The Net": a Title Page, Characters and Setting (prose), Act One and Act Two (script). Beside it a loose screenplay Page, which must read as it did.
//   L1  the page as American theaters read it: a speech is the full width, the name stands centered over it, a direction and At Rise are indented and italic
//   L2  "SCENE 1" stands over the setting she typed, and the page number is act-scene-page
//   L3  Elements: Scene, Stage Direction, Character, Parenthetical, Dialogue, Blackout, At Rise, General; no Shot, no Transition
//   L4  Enter after a speech gives a name; a direction she leaves takes its brackets
//   L5  the PDF is the page: Characters and Setting ahead of it unnumbered, SCENE 1, the centered name, the full-width speech, italic directions, act-scene-page, each act on a new page
//   L7  the Export window calls it a Stage Play, ticks Characters and Setting and turns to them; Fountain and Final Draft keep her capitals in At Rise
//   L6  a screenplay Page is as it was
//   L8  a preset makes the play: Stage Play's Sections and One-Act Play's three scenes, the open page a play's at once, and her typing keeps them
//   L9  a play's Structure tab offers the three plays with their questions; a screenplay's does not
//   L0  every page opened and every control was reached
// Run: node scripts/harness/script-stage-live-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const SPEECH = 'I had the net across my knees when the harbour bell began, and I did not get up for it, because a bell is only a bell and this hole was as wide as my hand and it was not waiting.';

// the PDF's own text, page by page, as [row, column, words] (the reading of script-pdf.mjs)
function readPdf(buf) {
  const s = buf.toString('latin1');
  const obj = {};
  for (const m of s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const b = obj[n] || ''; const at = b.indexOf('stream\n'); return at < 0 ? '' : b.slice(at + 7, b.lastIndexOf('\nendstream')); };
  const kids = (Object.values(obj).find((b) => /\/Type\s*\/Pages\b/.test(b)) || '').match(/\/Kids\s*\[([^\]]*)\]/);
  const ids = kids ? [...kids[1].matchAll(/(\d+) 0 R/g)].map((m) => m[1]) : [];
  const maps = {};
  const mapOf = (fontId) => {
    if (maps[fontId]) return maps[fontId];
    const t = (obj[fontId] || '').match(/\/ToUnicode (\d+) 0 R/);
    const map = {};
    for (const block of stream(t ? t[1] : '').matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const m of block[1].matchAll(/<([0-9A-F]{4})>\s*<([0-9A-F]+)>/g)) map[m[1]] = String.fromCharCode(...m[2].match(/.{4}/g).map((h) => parseInt(h, 16)));
    }
    return (maps[fontId] = map);
  };
  return ids.map((id) => {
    const body = obj[id] || '';
    const fonts = {};
    for (const m of body.matchAll(/\/(F\d) (\d+) 0 R/g)) fonts[m[1]] = m[2];
    const contents = body.match(/\/Contents (\d+) 0 R/);
    const rows = new Map();
    for (const m of stream(contents ? contents[1] : '').matchAll(/BT \/(F\d) 12 Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)) {
      const map = mapOf(fonts[m[1]]);
      const text = (m[4].match(/.{4}/g) || []).map((g) => map[g] ?? '?').join('');
      const col = Math.round((Number(m[2]) - 108) / 7.2), row = Math.floor((720 - Number(m[3])) / 12);
      const line = rows.get(row) || [];
      line.push([col, text, m[1]]);
      rows.set(row, line);
    }
    return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([row, parts]) => {
      parts.sort((a, b) => a[0] - b[0]);
      const start = parts[0][0];
      let text = '';
      for (const [col, t] of parts) text = text.padEnd(col - start) + t;
      return [row, start + (text.length - text.trimStart().length), text.trim(), parts[0][2]];
    }).filter((l) => l[2]);
  });
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const stroke = async (name, code, vk, text) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk, ...(t === 'keyDown' && text ? { text } : {}) }); await sleep(450); };
  const enter = () => stroke('Enter', 'Enter', 13, '\r');
  const type = async (text) => { await app.cdp('Input.insertText', { text }); await sleep(350); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const download = async (act) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stage-'));
    await app.enableDownloads(dir);
    await act();
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      await sleep(100);
      const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
      if (names.length === 1) {
        const size = fs.statSync(path.join(dir, names[0])).size;
        await sleep(80);
        if (size > 0 && size === fs.statSync(path.join(dir, names[0])).size) return { name: names[0], buf: fs.readFileSync(path.join(dir, names[0])) };
      }
    }
    return { name: null, buf: null };
  };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ width = 2560, height = 1250, at: page = 'a1' } = {}) => {
    const tag = `${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); null`);
    await fresh();
    const ids = Object.fromEntries(['title', 'cast', 'set', 'a1', 'a2', 'solo', 'blank', 'one'].map((k) => [k, `stage-${tag}-${k}`]));
    await ev(`(() => { const W = window, ids = ${J(ids)};
      const el = (id, t, text) => ({ id, t, text });
      const p = W.wrizoCreateProject('The Net');
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
      const script = (id, name, order, els, k, form) => {
        born(id, els.map((e) => e.text).join('\\n\\n'), order === null ? { pageType: 'script', origin: 'loose' } : { pageType: 'script', origin: 'project', projectId: p.id, orderIndex: order }, k);
        const settings = name ? { name, level: 0, ...(form ? { scriptForm: form } : {}) } : null;
        W.wrizoPatchEntry(id, { ...(settings ? { pageSettings: settings } : {}), script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } });
      };
      born(ids.title, 'The Net', { origin: 'project', projectId: p.id, orderIndex: 0 }, 1);
      W.wrizoPatchEntry(ids.title, { pageSettings: { template: 'title', name: 'Title Page', level: 0 } });
      born(ids.cast, 'ADA, who mends nets. ODRAN, her brother.', { origin: 'project', projectId: p.id, orderIndex: 1 }, 2);
      W.wrizoPatchEntry(ids.cast, { pageSettings: { name: 'Characters', level: 0 } });
      born(ids.set, 'A kitchen over the harbour.', { origin: 'project', projectId: p.id, orderIndex: 2 }, 3);
      W.wrizoPatchEntry(ids.set, { pageSettings: { name: 'Setting', level: 0 } });
      script(ids.a1, 'Act One', 3, [el('h1', 'scene', 'the harbour kitchen'), el('r1', 'shot', 'AT RISE: Ada mends a net.'), el('x1', 'action', '(She does not look up.)'), el('c1', 'character', 'ada'), el('d1', 'dialogue', ${J(SPEECH)}), el('t1', 'transition', 'blackout.')], 4, 'stage');
      script(ids.a2, 'Act Two', 4, [el('h2', 'scene', 'the quay, later'), el('x2', 'action', '(Night.)'), el('c2', 'character', 'odran'), el('d2', 'dialogue', 'Nine.')], 5, 'stage');
      script(ids.solo, null, null, [el('h3', 'scene', 'int. shed - day'), el('c3', 'character', 'odran'), el('d3', 'dialogue', 'Nine.'), el('a3', 'action', 'He goes.')], 6, null);
      for (const [id, name] of [[ids.blank, 'Harbor'], [ids.one, 'Harbor One']]) {
        const q = W.wrizoCreateProject(name);
        W.wrizoPatchProject(q.id, { kind: 'screenplay' });
        born(id, '', { pageType: 'script', origin: 'project', projectId: q.id, orderIndex: 0 }, 7);
        W.wrizoPatchEntry(id, { script: { v: 1, scenes: [{ id: id + '-h', heading: el(id + '-h', 'scene', ''), body: [] }] } });
      }
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[page]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[page]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the page', 60000))) shut.push(`${width}:${page}`);
    await ev("window.machina2Clock?.('23:00'); null");
    await sleep(700);
    return ids;
  };

  // one line of her script, as the screen draws it
  const lines = () => ev(`(() => [...document.querySelectorAll('.script-sheet [data-doc-index]')].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return { t: e.dataset.type, left: Math.round(r.left * 10) / 10, width: Math.round(r.width * 10) / 10, align: s.textAlign, italic: s.fontStyle, caps: s.textTransform, text: e.textContent }; }))()`);
  const furniture = () => ev("(() => ({ scene: [...document.querySelectorAll('.script-furniture[data-furniture=\"scene\"]')].map((e) => e.textContent.trim()), number: [...document.querySelectorAll('.script-page-number')].map((e) => e.textContent.trim()) }))()");
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const elementWords = async () => {
    await app.mouseMove(1000, 600); await sleep(300);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs opens a menu at its tab as a hand does)). As it stood:
    //> if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    //> if (await ev("document.querySelector('#wz-sliver-tab-text')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-sliver-tab-text', 600);
    await menuAt(app, 'left', 'text', 600);
    return ev("[...document.querySelectorAll('[data-script-element] .wz-element-name')].map((e) => e.textContent.trim())");
  };
  const caretAtEndOf = async (i) => {
    const p = await ev(`(() => { const e = document.querySelector('.script-sheet [data-doc-index="${i}"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height - 4) }; })()`);
    if (!p) { unreached.push('line ' + i); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(400);
    await stroke('End', 'End', 35);
    return true;
  };
  const activeLine = () => ev("(() => { const e = document.querySelector('.script-el-active'); return e ? { t: e.dataset.type, i: Number(e.dataset.docIndex), text: e.textContent } : null; })()");

  // ---- L1, L2, L5: the page and the PDF, at 2560
  await open({ at: 'a1' });
  const play = await lines();
  const by = (rows, t) => (rows || []).find((l) => l.t === t) || null;
  const speech = by(play, 'dialogue'), name = by(play, 'character'), direction = by(play, 'action'), rise = by(play, 'shot'), head = by(play, 'scene');
  const ch = speech ? speech.width / 60 : 0;
  const near = (a, b, d = 2) => Math.abs(a - b) <= d;
  ok('L1 the speech is the full width, the name centered over it, the direction and At Rise indented 20 columns in italic',
    !!speech && !!name && !!direction && !!rise && !!head && ch > 4
    && near(speech.left, head.left) && near(name.left, speech.left) && near(name.width, speech.width) && name.align === 'center'
    && near(direction.left - speech.left, 20 * ch, 3) && direction.italic === 'italic' && near(rise.left, direction.left) && rise.italic === 'italic' && rise.caps === 'none',
    { ch, speech, name, direction, rise, head });
  const f = await furniture();
  // and when her caret leaves the head, "SCENE 1" still stands over it
  await caretAtEndOf(2);
  const fAway = await furniture();
  ok('L2 "SCENE 1" stands over the setting, with her caret on it or away from it, and the page number is I-1-1', J(f.scene) === J(['SCENE 1']) && J(fAway.scene) === J(['SCENE 1']) && f.number[0] === 'I-1-1', { f, fAway });
  await frame('stage-page-machina-2560');

  // ---- L3: the Elements list
  const words = await elementWords();
  ok('L3 Elements: Scene, Stage Direction, Character, Parenthetical, Dialogue, Blackout, At Rise, General',
    J(words) === J(['Scene', 'Stage Direction', 'Character', 'Parenthetical', 'Dialogue', 'Blackout', 'At Rise', 'General']), words);
  await frame('stage-elements-machina-2560');

  // ---- L5: the PDF of the whole play
  // SUPERSEDED (PRESETS-B, Dec 25: a screenplay’s Publish opens the Export window itself (piece L); the small sheet between is gone where the window is). As it stood:
  //> const openSheet = async () => { if (!(await ev("!!document.querySelector('.sprint-modal')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]'); return until("!!document.querySelector('.sprint-modal [data-script-export]')", 'the Publish sheet'); };
  const openSheet = async () => { if (!(await ev("!!document.querySelector('[data-export-window]')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]'); return until("!!document.querySelector('[data-export-window]')", 'the Export window'); };
  await open({ at: 'a1' });
  // SUPERSEDED (PRESETS-B, Dec 25: a screenplay’s Publish opens the Export window itself (piece L); the small sheet between is gone where the window is). As it stood:
  //> await openSheet(); await press('[data-script-export]', 900);
  await openSheet(); await sleep(400);
  await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000);
  await press('[data-export-way="pdf-script"] .wz-export-pick', 700);
  await frame('stage-export-machina-2560');
  const windowNow = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; return { text: w.textContent.replace(/\\s+/g, ' '), rows: [...w.querySelectorAll('[data-export-row]')].map((r) => [r.querySelector('.wz-export-rowname')?.textContent.trim(), !!r.querySelector('[data-export-goes]')]), pager: w.querySelector('[data-export-pager] span')?.textContent ?? null }; })()`);
  const atStart = await windowNow();
  await press('[data-export-pager] button:last-child', 500);
  const turned = await windowNow();
  const got = await download(() => press('[data-export-go]', 300));
  const pages = got.buf ? readPdf(got.buf) : [];
  const all = pages.map((pg) => pg.map((l) => l[2]));
  const one = pages.find((pg) => pg.some((l) => l[2] === 'THE HARBOUR KITCHEN')) || [];
  const two = pages.find((pg) => pg.some((l) => l[2] === 'THE QUAY, LATER')) || [];
  const row = (pg, text) => pg.find((l) => l[2] === text) || null;
  const cast = pages[1] || [], set = pages[2] || [];
  const front = !!row(cast, 'CHARACTERS') && cast.some((l) => l[2].startsWith('ADA, who mends nets.')) && !!row(set, 'SETTING') && !!row(set, 'A kitchen over the harbour.') && !cast.concat(set).some((l) => /^I+-\d+-\d+$/.test(l[2]));
  const speechRows = one.filter((l) => SPEECH.startsWith(l[2]) || SPEECH.includes(l[2]) && l[2].length > 12);
  ok('L5 the PDF is the page: Characters and Setting ahead of it, SCENE 1 over the setting, the name centered, a full-width speech in three lines, italic directions, I-1-1 and II-1-2, each act on its own page',
    front && !!row(one, '(She does not look up.)') && row(one, '(She does not look up.)')[3] === 'F5' && !!row(one, 'ADA') && row(one, 'ADA')[3] === 'F1' && !!row(one, 'SCENE 1') && !!row(one, 'ADA') && near(row(one, 'ADA')[1], 29, 1) && speechRows.length === 3 && speechRows.every((l) => l[1] === 0)
    && !!row(one, '(She does not look up.)') && row(one, '(She does not look up.)')[1] === 20 && one.some((l) => l[2] === 'I-1-1') && two.some((l) => l[2] === 'II-1-2') && !!row(two, 'SCENE 1') && one !== two,
    { name: got.name, pages: all.map((p) => p.slice(0, 12)), speechRows });

  // ---- L7: the window's words and the two text files
  await press('[data-export-way="fountain"] .wz-export-pick', 700);
  const fountain = await download(() => press('[data-export-go]', 300));
  await press('[data-export-way="fdx"] .wz-export-pick', 700);
  const fdx = await download(() => press('[data-export-go]', 300));
  const goes = Object.fromEntries(atStart?.rows ?? []);
  ok('L7 the Export window says Stage Play with its 2 pages, ticks Characters and Setting and turns to them; At Rise keeps her capitals in Fountain and Final Draft',
    !!atStart && atStart.text.includes('Stage Play · 2 Pages') && goes.Characters === true && goes.Setting === true && atStart.pager === 'Title Page' && turned?.pager === 'Characters'
    && !!fountain.buf && fountain.buf.toString('utf8').includes('AT RISE: Ada mends a net.') && !!fdx.buf && /<Paragraph Type="Action">\s*<Text>AT RISE: Ada mends a net\.</.test(fdx.buf.toString('utf8')),
    { atStart, turned, fountain: fountain.buf?.toString('utf8').slice(0, 300), fdx: fdx.name });

  // ---- L4: the keys
  await open({ at: 'a1' });
  await caretAtEndOf(4);
  await enter();
  const afterSpeech = await activeLine();
  await open({ at: 'a1' });
  await caretAtEndOf(2);
  await enter();
  const born = await activeLine();
  await type('He waits');
  await enter();
  const left = born ? (await lines())[born.i] : null;
  ok('L4 Enter after a speech gives a name; a direction she leaves takes its brackets', afterSpeech?.t === 'character' && born?.t === 'action' && left?.text === '(He waits)', { afterSpeech, born, left });

  // ---- the laptop picture
  await open({ width: 1366, height: 768, at: 'a1' });
  await frame('stage-page-machina-1366');

  // ---- L6: a screenplay is as it was
  await open({ at: 'solo' });
  const film = await lines();
  const fName = by(film, 'character'), fSpeech = by(film, 'dialogue'), fHead = by(film, 'scene'), fAct = by(film, 'action');
  const ff = await furniture();
  const filmWords = await elementWords();
  ok('L6 a screenplay Page is as it was: the name indented and not centered, the speech narrow, no SCENE line, no number on page 1, its own Elements',
    !!fName && !!fSpeech && !!fHead && !!fAct && fName.align !== 'center' && fName.left - fHead.left > 40 && fSpeech.width < fHead.width - 40 && fAct.italic !== 'italic'
    && ff.scene.length === 0 && ff.number.length === 0 && filmWords.includes('Shot') && filmWords.includes('Transition') && filmWords.includes('Action') && filmWords.includes('Scene Heading'),
    { fName, fSpeech, fHead, fAct, ff, filmWords });

  // ---- L8: a preset makes the play
  const docOf = (id) => ev(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const me = all.find((e) => e.id === ${J(id)});
    return all.filter((e) => !e.deletedAt && me && e.projectId === me.projectId).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
      .map((e) => [e.pageSettings?.name ?? '', e.pageType === 'script' ? 'script' : 'page', e.pageSettings?.template ?? null, e.pageSettings?.scriptForm ?? null, (e.script?.scenes || []).length, e.id === ${J(id)}]); })()`);
  const presetsOpen = async () => {
    await app.mouseMove(1000, 600); await sleep(300);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs opens a menu at its tab as a hand does)). As it stood:
    //> if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    //> if (await ev("document.querySelector('#wz-sliver-tab-parts')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-sliver-tab-parts', 600);
    await menuAt(app, 'left', 'parts', 600);
    // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). As it stood:
    //> await press('.wz-sliver [data-doc-kind]', 600);
    await press('.wz-sliver [data-doc-menu-item="special"]', 500);
    await press('[data-doc-menu] [data-doc-kind]', 600);
  };
  const plain = (name, template = null) => [name, 'page', template, null, 0, false];
  const ahead = [plain('Title Page', 'title'), plain('Characters'), plain('Setting')];
  const ids8 = await open({ at: 'blank' });
  await presetsOpen();
  // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). As it stood:
  //> const groups = await ev("[...document.querySelectorAll('.wz-sliver [data-preset-group]')].map((g) => [g.dataset.presetGroup, [...g.querySelectorAll('[data-preset-pick]')].map((b) => b.textContent.trim())])");
  const groups = await ev("[...document.querySelectorAll('[data-doc-menu] [data-preset-group]')].map((g) => [g.dataset.presetGroup, [...g.querySelectorAll('[data-preset-pick]')].map((b) => b.textContent.trim())])");
  await frame('stage-presets-menu-machina-2560');
  // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). As it stood:
  //> await press('.wz-sliver [data-preset-pick="stage-play"]', 2500);
  await press('[data-doc-menu] [data-preset-pick="stage-play"]', 2500);
  const stageDoc = await docOf(ids8.blank);
  const headStage = await furniture();
  const wordsStage = await elementWords();
  await frame('stage-preset-machina-2560');
  const ids1 = await open({ at: 'one' });
  await presetsOpen();
  // SUPERSEDED (PRESETS-B, Dec 25: From a Preset stands at the foot of the Sections' ▾ list, which may hang outside the menu). As it stood:
  //> await press('.wz-sliver [data-preset-pick="one-act-play"]', 3500);
  await press('[data-doc-menu] [data-preset-pick="one-act-play"]', 3500);
  const oneDoc = await docOf(ids1.one);
  const headOne = await furniture();
  await caretAtEndOf(0);
  await type('A kitchen');
  await sleep(3500);   // past the editor's own save (2 s), so what is read is what it wrote
  const typed = await docOf(ids1.one);
  const headTyped = await furniture();
  await frame('stage-oneact-machina-2560');
  ok('L8 Stage Play and One-Act Play make their Sections (her empty one becomes the act, a one-act opens with three scenes), the open page reads as a play at once, and her typing keeps the three',
    J((groups.find((g) => g[0] === 'stage') || [])[1]) === J(['Stage Play', 'One-Act Play', 'Ten-Minute Play'])
    && J(stageDoc) === J([...ahead, ['Act One', 'script', null, 'stage', 1, true], ['Act Two', 'script', null, 'stage', 1, false]]) && J(headStage.scene) === J(['SCENE 1']) && wordsStage.includes('At Rise')
    && J(oneDoc) === J([...ahead, ['The Play', 'script', null, 'stage', 3, true]]) && J(headOne.scene) === J(['SCENE 1', 'SCENE 2', 'SCENE 3']) && J(typed) === J(oneDoc) && J(headTyped.scene) === J(headOne.scene),
    { groups, stageDoc, headStage, wordsStage, oneDoc, headOne, typed, headTyped });

  // ---- L9: the questions, on a play's Structure tab
  const doorRight = () => ev("(() => { const g = document.querySelector('.wz-tutor-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-tutor-grip' : '.nomad-door[data-side=\"right\"]'; })()");
  const structures = async () => {
    await app.mouseMove(1000, 600); await sleep(300);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge (scripts/menu-at.mjs opens a menu at its tab as a hand does); the Plan’s Presets stands in the menu’s head). As it stood:
    //> if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press(await doorRight(), 900);
    //> await press('#wz-tutor-tab-plan', 900);
    //> await press('[data-back-plan] [data-plan-presets]', 700);
    await menuAt(app, 'right', 'plan', 900);
    await press('.wz-tutor-panel [data-plan-presets]', 700);
    // SUPERSEDED (PRESETS-B, Dec 25: the list opens with the Presets mark, in the menu’s head). As it stood:
    //> return ev("[...document.querySelectorAll('[data-back-plan] [data-plan-preset]')].map((b) => b.dataset.planPreset)");
    return ev("[...document.querySelectorAll('.wz-tutor-panel [data-plan-preset]')].map((b) => b.dataset.planPreset)");
  };
  await open({ at: 'a1' });
  const onPlay = await structures();
  await frame('stage-structures-list-machina-2560');
  // SUPERSEDED (PRESETS-B, Dec 25: the list hangs from the menu’s head now). As it stood:
  //> await press('[data-back-plan] [data-plan-preset="tenminute"]', 1800);
  await press('.wz-tutor-panel [data-plan-preset="tenminute"]', 1800);
  const planText = await ev("(document.querySelector('[data-back-plan]')?.innerText || '').replace(/\\s+/g, ' ')");
  await frame('stage-structure-machina-2560');
  await open({ at: 'solo' });
  const onFilm = await structures();
  ok('L9 a play\'s Structure tab offers Stage Play, One-Act Play and Ten-Minute Play first and lays the questions under their names; a screenplay\'s offers none of them',
    J(onPlay.slice(0, 3)) === J(['stageplay', 'oneact', 'tenminute']) && planText.includes('Who are they to each other before the play begins?') && planText.includes('Who is on stage when the lights come up, and what do they want from each other?')
    && onFilm.length > 3 && !onFilm.some((id) => ['stageplay', 'oneact', 'tenminute'].includes(id)), { onPlay, planText: planText.slice(0, 500), onFilm });

  ok('L0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 10), shut });
}, { label: 'script-stage-live' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 2400)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-STAGE-LIVE-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-STAGE-LIVE-DEC24 VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
