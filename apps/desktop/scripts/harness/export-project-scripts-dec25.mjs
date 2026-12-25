// A PROJECT OF SCREENPLAYS AS ONE .ZIP (EXPORT; Fable, Dec 25, 10:42): on a Project that holds only screenplays, This Project gives one file each, in the kind she picks (PDF, Final Draft, Fountain),
// together in one .zip. Machina at 2560 x 1250 first, then the other looks at 1366 x 768.
//   PS1  a screenplay's window in such a Project offers This Project; it lists her screenplays in her list's order, the empty one off with its reason, and the three kinds; the printer beside Export on PDF alone
//   PS2  Fountain: one .zip named for the Project, one file for each ticked screenplay, named for its Doc (a second of one name gets " (2)"), each with its own words alone, acts in order
//        (the preview names the first of them as the .zip will)
//   PS3  Final Draft: each entry is a .fdx that reads as Final Draft's XML
//   PS4  PDF: each entry is a PDF
//   PS5  an unticked screenplay stays out, and her typed name names the .zip
//   PS6  in a Project with prose beside a screenplay, the screenplay's window offers no This Project, and the prose Page's This Project is as it was
//   PS7  at 1366, in Arbor, Flux and Nomad (as it was, and drawn again), This Project stands whole in the window and its Export is reached
//   PS8  closed, left for another of her screenplays and opened again with no reload (This Project is loaded late; a writer does not reload), it offers the same list and makes the same .zip
//   PS0  every page opened and every control was reached
// Run: node apps/desktop/scripts/harness/export-project-scripts-dec25.mjs (the hosted harness)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PS1', 'PS2', 'PS3', 'PS4', 'PS5', 'PS6', 'PS7', 'PS8', 'PS0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

/** The entries of a .zip whose members are stored as they are (store/zipStore.ts): name and bytes, in order. */
function unzip(buf) {
  const out = [];
  let at = 0;
  while (buf && at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50) {
    const method = buf.readUInt16LE(at + 8), size = buf.readUInt32LE(at + 18), nameLen = buf.readUInt16LE(at + 26), extra = buf.readUInt16LE(at + 28);
    const name = buf.subarray(at + 30, at + 30 + nameLen).toString('utf8');
    const start = at + 30 + nameLen + extra;
    out.push({ name, method, data: buf.subarray(start, start + size) });
    at = start + size;
  }
  return out;
}

