// SCRIPT batch 3, item 12: FOUNTAIN AND .FDX, FROM THE STORED SCRIPT. The real store/scriptExport.ts (with the real Title Page reader and screenplay metrics) is transpiled and
// run on an in-memory store, and its text compared exactly.
//   F1  every element type in Fountain, forced only where a line would read as something else, her marks escaped so her words stay words
//   F2  the Title Page leads as Fountain's keys; without one, a script that opens like a key is kept from being read as one
//   X1  .fdx: one paragraph per element with its type, in capitals where the screen draws capitals
//   X2  .fdx stays well-formed XML whatever she typed (markup characters, control characters, half a surrogate pair), with the Title Page
//   S1  the whole script: every screenplay Section in her order, an empty one and a prose one left out, named for the Project
//   S2  a page outside a Project, or in a set the app made, exports itself; a hand-changed Title Page is left off and said so
//   N1  (control) it only reads: nothing it imports from the store writes
// Run: node scripts/harness/script-export-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['F1', 'F2', 'X1', 'X2', 'S1', 'S2', 'N1'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const same = (a, b) => a === b;
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nSCRIPT-EXPORT-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-EXPORT-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

// ---- the store, in memory
const rows = [];
const projects = { ferry: { id: 'ferry', title: 'Late: Ferry?' }, loose: { id: 'loose', title: 'Loose', auto: true } };
const api = {
  getBinderPages: (id) => rows.filter((r) => r.projectId === id).map((r) => ({ ...r })),
  getJournalEntry: (id) => { const r = rows.find((x) => x.id === id); return r ? { ...r } : null; },
  getProject: (id) => projects[id] ?? null,
  isAutoSet: (p) => !!p?.auto,
};
let X, src;
try {
  src = read('../../src/store/scriptExport.ts');
  X = run(src, {
    './titlePage': run(read('../../src/store/titlePage.ts')),
    './scriptMetrics': run(read('../../src/store/scriptMetrics.ts'), { '../types': {} }),
    // (Dec 26, scene numbers: the writer counts them with store/sceneNumbers.ts, run here as it is)
    './sceneNumbers': run(read('../../src/store/sceneNumbers.ts'), { '../types': {} }),
    './scriptWhole': {
      scriptElements: (e) => (e.script ? e.script.scenes.flatMap((s) => [s.heading, ...s.body]) : []),
      hasScriptWords: (e) => !!e.script && e.script.scenes.some((s) => [s.heading, ...s.body].some((el) => el.text.trim())),
      scriptSections: (id) => rows.filter((r) => r.projectId === id && r.pageType === 'script').sort((a, b) => a.orderIndex - b.orderIndex),
      // (Dec 27, television says its acts: told by the Sections' names; no script of this file is an episode, and script-acts' own checks hold the acts)
      saysActs: () => false, actLines: () => null,
    },
    './pageExport': { safeFilenameBase: (raw, fall) => (String(raw ?? '').replace(/[:?]/g, ' ').replace(/\s+/g, ' ').trim() || fall), dateStampFallback: () => '2026-01-01', exportPageFiles: (e) => ({ base: `page ${e.id}` }) },
    './place': { compareSections: (a, b) => a.orderIndex - b.orderIndex },
    './persistence': api,
    // (Dec 26: scriptExport names its file by the document's one name, store/docName.ts: here every set has been named by her, so its title)
    './docName': { docCalled: (set) => set.title },
  });
} catch (e) {
  for (const n of NAMES) ok(`${n}: store/scriptExport.ts runs`, false, String(e?.message ?? e));
  done();
}

let n = 0;
const el = (t, text) => ({ id: `e${n++}`, t, text });

