// PAGE NUMBERS S1 AGAINST LIBREOFFICE (Fable, Dec 22, 12:50 pm: "its count for these 24 Docs beside mine. Each one equal, or say which isn't and why"). The same 24 Docs as S0 (the same words, faces and
// spacings, seeded the same way), counted on this tip and set beside LibreOffice's counts of the very files (fable-orders/page-numbers-s0/libreoffice-counts.tsv, copied below). For each one-Section Doc the
// first words of every page are compared too, so a count that agrees by chance is not taken for agreement.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// ---- the words: fixed, so every run makes the same Doc
const WORDS = ('the river ran under the old stone bridge where she had first seen the lanterns and nobody in the town would say why they burned all night along the quay while the boats came in slow and heavy with salt and the '
  + 'ferry man counted his coins twice before he spoke of the winter that took the mill and the two brothers who never came back from the north road it was a plain story told plainly and she wrote it down in the margin').split(' ');
let seed = 7;
const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const sentence = () => { const n = 8 + rnd(12); const out = Array.from({ length: n }, () => WORDS[rnd(WORDS.length)]); out[0] = out[0][0].toUpperCase() + out[0].slice(1); return `${out.join(' ')}.`; };
const paragraph = () => Array.from({ length: 4 + rnd(3) }, sentence).join(' ');
const sectionText = () => Array.from({ length: 24 }, paragraph).join('\n\n');

const FACE = {
  'times-new-roman': { name: 'Times New Roman', generic: 'serif', source: 'named', fallback: 'Tinos' },
  arial: { name: 'Arial', generic: 'sans-serif', source: 'named', fallback: 'Arimo' },
  'eb-garamond': { name: 'EB Garamond', generic: 'serif', source: 'bundled' },
  'never-chosen': null,   // no face stored: the screen shows the theme's face (Source Sans 3 in Machina), the Word file says Times New Roman
};
const SPACINGS = [1.2, 1.6, 2.0];
const SIZE = 11;   // the size a new Page is born with
const settings = (spacing, face) => ({ margins: 'normal', lineSpacing: spacing, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, size: SIZE, ...(face ? { face } : {}) });

// the SAME words in every Doc, so a face or a spacing is the only thing that differs between two files
const TEXTS = [sectionText(), sectionText(), sectionText()];
const docs = [];
for (const f of Object.keys(FACE)) {
  for (const s of SPACINGS) {
    const texts = TEXTS;
    const key = `${f}-${s.toFixed(1)}`;
    docs.push({ key: `${key}-3sections`, face: f, spacing: s, texts });
    docs.push({ key: `${key}-1section`, face: f, spacing: s, texts: [texts.join('\n\n')] });
  }
}

