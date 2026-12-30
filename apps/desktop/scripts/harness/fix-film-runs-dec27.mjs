// A FILM RUNS ON (FIX; Fable, Dec 27, 5:30 am: Feature and Short Film are one running script, with no new sheet at a Section; known by the Section names; her Page's count, the Export
// window's sheets and the PDF agree; television keeps a sheet at each act). Four Sections of about 23, 72, 12 and 12 lines: five sheets if each starts its own, three running on.
//   F1  her Page counts 3, on the first Section and on the last, and the last Section's sheet is numbered 3
//   F2  the second Section's first sheet is page one: the first Section's lines stand quietly above hers, hers under them; its next sheet is 2
//   F3  the Export window says 3 pages, its first sheet holds both Sections' words, and the PDF has 3 sheets
//   F4  this Section alone (PDF of the page): its sheets and numbers are her Page's, and none of the other Section's words
//   F5  the Scenes tab's page is the running one
//   F6  the lines above hers read at 3.5 to 1 or better, quieter than hers, in four looks, day and night
//   T1  television (Teaser, Act One, Act Two, Act Three) keeps a sheet for each: 4, nothing above her lines
// Red on 31773e9f2. Run: node scripts/harness/fix-film-runs-dec27.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };

const LINE = 'She waits by the window and counts the boats as they come in, one after another.';
const script = (id, mark, scenes) => ({ v: 1, scenes: Array.from({ length: scenes }, (_, s) => ({ id: `${id}-s${s}`, heading: { id: `${id}-s${s}`, t: 'scene', text: `INT. ${mark} ${s + 1} - DAY` }, body: [0, 1, 2].map((a) => ({ id: `${id}-s${s}a${a}`, t: 'action', text: LINE })) })) });
const FILM = [['f1', 'Act One', 'ALPHA', 2], ['f2', 'Act Two A', 'BRAVO', 6], ['f3', 'Act Two B', 'CHARLIE', 1], ['f4', 'Act Three', 'DELTA', 1]];
const SHOW = [['t1', 'Teaser', 'ECHO', 1], ['t2', 'Act One', 'FOXTROT', 2], ['t3', 'Act Two', 'GOLF', 1], ['t4', 'Act Three', 'HOTEL', 1]];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    await app.emulateDpr(1, 1366, 900); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); history.replaceState(null, '', '/?reorg=1#/'); true");
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road');
      for (const [name, rows] of ${J([['The Ferry', FILM], ['The Channel', SHOW]])}) {
        const p = W.wrizoCreateProject(name, 'creative'); W.wrizoSetProjectDrawer(p.id, d.id);
        rows.forEach(([id, part, mark, scenes], i) => W.wrizoCreateJournalPage({ id, text: mark, pageType: 'script', createdAt: '2026-04-01T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
      }
      const script = ${script.toString().replace(/LINE/g, J(LINE))};
      for (const [id, part, mark, scenes] of ${J([...FILM, ...SHOW])}) W.wrizoPatchEntry(id, { script: script(id, mark, scenes), pageSettings: { name: part, level: 0 } });
      W.wrizoFlushNow(); return true; })()`);
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft(`!!document.querySelector('.script-sheet [data-doc-index]') && !!document.querySelector('[data-script-foot]')`, 20000); await sleep(1500); };
    const page = () => ev(`(() => { const foot = document.querySelector('[data-script-foot]')?.textContent ?? '', nums = (foot.match(/\\d+/g) ?? []).map(Number);
      const sheets = [...document.querySelectorAll('.script-sheet')].map((s) => { const above = [...s.querySelectorAll('.wz-script-above')], own = s.querySelector('[data-doc-index]');
        return { n: s.querySelector('.script-page-number')?.textContent ?? '', above: above.length, aboveText: above.map((a) => a.textContent).join(' '), under: !above.length || (!!own && own.getBoundingClientRect().top >= above[above.length - 1].getBoundingClientRect().bottom - 1) }; });
      return { foot, nums, total: nums[nums.length - 1] ?? null, sheets }; })()`);

    // F1 and F2: her Page
    await open('f1'); const a = await page();
    await open('f4'); const d = await page(); await shot('film-last-section');
    ok('F1 a film counts 3 pages, on its first Section and on its last, and the last one\'s sheet is page 3', a.total === 3 && d.total === 3 && d.sheets.length === 1 && d.sheets[0].n === '3.', { a: a.foot, d });
    await open('f2'); const b = await page(); await shot('film-second-section');
    ok('F2 the second Section begins on page one, under the first Section\'s lines, and its next sheet is 2', b.total === 3 && b.sheets.length === 2 && b.sheets[0].n === '' && b.sheets[0].above >= 8 && b.sheets[0].aboveText.includes('ALPHA') && b.sheets[0].under && b.sheets[1].n === '2.' && b.sheets[1].above === 0, b);

    // F3: the Export window and the PDF
    await ev("window.__blobs = []; const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (x) => { window.__blobs.push(x); return make(x); }; true");
    const openWindow = async () => { await app.keyCombo('e', { shift: true }); await sleep(900); return soft("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] text')", 30000); };
    const window_ = () => ev(`(() => { const d = document.querySelector('[data-export-window]'), s = d?.querySelector('[data-export-sheet="pdf"]'); return { way: d?.getAttribute('data-way') ?? null, says: d?.textContent ?? '', sheet: s ? [...s.querySelectorAll('text')].map((t) => t.textContent).join(' | ') : '' }; })()`);
    const up = await openWindow(); await sleep(600);
    const w = await window_(); await shot('film-export-window');
    ok('F3a the Export window says 3 pages, and its first sheet holds both Sections\' words', up && /\b3 pages(?![a-z])/i.test(w.says) && w.sheet.includes('ALPHA') && w.sheet.includes('BRAVO'), { up, way: w.way, says: w.says.slice(0, 300), sheet: w.sheet.slice(0, 300) });
    await ev("window.__blobs.length = 0; document.querySelector('[data-export-quick=\"pdf-script\"]')?.click(); true");
    await soft("window.__blobs.some((x) => x.type.startsWith('application/pdf'))", 40000);
    const sheets = await ev("(async () => { const x = window.__blobs.filter((q) => q.type.startsWith('application/pdf')).pop(); if (!x) return -1; return (new TextDecoder('latin1').decode(await x.arrayBuffer()).match(/\\/Type \\/Page\\b(?!s)/g) ?? []).length; })()");
    ok('F3b the PDF of the whole script has 3 sheets', sheets === 3, sheets);

    // F4: this Section alone
    await ev("document.querySelector('[data-export-way=\"pdf-page\"] .wz-export-pick')?.click(); true"); await sleep(1800);
    const one = await window_();
    ok('F4 the PDF of this Section alone: two sheets, as her Page has, and none of the first Section\'s words', one.way === 'pdf-page' && /\b2 pages(?![a-z])/i.test(one.says) && one.sheet.includes('BRAVO') && !one.sheet.includes('ALPHA'), { way: one.way, says: one.says.slice(0, 300), sheet: one.sheet.slice(0, 300) });
    await app.keyCombo('Escape'); await sleep(700);

    // F5: the Scenes tab's pages, in her Front menu
    await open('f4');
    await ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', code: 'BracketLeft', ctrlKey: true, bubbles: true, cancelable: true })); true"); await sleep(1200);
    await ev("[...document.querySelectorAll('.desk-frame-sliver-anchor [role=\"tab\"]')].find((t) => /scenes/i.test(t.getAttribute('aria-label') || t.textContent))?.click(); true"); await sleep(900);
    const at = await ev("(document.querySelector('.desk-frame-sliver-anchor')?.textContent ?? '').match(/p\\. ?\\d+/g)");
    await shot('film-scenes-tab');
    ok('F5 the Scenes tab counts the running pages: the last scene stands on page 3', Array.isArray(at) && at[at.length - 1].replace(/\D/g, '') === '3', at);

    // F6: the lines above hers are quiet and still read, in four looks, day and night
    await app.keyCombo('Escape'); await open('f2');
    const inks = [];
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) for (const room of ['light', 'dark']) {
      await ev(`window.wrizoTheme.set('${theme}'); document.documentElement.setAttribute('data-room', '${room}'); window.wrizoThemePrefs.set({ page: '${room}' }); true`); await sleep(1100);
      inks.push(await ev(`(() => { const rgb = (c) => { const n = (c.match(/[0-9.]+/g) ?? []).map(Number); return c.startsWith('color(') ? n.slice(0, 3) : n.slice(0, 3).map((v) => v / 255); };
        const lum = (c) => rgb(c).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round(10 * (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) / 10; };
        const sheet = document.querySelector('.script-sheet'), above = sheet.querySelector('.wz-script-above'), own = sheet.querySelector('.script-el[data-doc-index]');
        if (!above || !own) return { look: '${theme} ${room}', none: true };
        let ground = sheet; while (ground && /rgba\\(.*, 0\\)|transparent/.test(getComputedStyle(ground).backgroundColor)) ground = ground.parentElement;\n        const paper = getComputedStyle(ground ?? document.body).backgroundColor;
        return { look: '${theme} ${room}', above: ratio(getComputedStyle(above).color, paper), hers: ratio(getComputedStyle(own).color, paper), seen: getComputedStyle(above).opacity, raw: [paper, getComputedStyle(above).color, getComputedStyle(own).color] }; })()`));
      await shot(`film-above-${theme}-${room}`);
    }
    console.log('inks ' + JSON.stringify(inks));
    ok('F6 the lines above hers read at 3.5 to 1 or better and quieter than hers, in four looks, day and night', inks.every((x) => !x.none && x.seen === '1' && x.above >= 3.5 && x.hers >= x.above * 1.25), inks);
    await ev("window.wrizoThemePrefs.set({ page: 'light' }); window.wrizoTheme.set('machina'); document.documentElement.removeAttribute('data-room'); true"); await sleep(800);

    // T1: television keeps a sheet for each act
    await open('t1'); const t1 = await page();
    await open('t2'); const t2 = await page();
    ok('T1 television keeps a sheet for each Section: 4 pages, nothing above her lines', t1.total === 4 && t2.total === 4 && t2.sheets[0].above === 0 && t2.sheets[0].n === '2.', { t1, t2 });
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 500)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-FILM-RUNS-DEC27 VERIFY: ${fails || checks.length < 8 ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails || checks.length < 8 ? 1 : 0);