// ---- F1
const body = [
  el('scene', 'int. kitchen - day'),
  el('action', 'Mara waits.'),
  el('character', 'mara'), el('paren', 'quietly'), el('dialogue', 'Not *yet*.\n\nNot_yet.'),
  el('scene', 'the harbour #3#'),
  el('action', 'INT. is what the sign says.\n.45 on the table\n> arrow\n# one\n= two\n~ three\n! four\n@ five\nBANG\nA [[note]] and /* more */ and a back\\slash'),
  el('dialogue', 'Nobody said this.'),
  el('transition', 'cut to:'), el('transition', 'fade out.'),
  el('shot', 'angle on the water'),
  el('general', 'General words.'),
  el('action', '   '),
  el('character', 'r2'), el('dialogue', 'Beep ^'),
];
const F1 = [
  'INT. KITCHEN - DAY',
  '', 'Mara waits.',
  '', 'MARA', '(quietly)', 'Not \\*yet\\*.', '  ', 'Not\\_yet.',
  '', '.THE HARBOUR \\#3\\#',
  '', '!INT. is what the sign says.', '!.45 on the table', '!> arrow', '!# one', '!= two', '!~ three', '!! four', '!@ five', '!BANG', 'A [\\[note]\\] and /\\* more \\*/ and a back\\\\slash',
  // SUPERSEDED (EXPORT, Dec 24: the app now opens its own Fountain files again, and a Shot, a General line and a speech with no name over it came back as Action; a comment says which, and
  // other Fountain apps ignore it). The original, verbatim:
  //>  '', 'Nobody said this.',
  //>  '', '!ANGLE ON THE WATER',
  //>  '', 'General words.',
  // SUCCESSOR:
  '', 'Nobody said this. /*dialogue*/',
  '', 'CUT TO:',
  '', '> FADE OUT.',
  '', '!ANGLE ON THE WATER /*shot*/',
  '', 'General words. /*general*/',
  '', 'R2', 'Beep ^',
  '',
].join('\n');
const f1 = X.fountainText([body], null);
ok('F1: every element type in Fountain, forced only where it must be, her marks escaped', same(f1, F1), { got: f1.split('\n'), want: F1.split('\n') });

// ---- F2
const title = { contact: ['Bo Lind, agent', '', '14 Quay Street'], words: 'About 9,000 words', title: 'The Late Ferry', author: 'Ada Marsh' };
const f2 = X.fountainText([[el('scene', 'int. shed - day')]], title);
const F2 = 'Title: The Late Ferry\nCredit: by\nAuthor: Ada Marsh\nContact:\n    Bo Lind, agent\n    14 Quay Street\n\nINT. SHED - DAY\n';
const keyish = X.fountainText([[el('action', 'Note: bring rope.')]], null);
ok('F2: the Title Page leads as Fountain\'s keys; a script that opens like a key is not read as one', same(f2, F2) && same(keyish, '\nNote: bring rope.\n'), { f2, keyish });

// ---- X1
const para = (xml) => [...(xml.split('<TitlePage>')[0]).matchAll(/<Paragraph Type="([^"]+)">\s*<Text>([\s\S]*?)<\/Text>\s*<\/Paragraph>/g)].map((m) => [m[1], m[2]]);
const x1 = X.fdxText([[el('scene', 'int. kitchen - day'), el('action', 'One.\nTwo.'), el('character', 'mara'), el('paren', '(quietly)'), el('dialogue', 'Not yet.'), el('transition', 'cut to:'), el('shot', 'angle'), el('general', 'Odds.'), el('action', '  ')]], null);
const X1 = [['Scene Heading', 'INT. KITCHEN - DAY'], ['Action', 'One.'], ['Action', 'Two.'], ['Character', 'MARA'], ['Parenthetical', '(quietly)'], ['Dialogue', 'Not yet.'], ['Transition', 'CUT TO:'], ['Shot', 'ANGLE'], ['General', 'Odds.']];
ok('X1: .fdx has one paragraph per element with its type, capitals where the screen draws them',
  JSON.stringify(para(x1)) === JSON.stringify(X1) && /<FinalDraft DocumentType="Script"[^>]*Version="1">/.test(x1) && !x1.includes('<TitlePage>'), { got: para(x1), head: x1.slice(0, 200) });