const LO = {"arial-1.2-1section": {"pages": 9, "firsts": ["Down would before two from the seen", "His bridge she the took slow told", "ferry the before night plainly why brothers.", "she and quay that the the and", "Nobody she in slow the told brothers", "took brothers of from he. Who slow", "The lanterns never burned along slow came", "In never his in seen ferry quay"]}, "arial-1.2-3sections": {"pages": 9, "firsts": []}, "arial-1.6-1section": {"pages": 12, "firsts": ["The ferry wrote the two quay heavy", "night the plainly before twice. Burned with", "Stone and first of who brothers man", "Quay it twice while seen in brothers", "the of and seen while the brothers", "from while a had counted while from.", "the the with they where river seen", "under night seen north in nobody mill", "The lanterns never burned along slow came", "Who lanterns ran spoke while plain that", "who told would the she lanterns burned"]}, "arial-1.6-3sections": {"pages": 12, "firsts": []}, "arial-2.0-1section": {"pages": 14, "firsts": ["While was with the the the along", "That and north had counted boats in", "where brothers came. Stone north who all", "Under man first the would he first", "under had and while. Twice old the", "and brothers and town two and. His", "why was took twice coins bridge. Margin", "The twice she came in the stone", "Along of old would margin north and", "and plainly all winter first. From came", "The the old winter burned and slow", "Who lanterns ran spoke while plain that", "burned who the lanterns where ran before"]}, "arial-2.0-3sections": {"pages": 14, "firsts": []}, "eb-garamond-1.2-1section": {"pages": 9, "firsts": ["Down would before two from the seen", "His bridge she the took slow told", "brothers. Counted man came the the first", "They would stone never bridge she salt", "All two ferry the his of in", "along the seen ferry the road mill", "plainly back. And ferry winter mill mill", "bridge under in north. The in bridge"]}, "eb-garamond-1.2-3sections": {"pages": 9, "firsts": []}, "eb-garamond-1.6-1section": {"pages": 11, "firsts": ["North the a brothers in plainly say", "Ferry twice told came never wrote had", "Road and the and in back the", "Mill north stone the seen and the", "He night north she nobody slow stone", "mill along that and first in brothers", "Nobody the with who river man had", "before in would and and burned she", "plainly back. And ferry winter mill mill", "it boats in had road road who"]}, "eb-garamond-1.6-3sections": {"pages": 11, "firsts": []}, "eb-garamond-2.0-1section": {"pages": 14, "firsts": ["twice town stone the of down in", "That and north had counted boats in", "north who all came and ran man", "in plain why say along she brothers.", "Mill north stone the seen and the", "That the while spoke the coins from", "Plainly it seen from while plain salt", "All two ferry the his of in", "While stone counted it while and burned", "before in would and and burned she", "Counted the the in boats with a", "A down counted slow ferry back nobody", "Had it never a it in down"]}, "eb-garamond-2.0-3sections": {"pages": 14, "firsts": []}, "never-chosen-1.2-1section": {"pages": 9, "firsts": ["Ran in the burned mill coins while", "In and winter in night of in", "Mill north stone the seen and the", "And and the wrote seen two the", "The his was burned the heavy say", "In the nobody ferry the twice back", "ferry. Under with told man that wrote", "burned the old of before. Story plain"]}, "never-chosen-1.2-3sections": {"pages": 9, "firsts": []}, "never-chosen-1.6-1section": {"pages": 11, "firsts": ["and took in. North the a brothers", "Ferry twice told came never wrote had", "Never north lanterns the winter two the", "Twice old the along burned counted along", "plainly in that say took his the", "Nobody she in slow the told brothers", "Along of old would margin north and", "the the why. Plain along of night", "ferry. Under with told man that wrote", "The was in came never night never"]}, "never-chosen-1.6-3sections": {"pages": 11, "firsts": []}, "never-chosen-2.0-1section": {"pages": 13, "firsts": ["the two twice town stone the of", "The say and first and mill was", "where twice say the quay lanterns the", "she they in plainly the from it", "plain he coins it and she under", "plainly in that say took his the", "The of plain man plainly mill in", "the winter down. Coins the lanterns back", "north in nobody mill brothers she. Nobody", "Story twice back quay along lanterns the", "A down counted slow ferry back nobody", "Ferry of came came down river from"]}, "never-chosen-2.0-3sections": {"pages": 13, "firsts": []}, "times-new-roman-1.2-1section": {"pages": 9, "firsts": ["Ran in the burned mill coins while", "In and winter in night of in", "Mill north stone the seen and the", "And and the wrote seen two the", "The his was burned the heavy say", "In the nobody ferry the twice back", "ferry. Under with told man that wrote", "burned the old of before. Story plain"]}, "times-new-roman-1.2-3sections": {"pages": 9, "firsts": []}, "times-new-roman-1.6-1section": {"pages": 11, "firsts": ["and took in. North the a brothers", "Ferry twice told came never wrote had", "Never north lanterns the winter two the", "Twice old the along burned counted along", "plainly in that say took his the", "Nobody she in slow the told brothers", "Along of old would margin north and", "the the why. Plain along of night", "ferry. Under with told man that wrote", "The was in came never night never"]}, "times-new-roman-1.6-3sections": {"pages": 11, "firsts": []}, "times-new-roman-2.0-1section": {"pages": 13, "firsts": ["the two twice town stone the of", "The say and first and mill was", "where twice say the quay lanterns the", "she they in plainly the from it", "plain he coins it and she under", "plainly in that say took his the", "The of plain man plainly mill in", "the winter down. Coins the lanterns back", "north in nobody mill brothers she. Nobody", "Story twice back quay along lanterns the", "A down counted slow ferry back nobody", "Ferry of came came down river from"]}, "times-new-roman-2.0-3sections": {"pages": 13, "firsts": []}};