const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};
const WORDS = {
  cold: [['scene', 'EXT. SEA WALL - NIGHT'], ['action', 'A lamp goes out.']],
  one: [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls.']],
  two: [['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay.']],
  first: [['scene', 'INT. NET LOFT - DAY'], ['action', 'Salt on every beam.']],
  second: [['scene', 'INT. CHAPEL - DUSK'], ['action', 'The bell is wrapped in cloth.']],
  empty: [['scene', '']],
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const h = document.elementFromPoint(x, y); return h && (e === h || e.contains(h)) ? { x, y } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const download = async (act) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-'));
    await app.enableDownloads(dir);
    await act();
    const deadline = Date.now() + 15000;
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
  const open = async (page, { theme = 'machina', land = false, width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await fresh();
    const ids = Object.fromEntries(['cold', 'one', 'two', 'first', 'second', 'empty', 'board', 'mixed', 'note'].map((k) => [k, `ps-${tag}-${k}`]));
    await ev(`(() => { const W = window, ids = ${J(ids)}, words = ${J(WORDS)};
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
      const script = (id, rows, set, order, name, k) => { born(id, rows.map((r) => r[1]).join('\\n\\n'), { pageType: 'script', origin: 'project', projectId: set.id, orderIndex: order }, k);
        const scenes = []; rows.forEach(([t, text], i) => { const el = { id: id + '-' + i, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
        W.wrizoPatchEntry(id, { script: { v: 1, scenes }, pageSettings: { name, level: 0 } }); };
      const drawer = W.wrizoCreateDrawer('The Tide Plays');
      const loose = W.wrizoParts.autoSet(drawer.id);
      script(ids.cold, words.cold, loose, 1, 'Cold Open', 1);
      const boat = W.wrizoCreateBinder('The Ninth Boat', 'screenplay', drawer.id);
      script(ids.one, words.one, boat, 1, 'Act One', 2); script(ids.two, words.two, boat, 2, 'Act Two', 3);
      const a = W.wrizoCreateBinder('Harbour Scenes', 'screenplay', drawer.id);
      script(ids.first, words.first, a, 1, 'Harbour', 4);
      const b = W.wrizoCreateBinder('Harbour Scenes', 'screenplay', drawer.id);
      script(ids.second, words.second, b, 1, 'Chapel', 5);
      const blank = W.wrizoCreateBinder('Unwritten', 'screenplay', drawer.id);
      script(ids.empty, words.empty, blank, 1, 'Blank', 6);
      born(ids.board, 'Loose ends', { pageType: 'board', origin: 'project', projectId: boat.id, orderIndex: 9, boxes: [{ id: 'p1', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text: 'Ends' }] }, 7);
      const salt = W.wrizoCreateDrawer('The Salt Road');
      const saltLoose = W.wrizoParts.autoSet(salt.id);   // made first: asked later, the app hands back the Project's first set, and her prose would land in the screenplay
      const play = W.wrizoCreateBinder('Salt Play', 'screenplay', salt.id);
      script(ids.mixed, words.one, play, 1, 'Only Act', 8);
      born(ids.note, 'Nobody in Corrow agreed on what the ninth boat had carried home.', { origin: 'project', projectId: saltLoose.id, orderIndex: 1 }, 9);
      W.wrizoFlushNow();
      return null; })()`);
    const prose = page === 'note';
    // `land`: Nomad drawn again (nomad/newLand.ts)
    await ev(`${prose ? `localStorage.setItem('wrizo-mode-page-${ids[page]}', 'drafting'); ` : ''}history.replaceState(null, '', '/?reorg=1${land ? '&land=1' : ''}#/page/${ids[page]}'); null`);
    await fresh();
    if (!(await until(`!!document.querySelector(${J(prose ? '.forward-only-editor' : '.script-sheet .script-el')}) && !!document.querySelector('[data-top-export]') && !document.querySelector('.wz-splash')`, 'the page', 60000))) unreached.push(`${theme} ${width}: the page ${page}`);
    await ev(`window.wrizoTheme?.set(${J(theme)}); window.machina2Clock?.('23:00'); document.documentElement.setAttribute('data-room', 'dark'); null`);
    await sleep(1200);
    return ids;
  };
  const openWindow = async () => { await press('[data-top-export]', 900); return until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000); };
  const scope = () => ev("(() => ({ project: !!document.querySelector('[data-export-window] [data-export-scope-pick=\"project\"]'), ways: [...document.querySelectorAll('[data-export-window] [data-export-way]')].map((e) => e.getAttribute('data-export-way')), kind: document.querySelector('[data-export-project]')?.getAttribute('data-export-project') ?? null, rows: [...document.querySelectorAll('[data-export-project] li[data-export-page]')].map((li) => ({ name: li.querySelector('.wz-export-rowname')?.textContent ?? '', on: !!li.querySelector('input:checked'), off: !!li.querySelector('input:disabled'), note: li.querySelector('.wz-export-left, .wz-export-board-count')?.textContent ?? '' })), note: document.querySelector('[data-export-note=\"project-zip\"]')?.textContent ?? '' }))()");
  const go = async (way) => { await press(`[data-export-way="${way}"] .wz-export-pick`, 900); return download(() => press('[data-export-go]', 400)); };

  // ---- PS1: from a screenplay's window ----
  let ids = await open('one');
  await openWindow();
  const before = await scope();
  await press('[data-export-window] [data-export-scope-pick="project"]', 1500);
  const s = await scope();
  await frame('ps-machina-2560-project');
  const names = s.rows.map((r) => r.name);
  const printer = () => ev("!!document.querySelector('[data-export-window] [data-export-print]')");
  const onPdf = await printer();
  await press('[data-export-way="fountain"] .wz-export-pick', 600);
  const onFountain = await printer();
  ok('PS1 a screenplay\'s window offers This Project: her screenplays in her list\'s order, the empty one off with its reason, and PDF, Fountain and Final Draft',
    before.project && s.kind === 'scripts' && J(names) === J(['Cold Open', 'The Ninth Boat', 'Harbour Scenes', 'Harbour Scenes', 'Unwritten'])
      && s.rows.slice(0, 4).every((r) => r.on && !r.off) && s.rows[4].off && /No Words/.test(s.rows[4].note) && /2 Sections/.test(s.rows[1].note)
      && J(s.ways) === J(['pdf-script', 'fountain', 'fdx']) && /\.zip/.test(s.note) && onPdf && !onFountain,
    { before, s, onPdf, onFountain });

  // ---- PS2: Fountain ----
  const f = await go('fountain');
  const fz = unzip(f.buf).map((e) => ({ name: e.name, method: e.method, text: e.data.toString('utf8') }));
  const by = (name) => fz.find((e) => e.name === name)?.text ?? '';
  const only = (text, mine, others) => mine.every((x, i) => text.includes(x) && (i === 0 || text.indexOf(mine[i - 1]) < text.indexOf(x))) && others.every((x) => !text.includes(x));
  const shown = await ev("document.querySelector('[data-export-first-file]')?.getAttribute('data-export-first-file') ?? null");
  ok('PS2 Fountain: one .zip named for the Project, a file for each ticked screenplay named for its Doc, each with its own words alone, acts in order',
    f.name === 'The Tide Plays.zip' && shown === 'Cold Open.fountain' && fz.every((e) => e.method === 0)
      && J(fz.map((e) => e.name)) === J(['Cold Open.fountain', 'The Ninth Boat.fountain', 'Harbour Scenes.fountain', 'Harbour Scenes (2).fountain'])
      && only(by('The Ninth Boat.fountain'), ['# Act One', 'Mara counts the hulls.', '# Act Two', 'Jory comes along the quay.'], ['Salt on every beam.', 'A lamp goes out.'])
      && only(by('Harbour Scenes.fountain'), ['INT. NET LOFT - DAY', 'Salt on every beam.'], ['The bell is wrapped', 'Mara'])
      && only(by('Harbour Scenes (2).fountain'), ['The bell is wrapped in cloth.'], ['Salt on every beam.'])
      && only(by('Cold Open.fountain'), ['EXT. SEA WALL - NIGHT', 'A lamp goes out.'], ['Mara', 'Jory']),
    { name: f.name, shown, entries: fz.map((e) => e.name), boat: by('The Ninth Boat.fountain').slice(0, 300) });

  // ---- PS3: Final Draft ----
  const x = await go('fdx');
  const xz = unzip(x.buf).map((e) => ({ name: e.name, text: e.data.toString('utf8') }));
  ok('PS3 Final Draft: each entry is a .fdx that reads as Final Draft\'s XML', x.name === 'The Tide Plays.zip' && xz.length === 4 && xz.every((e) => e.name.endsWith('.fdx') && e.text.startsWith('<?xml') && e.text.includes('<FinalDraft DocumentType="Script"')) && xz.some((e) => e.text.includes('Mara counts the hulls.')),
    { name: x.name, entries: xz.map((e) => e.name) });

  // ---- PS4: PDF ----
  const p = await go('pdf-script');
  const pz = unzip(p.buf);
  await frame('ps-machina-2560-pdf');
  ok('PS4 PDF: each entry is a PDF', p.name === 'The Tide Plays.zip' && pz.length === 4 && pz.every((e) => e.name.endsWith('.pdf') && e.data.subarray(0, 5).toString('latin1') === '%PDF-'),
    { name: p.name, entries: pz.map((e) => [e.name, e.data.length]) });

  // ---- PS5: a tick off, and her name ----
  await press('[data-export-project] li[data-export-page]:nth-child(2) input', 500);
  await ev("(() => { const i = document.querySelector('[data-export-window] [data-export-name]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'My Plays'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()");
  await sleep(300);
  const u = await go('fountain');
  const uz = unzip(u.buf).map((e) => ({ name: e.name, text: e.data.toString('utf8') }));
  ok('PS5 an unticked screenplay stays out, and her typed name names the .zip', u.name === 'My Plays.zip' && uz.length === 3 && !uz.some((e) => e.text.includes('Mara counts the hulls.')),
    { name: u.name, entries: uz.map((e) => e.name) });

  // ---- PS8: she closes it, goes to another of her screenplays and comes back to it, with no reload (Fable, Dec 25, 11:45: a piece loaded late is there at once the second time) ----
  await press('[data-export-window] [data-export-close]', 700);
  const shut = !(await ev("!!document.querySelector('[data-export-window]')"));
  await ev(`location.hash = '#/page/${ids.two}'; null`);
  const there = await until("!!document.querySelector('.script-sheet .script-el') && document.querySelector('.script-sheet')?.textContent?.includes('Jory comes along the quay.') && !document.querySelector('[data-export-window]')", 'the second act, with no reload', 20000);
  await sleep(800);
  await openWindow();
  await press('[data-export-window] [data-export-scope-pick="project"]', 1500);
  const again = await scope();
  const g = await go('fountain');
  const gz = unzip(g.buf).map((e) => e.name);
  ok('PS8 closed, left and opened again with no reload, This Project offers the same list and makes the same .zip',
    shut && there && again.kind === 'scripts' && J(again.rows.map((r) => [r.name, r.on, r.off])) === J(s.rows.map((r) => [r.name, r.on, r.off])) && g.name === 'The Tide Plays.zip' && J(gz) === J(fz.map((e) => e.name)),
    { shut, there, again, name: g.name, entries: gz });

  // ---- PS6: the mixed Project ----
  ids = await open('mixed');
  await openWindow();
  const fromScript = await scope();
  ids = await open('note');
  await openWindow();
  await press('[data-export-window] [data-export-scope-pick="project"]', 1500);
  const fromNote = await scope();
  ok('PS6 with prose beside a screenplay, the screenplay\'s window offers no This Project, and the prose Page\'s This Project is as it was',
    !fromScript.project && fromNote.kind === '' && fromNote.ways.includes('docx') && fromNote.rows.some((r) => r.off && /Screenplay/.test(r.note)),
    { fromScript, fromNote });

  // ---- PS7: the other looks on a laptop ----
  const looks = [];
  for (const [theme, land] of [['plateau', false], ['flux', false], ['nomad', false], ['nomad', true]]) {
    ids = await open('one', { theme, land, width: 1366, height: 768 });
    await openWindow();
    await press('[data-export-window] [data-export-scope-pick="project"]', 1500);
    const box = await ev("(() => { const w = document.querySelector('[data-export-window]'), go = w?.querySelector('[data-export-go]'); if (!go) return null; const r = w.getBoundingClientRect(), g = go.getBoundingClientRect(); const h = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2); return { in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, go: g.right <= r.right && g.bottom <= r.bottom && !!h && (h === go || go.contains(h)), rows: w.querySelectorAll('li[data-export-page]').length }; })()");
    await frame(`ps-${theme}${land ? '-land' : ''}-1366-project`);
    looks.push({ theme, land, box });
  }
  ok('PS7 at 1366, in Arbor, Flux and Nomad, This Project stands whole in the window and its Export is reached', looks.every((l) => l.box && l.box.in && l.box.go && l.box.rows === 5), looks);

  ok('PS0 every page opened and every control was reached', unreached.length === 0, { unreached: unreached.slice(0, 8) });
}, { label: 'export-project-scripts' });

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail.slice(0, 900)}]`);
const missing = NAMES.filter((k) => !checks.some((c) => c.name.startsWith(`${k} `)));
console.log(`EXPORT-PROJECT-SCRIPTS-DEC25 VERIFY: ${failed.length || missing.length ? `FAIL - ${failed.length}/${checks.length} failed${missing.length ? `, not reached: ${missing.join(' ')}` : ''}` : `PASS (${checks.length} checks)`}`);
process.exit(failed.length || missing.length ? 1 : 0);