// ---- X2
const wellFormed = (xml) => {
  const stripped = xml.replace(/<\?xml[^>]*\?>/, '');
  const stack = [];
  for (const m of stripped.matchAll(/<(\/?)([A-Za-z]+)((?:\s+[A-Za-z]+="[^"<&]*")*)\s*(\/?)>|([<])|(&(?!(?:amp|lt|gt|quot|apos);))/g)) {
    if (m[5] || m[6]) return false;
    if (m[4]) continue;
    if (!m[1]) stack.push(m[2]); else if (stack.pop() !== m[2]) return false;
  }
  return stack.length === 0 && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/.test(xml) && !/\p{Surrogate}/u.test(xml);
};
const nasty = 'a < b && c > "d" \u0001\u000B \uD800 e </Text> 😀';
const x2 = X.fdxText([[el('action', nasty)]], title);
const sheet = [...(x2.split('<TitlePage>')[1] ?? '').matchAll(/<Paragraph Alignment="([^"]+)">\s*<Text>([\s\S]*?)<\/Text>/g)].map((m) => [m[1], m[2]]);
ok('X2: .fdx stays well-formed whatever she typed, and carries the Title Page',
  wellFormed(x2) && para(x2)[0]?.[1] === 'a &lt; b &amp;&amp; c &gt; &quot;d&quot;   e &lt;/Text&gt; 😀'
  && JSON.stringify(sheet) === JSON.stringify([['Center', 'THE LATE FERRY'], ['Center', 'by'], ['Center', 'Ada Marsh'], ['Left', 'Bo Lind, agent'], ['Left', '14 Quay Street']]), { text: para(x2), sheet, wf: wellFormed(x2) });

// ---- S1, S2
const page = (id, projectId, orderIndex, extra) => rows.push({ id, projectId, orderIndex, text: '', ...extra });
const script = (id, projectId, orderIndex, els) => page(id, projectId, orderIndex, { pageType: 'script', script: { v: 1, scenes: els.length ? [{ id: els[0].id, heading: els[0], body: els.slice(1) }] : [] } });
page('tp', 'ferry', 0, { text: '>> \n\n>< The Late Ferry\n>< by\n>< Ada Marsh', pageSettings: { template: 'title' } });
script('two', 'ferry', 2, [el('scene', 'ext. slipway - dawn')]);
script('one', 'ferry', 1, [el('scene', 'int. office - night')]);
script('none', 'ferry', 3, []);
page('notes', 'ferry', 4, { text: 'Private notes.' });
const whole = X.scriptFile('two', 'fountain');
const wholeX = X.scriptFile('two', 'fdx');
ok('S1: the whole script, every screenplay Section in her order, named for the Project',
  whole.filename === 'Late Ferry.fountain' && wholeX.filename === 'Late Ferry.fdx' && !whole.titleUnread && whole.mime === 'text/plain' && wholeX.mime === 'application/xml'
  && same(whole.content, 'Title: The Late Ferry\nCredit: by\nAuthor: Ada Marsh\n\nINT. OFFICE - NIGHT\n\nEXT. SLIPWAY - DAWN\n') && !wholeX.content.includes('Private') && para(wholeX.content).length === 2,
  { name: whole.filename, content: whole.content });

script('solo', null, 0, [el('scene', 'int. shed - day')]);
script('a', 'loose', 0, [el('scene', 'int. a - day')]);
script('b', 'loose', 1, [el('scene', 'int. b - day')]);
const solo = X.scriptFile('solo', 'fountain'), auto = X.scriptFile('a', 'fountain');
rows.find((r) => r.id === 'tp').text = 'The Late Ferry\n>> x\n>< t\n>< by\n>< a\nstray line';
const unread = X.scriptFile('one', 'fountain');
ok('S2: a page outside a Project, or in a set the app made, exports itself; a hand-changed Title Page is left off and said so',
  solo.filename === 'page solo.fountain' && same(solo.content, 'INT. SHED - DAY\n') && auto.filename === 'page a.fountain' && same(auto.content, 'INT. A - DAY\n')
  && unread.titleUnread === true && unread.content.startsWith('INT. OFFICE - NIGHT'), { solo, auto, unread });

// ---- N1
const imports = [...src.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*'\.\/persistence[^']*'/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean));
ok('N1 (control): it only reads', imports.length > 0 && imports.every((name) => /^(get|is)[A-Z]/.test(name)), { imports });
done();