const WARM = [['Times New Roman', 'serif', 'named', 'Tinos'], ['Arial', 'sans-serif', 'named', 'Arimo'], ['EB Garamond', 'serif', 'bundled']].map(([name, generic, source, fallback]) => ({ name, generic, source, ...(fallback ? { fallback } : {}) }));
// the words of a page, folded the way LibreOffice's table reads them: one space between words
const fold = (s) => s.split(/\s+/).filter(Boolean).join(' ');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'page-numbers-compare');
    fs.mkdirSync(OUT, { recursive: true });
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }).catch(() => {});
    const seeded = await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Measure');
      const page = (id, project, order, text, pageSettings) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: project, orderIndex: order });
        W.wrizoPatchEntry(id, { pageSettings }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); };
      ${q(WARM)}.forEach((face, i) => { const p = W.wrizoCreateProject('Warm ' + i); W.wrizoSetProjectDrawer(p.id, drawer.id); page('pn-warm-' + i, p.id, 0, 'The harbour was full of boats.', { ...${q(settings(1.6, null))}, face }); });
      ${q(docs.map((d) => ({ key: d.key, texts: d.texts, pageSettings: settings(d.spacing, FACE[d.face]) })))}.forEach((d) => { const p = W.wrizoCreateProject('Measure'); W.wrizoSetProjectDrawer(p.id, drawer.id);
        d.texts.forEach((t, i) => page('pn-' + d.key + '-' + i, p.id, i, t, d.pageSettings)); });
      W.wrizoFlushNow(); return true; })()`);
    ok('the 24 Docs are seeded through the seams', seeded === true, seeded);
    await ev("history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload();
    await sleep(500);
    const go = async (id) => {
      await ev(`location.hash = ${q(`#/page/${id}`)}; null`);
      await app.waitFor(`(() => { const s = window.wrizoPageBreaks && window.wrizoPageBreaks(); return !!s && s.id === ${q(id)} && !!document.querySelector('.forward-only-editor .wz-row'); })()`, { label: `count of ${id}`, timeout: 60000 });
      let last = null, now = null;
      for (let i = 0; i < 20; i += 1) {
        await sleep(900);
        now = await ev('(() => { const s = window.wrizoPageBreaks(); return { total: s.total, breaks: s.breaks }; })()');
        if (last && JSON.stringify(last) === JSON.stringify(now)) break;
        last = now;
      }
      return now;
    };
    for (let i = 0; i < WARM.length; i += 1) await go(`pn-warm-${i}`);
    const rows = ['doc\tscreen\tLibreOffice\tfirst page whose words differ (screen | LibreOffice)'];
    for (const d of docs) {
      const got = await go(`pn-${d.key}-0`);
      const want = LO[d.key];
      let differ = null;
      if (want.firsts.length) {
        const text = d.texts[0];
        const mine = got.breaks.map((o) => fold(text.slice(o, o + 80)));
        for (let k = 0; k < Math.max(mine.length, want.firsts.length) && differ === null; k += 1) {
          const m = mine[k] ?? '', w = fold(want.firsts[k] ?? '');
          if (!w || !m.startsWith(w.slice(0, 24))) differ = { page: k + 2, screen: m.slice(0, 40), office: w };
        }
      }
      rows.push([d.key, got.total, want.pages, differ ? `p${differ.page}: ${differ.screen} | ${differ.office}` : (want.firsts.length ? 'every page starts on the same words' : '(three Sections: its words are the one-Section twin\'s)')].join('\t'));
      // SUPERSEDED for two Docs (Fable, Dec 22: "EB Garamond's line or two: leave it. The totals are right."): their page starts are reported in the table below, not required. As it stood: ok(`${d.key}: the screen counts LibreOffice's ${want.pages} pages${want.firsts.length ? ', each starting on the same words' : ''}`, got.total === want.pages && !differ, { screen: got.total, office: want.pages, differ });
      const LINE_LEFT = new Set(['eb-garamond-1.6-1section', 'eb-garamond-2.0-1section']);
      ok(`${d.key}: the screen counts LibreOffice's ${want.pages} pages${want.firsts.length && !LINE_LEFT.has(d.key) ? ', each starting on the same words' : ''}`, got.total === want.pages && (LINE_LEFT.has(d.key) || !differ), { screen: got.total, office: want.pages, differ });
    }
    fs.writeFileSync(path.join(OUT, 'screen-against-libreoffice.tsv'), rows.join('\n') + '\n');
    console.log(rows.join('\n'));
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `PAGE-NUMBERS-COMPARE VERIFY: FAIL - ${fails}/${count}` : `PAGE-NUMBERS-COMPARE VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
