// REVISE SPELLING — the browser's own spell-check, on in Revise ONLY.
// Nick: "Red squiggles for typos/misspellings, olive green squiggles for grammar
// errors, and only when the User is in Revise mode". This file covers the SPELLING
// half (red, the browser's own); grammar (olive) is a later item through TUTOR's S0.
//
// WHAT IS ASSERTED, AND WHY THE ATTRIBUTE. The squiggle is painted by the browser
// and is not in the DOM, so no check can see it. What the product controls is the
// `spellcheck` attribute on the writing surface, and that is exactly what changed
// (ForwardOnlyEditor used to hardcode false). The check reads BOTH the attribute and
// the live `.spellcheck` property, per mode, on the real page.
//
// A DRIVER CAN LIE BY DOING NOTHING: every mode read is preceded by a control that the
// mode switch actually LANDED (the strip tab reads active) — otherwise "Free Write
// reads false" would pass on a page that never left Revise's opposite. Modes are
// reached through the strip's own tabs (data-mode-key, the contract marker).
//
// Run: node scripts/harness/revspell.mjs   (from apps/desktop, dist-web built).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

let s1Succ = null;   // S1's successor verdict, kept for its parked record (PAGE TEMPLATES, Fable Oct 17)
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Fixtures ADOPTED from item112a.mjs (the standing law: adopt, do not re-derive).
const freshDesk = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};
const freshProsePage = async (app, width, height) => {
  await freshDesk(app, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (prose)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'prose page framed' });
  await app.emulateDpr(1, width, height);
  await sleep(300);
};

// Probe first, never assume: a missing tab yields null and a FAILED check, not an abort.
const enterMode = async (app, key) => {
  const had = await app.evalJs(`!!document.querySelector('.desk-mode-tab[data-mode-key="${key}"]')`);
  if (had) await app.evalJs(`document.querySelector('.desk-mode-tab[data-mode-key="${key}"]').click()`);
  await sleep(450);
  return had;
};
const readSurface = (app, key) => app.evalJs(`(() => {
  const tab = document.querySelector('.desk-mode-tab[data-mode-key="${key}"]');
  const ed = document.querySelector('.forward-only-editor');
  return {
    tabActive: !!tab && tab.classList.contains('active') && tab.getAttribute('aria-selected') === 'true',
    editorPresent: !!ed,
    attr: ed ? ed.getAttribute('spellcheck') : null,
    prop: ed ? ed.spellcheck : null,
    editable: ed ? ed.isContentEditable : null,
  };
})()`);

// ---- the STATIC census (browserless): which hosts ever turn spell-check on -------
const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
function walk(dir, acc = []) {
  for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name);
    if (n.isDirectory()) walk(p, acc); else if (/\.(ts|tsx)$/.test(n.name)) acc.push(p);
  }
  return acc;
}
const srcFiles = walk(SRC);
const sites = [];
for (const f of srcFiles) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/\bspellCheck\b/.test(line) && !/^\s*\/\//.test(line) && !/^\s*\*/.test(line)) sites.push(`${path.relative(SRC, f).replace(/\\/g, '/')}:${line.trim()}`);
  });
}
const truthy = sites.filter((s) => !/spellCheck=\{false\}/.test(s));
ok('S0: COVERAGE — the census read the whole client (> 100 source files), so the site list below means something and not blindness',
  srcFiles.length > 100, `files=${srcFiles.length}`);
// ARCHIVED PARK (#13 step 14): archive/revspell.mjs.parked.md record 1
const falseSites = sites.filter((s) => /spellCheck=\{false\}/.test(s));
const falseFields = falseSites.map((s) => (/data-field="([a-z]+)"/.exec(s) || [])[1] || null).sort();
const sheetSrc = fs.readFileSync(path.join(SRC, 'components/TitlePageSheet.tsx'), 'utf8').split('\n');
const titleLine = sheetSrc.find((l) => /data-field="title"/.test(l)) || null;   // the liveness read: the title field is really there, and is read by its own line
s1Succ = falseSites.length === 3 && falseSites.every((s) => s.startsWith('components/TitlePageSheet.tsx:')) && JSON.stringify(falseFields) === JSON.stringify(['author', 'contact', 'words']) && !!titleLine && !/spellCheck/.test(titleLine);
// ARCHIVED PARK (#13 step 14): archive/revspell.mjs.parked.md record 2
const ALLOWED_OFF = [
  { name: 'the Title Page sheet: author, contact, word line (Fable, Oct 17)', test: (s) => s.startsWith('components/TitlePageSheet.tsx:') && /data-field="(author|contact|words)"/.test(s) },
  { name: 'the typed-confirmation phrase input (Fable, Oct 19)', test: (s) => s.startsWith('components/DestructiveConfirm.tsx:') && /className="wz-destructive-input"/.test(s) },
];
const s1v2 = (all) => {
  const off = all.filter((x) => /spellCheck=\{false\}/.test(x));
  const stray = off.filter((x) => !ALLOWED_OFF.some((a) => a.test(x)));
  const fields = off.map((x) => (/data-field="([a-z]+)"/.exec(x) || [])[1] || null).filter(Boolean).sort();
  const phrase = off.filter((x) => ALLOWED_OFF[1].test(x));
  // liveness: each exemption is REALLY there, once per field - an exemption that matches nothing is not proof of anything
  return { pass: stray.length === 0 && off.length === 4 && JSON.stringify(fields) === JSON.stringify(['author', 'contact', 'words']) && phrase.length === 1 && !!titleLine && !/spellCheck/.test(titleLine), stray, fields, phrase: phrase.length };
};
const s1Now = s1v2(sites);
// PARKED 2026-12-01 (TRUST T3, Fable Dec 1, 7:53 pm: Settings' delete-my-account word input is a fifth hardcoded-off site, a typed-confirmation phrase). The line as it stood, verbatim; live successor: S1 [delete-my-account successor]:
// ok('S1 [delete-for-good successor]: no PROSE editor host hardcodes spellCheck={false}; the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields and the typed-confirmation PHRASE input (a command, not writing - Fable, Oct 19), each matched by name and each really there; the Title Page TITLE carries no spellCheck attribute',
//   s1Now.pass, JSON.stringify(s1Now));
// SUCCESSOR (TRUST T3, Fable Dec 1, 7:53 pm): the "Delete my account" box in Settings has its own typed-confirmation word input (SettingsPanel.tsx, value={word}) - a command, not writing, the category already allowed (DestructiveConfirm's phrase input). A fifth hardcoded-off site, by name.
const ALLOWED_OFF_V3 = [...ALLOWED_OFF, { name: 'the delete-my-account word input in Settings, a typed-confirmation phrase (Fable, Dec 1)', test: (s) => s.startsWith('components/cascade/SettingsPanel.tsx:') && /value=\{word\}/.test(s) }];
const s1v3 = (all) => {
  const off = all.filter((x) => /spellCheck=\{false\}/.test(x));
  const stray = off.filter((x) => !ALLOWED_OFF_V3.some((a) => a.test(x)));
  const fields = off.map((x) => (/data-field="([a-z]+)"/.exec(x) || [])[1] || null).filter(Boolean).sort();
  const phrase = off.filter((x) => ALLOWED_OFF_V3[1].test(x));
  const word = off.filter((x) => ALLOWED_OFF_V3[2].test(x));
  // liveness: each exemption is REALLY there, once per field - an exemption that matches nothing is not proof of anything
  return { pass: stray.length === 0 && off.length === 5 && JSON.stringify(fields) === JSON.stringify(['author', 'contact', 'words']) && phrase.length === 1 && word.length === 1 && !!titleLine && !/spellCheck/.test(titleLine), stray, fields, phrase: phrase.length, word: word.length };
};
const s1Now3 = s1v3(sites);
// PARKED 2026-12-24 (L117, As a Submission: the Export window asks who sends it, a name, an address, a phone and an email; one input, data-export-who). The line as it stood, verbatim; live successor: S1 [as-a-submission successor]:
//>ok('S1 [delete-my-account successor]: no PROSE editor host hardcodes spellCheck={false}; the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields, the typed-confirmation PHRASE input and the delete-my-account WORD input in Settings (both commands, not writing - Fable, Oct 19 and Dec 1), each matched by name and each really there; the Title Page TITLE carries no spellCheck attribute',
//>  s1Now3.pass, JSON.stringify(s1Now3));
// SUCCESSOR (Fable, Dec 24): the who-fields of As a Submission (reorg/ExportSettings.tsx) are a sender's name and address, the category the Title Page's author and contact are in. A sixth hardcoded-off site, by name.
const ALLOWED_OFF_V4 = [...ALLOWED_OFF_V3, { name: 'the who-fields of As a Submission: name, address, phone, email (Fable, Dec 24)', test: (s) => s.startsWith('reorg/ExportSettings.tsx:') && /data-export-who=\{key\}/.test(s) }];
const s1v4 = (all) => {
  const off = all.filter((x) => /spellCheck=\{false\}/.test(x));
  const stray = off.filter((x) => !ALLOWED_OFF_V4.some((a) => a.test(x)));
  const fields = off.map((x) => (/data-field="([a-z]+)"/.exec(x) || [])[1] || null).filter(Boolean).sort();
  const each = [1, 2, 3].map((n) => off.filter((x) => ALLOWED_OFF_V4[n].test(x)).length);   // the phrase, the word, the who-fields: each really there, once
  return { pass: stray.length === 0 && off.length === 6 && JSON.stringify(fields) === JSON.stringify(['author', 'contact', 'words']) && JSON.stringify(each) === '[1,1,1]' && !!titleLine && !/spellCheck/.test(titleLine), stray, fields, each };
};
const s1Now4 = s1v4(sites);
// SUCCESSOR (Fable, Dec 26: the Export window's Author field, reorg/ExportFormat.tsx, is a name, the category the Title Page's author is in). As it stood, verbatim:
//> ok('S1 [as-a-submission successor]: no PROSE editor host hardcodes spellCheck={false}; the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields, the typed-confirmation PHRASE input, the delete-my-account WORD input in Settings and the WHO-FIELDS of As a Submission (a sender\'s name and address), each matched by name and each really there; the Title Page TITLE carries no spellCheck attribute',
//> s1Now4.pass, JSON.stringify(s1Now4));
const ALLOWED_OFF_V5 = [...ALLOWED_OFF_V4, { name: 'the Export window\'s Author field (Fable, Dec 26)', test: (s) => s.startsWith('reorg/ExportFormat.tsx:') && /data-export-author=""/.test(s) }];
const s1v5 = (all) => {
  const off = all.filter((x) => /spellCheck=\{false\}/.test(x));
  const stray = off.filter((x) => !ALLOWED_OFF_V5.some((a) => a.test(x)));
  const fields = off.map((x) => (/data-field="([a-z]+)"/.exec(x) || [])[1] || null).filter(Boolean).sort();
  const each = [1, 2, 3, 4].map((n) => off.filter((x) => ALLOWED_OFF_V5[n].test(x)).length);   // the phrase, the word, the who-fields, the author: each really there, once
  return { pass: stray.length === 0 && off.length === 7 && JSON.stringify(fields) === JSON.stringify(['author', 'contact', 'words']) && JSON.stringify(each) === '[1,1,1,1]' && !!titleLine && !/spellCheck/.test(titleLine), stray, fields, each };
};
const s1Now5 = s1v5(sites);
// SUCCESSOR (Fable, Dec 26, 9:08: the Export window's running heads are her name and a title, both written elsewhere: spell check stays off). As the line stood, verbatim:
//> ok('S1 [export-author successor]: no PROSE editor host hardcodes spellCheck={false}; the ONLY hardcoded-off sites are the named fields and command inputs, the Export window\'s Author among them, each matched by name and each really there',
//> s1Now5.pass, JSON.stringify(s1Now5));
const ALLOWED_OFF_V6 = [...ALLOWED_OFF_V5, { name: 'the Export window\'s running heads (Fable, Dec 26)', test: (s) => s.startsWith('reorg/ExportFormat.tsx:') && /data-export-head=\{side\}/.test(s) }];
const s1v6 = (all) => {
  const off = all.filter((x) => /spellCheck=\{false\}/.test(x));
  const stray = off.filter((x) => !ALLOWED_OFF_V6.some((a) => a.test(x)));
  const fields = off.map((x) => (/data-field="([a-z]+)"/.exec(x) || [])[1] || null).filter(Boolean).sort();
  const each = [1, 2, 3, 4, 5].map((n) => off.filter((x) => ALLOWED_OFF_V6[n].test(x)).length);   // the phrase, the word, the who-fields, the author, the heads: each really there, once
  return { pass: stray.length === 0 && off.length === 8 && JSON.stringify(fields) === JSON.stringify(['author', 'contact', 'words']) && JSON.stringify(each) === '[1,1,1,1,1]' && !!titleLine && !/spellCheck/.test(titleLine), stray, fields, each };
};
const s1Now6 = s1v6(sites);
ok('S1 [running-heads successor]: no PROSE editor host hardcodes spellCheck={false}; the ONLY hardcoded-off sites are the named fields and command inputs, the Export window\'s Author and running heads among them, each matched by name and each really there',
  s1Now6.pass, JSON.stringify(s1Now6));
// its mutants: a NEW hardcoded-off site anywhere else, and a SECOND one inside DestructiveConfirm on an unnamed element, must each turn it RED
const s1MutOther = s1v2([...sites, 'components/SomeNewPanel.tsx:<textarea className="wz-new-notes" spellCheck={false} />']);
const s1MutSameFile = s1v2([...sites, 'components/DestructiveConfirm.tsx:<textarea className="wz-destructive-note" spellCheck={false} />']);
// PARKED 2026-12-01 (same ruling): its mutants line, as it stood, verbatim; live successor: S1 (mutants) [delete-my-account successor]:
// ok('S1 (mutants): a new spellCheck={false} in another file, or a second one in DestructiveConfirm.tsx on an element that is not the phrase input, turns the successor RED (both inputs really differ from the census)',
//   s1Now.pass && s1MutOther.pass === false && s1MutSameFile.pass === false && s1MutOther.stray.length === 1 && s1MutSameFile.stray.length === 1, JSON.stringify({ s1MutOther, s1MutSameFile }));
// its successor's mutants: a NEW hardcoded-off site anywhere else, a SECOND one inside DestructiveConfirm on an unnamed element, and a SECOND one inside SettingsPanel on an element that is not the word input, must each turn it RED
const s1MutOther3 = s1v3([...sites, 'components/SomeNewPanel.tsx:<textarea className="wz-new-notes" spellCheck={false} />']);
const s1MutSameFile3 = s1v3([...sites, 'components/DestructiveConfirm.tsx:<textarea className="wz-destructive-note" spellCheck={false} />']);
const s1MutSettings3 = s1v3([...sites, 'components/cascade/SettingsPanel.tsx:<textarea className="wz-cascade-notes" spellCheck={false} />']);
// PARKED 2026-12-24 (same reason): its mutants line, as it stood, verbatim; live successor: S1 (mutants) [as-a-submission successor]:
//>ok('S1 (mutants) [delete-my-account successor]: a new spellCheck={false} in another file, a second one in DestructiveConfirm.tsx, or a second one in SettingsPanel.tsx on an element that is not the word input, turns the successor RED (the inputs really differ from the census)',
//>  s1Now3.pass && s1MutOther3.pass === false && s1MutSameFile3.pass === false && s1MutSettings3.pass === false && s1MutOther3.stray.length === 1 && s1MutSameFile3.stray.length === 1 && s1MutSettings3.stray.length === 1, JSON.stringify({ s1MutOther3, s1MutSameFile3, s1MutSettings3 }));
const s1Mut4 = [[...sites, 'components/SomeNewPanel.tsx:<textarea className="wz-new-notes" spellCheck={false} />'], [...sites, 'components/DestructiveConfirm.tsx:<textarea className="wz-destructive-note" spellCheck={false} />'],
  [...sites, 'components/cascade/SettingsPanel.tsx:<textarea className="wz-cascade-notes" spellCheck={false} />'], [...sites, 'reorg/ExportSettings.tsx:<textarea data-export-letter="" spellCheck={false} />']].map(s1v4);
// SUCCESSOR (the same ruling): its mutants. As it stood, verbatim:
//> ok('S1 (mutants) [as-a-submission successor]: a new spellCheck={false} in another file, or a second one in DestructiveConfirm.tsx, SettingsPanel.tsx or ExportSettings.tsx on an element that is not the named input, turns the successor RED (the inputs really differ from the census)',
//> s1Now4.pass && s1Mut4.every((r) => r.pass === false && r.stray.length === 1), JSON.stringify(s1Mut4));
const s1Mut5 = [[...sites, 'components/SomeNewPanel.tsx:<textarea className="wz-new-notes" spellCheck={false} />'], [...sites, 'components/DestructiveConfirm.tsx:<textarea className="wz-destructive-note" spellCheck={false} />'],
  [...sites, 'components/cascade/SettingsPanel.tsx:<textarea className="wz-cascade-notes" spellCheck={false} />'], [...sites, 'reorg/ExportFormat.tsx:<textarea data-export-note="" spellCheck={false} />']].map(s1v5);
// SUCCESSOR (the same ruling): its mutants. As the line stood, verbatim:
//> ok('S1 (mutants) [export-author successor]: a new spellCheck={false} in another file, or a second one beside a named input on an element that is not it, turns the successor RED',
//> s1Now5.pass && s1Mut5.every((r) => r.pass === false && r.stray.length === 1), JSON.stringify(s1Mut5));
const s1Mut6 = [[...sites, 'components/SomeNewPanel.tsx:<textarea className="wz-new-notes" spellCheck={false} />'], [...sites, 'components/DestructiveConfirm.tsx:<textarea className="wz-destructive-note" spellCheck={false} />'],
  [...sites, 'components/cascade/SettingsPanel.tsx:<textarea className="wz-cascade-notes" spellCheck={false} />'], [...sites, 'reorg/ExportFormat.tsx:<textarea data-export-note="" spellCheck={false} />']].map(s1v6);
ok('S1 (mutants) [running-heads successor]: a new spellCheck={false} in another file, or a second one beside a named input on an element that is not it, turns the successor RED',
  s1Now6.pass && s1Mut6.every((r) => r.pass === false && r.stray.length === 1), JSON.stringify(s1Mut6));
// ARCHIVED PARK (#13 step 14): archive/revspell.mjs.parked.md record 3
const STEP11_GONE = ['pages/JournalEntry.tsx'];
const s2v2 = (list) => {
  const live = list.filter((s) => !STEP11_GONE.some((g) => s.startsWith(`${g}:`)));
  return live.length === 1 && live[0].startsWith('components/ForwardOnlyEditor.tsx:') && live[0].includes("spellCheck={mode === 'revise'}");
};
const s2Now = s2v2(truthy);
// PARKED 2026-12-03 (PRESETS-B, the title templates: their field writes spellCheck={k === 'title' || k === 'subtitle' || k === 'note' ? undefined : false}, which never turns the checker ON - undefined is
// the browser's own, as the Title Page sheet's TITLE has - but is not the literal 'false' this census sets aside). The line as it stood, verbatim; successor below:
// ok('S2 [step 11 successor]: the ONLY live site that can turn the checker ON is ForwardOnlyEditor (spellCheck={mode === \'revise\'}, gated); JournalEntry.tsx, the one other, goes with step 11 - and a NEW host that enables it fails this run',
//   s2Now && s2v2([...truthy, 'components/SomeNewHost.tsx:<div contentEditable spellCheck={true} />']) === false, JSON.stringify(truthy));
// SUCCESSOR: that one field, matched whole, is set aside by name; any other host, and the same field changed in any way, still fails. Which of its fields have the checker off (all but title, subtitle and note: names, course, instructor, date) is Fable's to read.
const TEMPLATE_FIELD = (x) => x.startsWith('components/TitleTemplates.tsx:') && x.includes('className="wz-template-field"') && x.includes("spellCheck={k === 'title' || k === 'subtitle' || k === 'note' ? undefined : false}");
const s2v3 = (list) => list.filter(TEMPLATE_FIELD).length === 1 && s2v2(list.filter((x) => !TEMPLATE_FIELD(x)));
ok('S2 [title-templates successor]: the ONLY live site that can turn the checker ON is ForwardOnlyEditor (spellCheck={mode === \'revise\'}, gated); the title templates\' field, matched whole and there once, can only leave it as the browser has it or turn it off; a NEW host that enables it fails this run, and so does that field made able to turn it on',
  s2v3(truthy) && s2v3([...truthy, 'components/SomeNewHost.tsx:<div contentEditable spellCheck={true} />']) === false
    && s2v3(truthy.map((x) => (TEMPLATE_FIELD(x) ? x.replace('? undefined : false', '? true : false') : x))) === false, JSON.stringify(truthy));

await withHarness(async (app) => {
  await freshProsePage(app, 1366, 768);

  // Free Write is the page's default mode; assert it as READ, then re-assert after a round trip.
  const fwHad = await enterMode(app, 'freewrite');
  const fw = await readSurface(app, 'freewrite');
  ok('S3 CONTROL: the Free Write tab exists and the switch LANDED (tab active + aria-selected) — so the reads below are about Free Write and not about a page that never moved',
    fwHad && fw.tabActive && fw.editorPresent, JSON.stringify({ fwHad, fw }));
  ok('S4: Free Write — spellcheck is OFF (attribute "false", property false) — a forward-only draft does not nag',
    fw.attr === 'false' && fw.prop === false, JSON.stringify(fw));

  const drHad = await enterMode(app, 'draft');
  const dr = await readSurface(app, 'draft');
  ok('S5 CONTROL: the Draft tab exists and the switch LANDED', drHad && dr.tabActive && dr.editorPresent, JSON.stringify({ drHad, dr }));
  ok('S6: Draft — spellcheck is OFF (Nick scoped the squiggle to Revise only)',
    dr.attr === 'false' && dr.prop === false, JSON.stringify(dr));

  const rvHad = await enterMode(app, 'revise');
  const rv = await readSurface(app, 'revise');
  ok('S7 CONTROL: the Revise tab exists and the switch LANDED', rvHad && rv.tabActive && rv.editorPresent, JSON.stringify({ rvHad, rv }));
  ok('S8: Revise — spellcheck is ON (attribute "true", property true, surface still editable) — the browser paints its own red squiggle',
    rv.attr === 'true' && rv.prop === true && rv.editable === true, JSON.stringify(rv));

  await enterMode(app, 'draft');
  const back = await readSurface(app, 'draft');
  ok('S9: leaving Revise turns it OFF again (Revise -> Draft) — it is per-mode, not a sticky page setting',
    back.tabActive && back.attr === 'false' && back.prop === false, JSON.stringify(back));

  await enterMode(app, 'freewrite');
  const back2 = await readSurface(app, 'freewrite');
  ok('S10: and Revise -> Draft -> Free Write is off at the end too — the round trip ends where it began',
    back2.tabActive && back2.attr === 'false' && back2.prop === false, JSON.stringify(back2));
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
if (process.env.HARNESS_PARKED === '1') {
  // eslint-disable-next-line no-console
  // ---- PARKED - SUPERSEDED (page-templates, Fable Oct 17): this file now parks ONE check, S1 (above); the claim below, that it parks nothing, is no longer true. Kept VERBATIM.
  //
  // console.log('\nREVSPELL PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; this file parks nothing: nothing ever asserted the spellcheck attribute (it was a hardcoded false), so no earlier check is falsified.');
  // ---- PARKED - SUPERSEDED (delete-for-good, Fable Oct 19): this file now parks TWO checks - S1 and its page-templates successor. Kept VERBATIM.
  //
  // console.log(`\nREVSPELL PARKED: ${s1Succ === true ? 'PASS' : 'FAIL'} (1 check) — HARNESS_PARKED=1 armed; ONE park: S1's "no editor host hardcodes spellCheck={false}" no longer holds for the Title Page sheet's author, contact and word-line fields (spell-check ON for the title, OFF for those three - Fable's ruling, Oct 17); its successor is the live S1 [page-templates successor].`);
  const parked = [
    // PARKED 2026-12-24 (Fable, L117: the who-fields of As a Submission are a sixth, so the third successor stands aside for the fourth). This entry and the delete-for-good one, as they stood, verbatim:
    //>{ name: 'PARKED (was "S1: NO editor host hardcodes spellCheck={false} any more") - the Title Page sheet\'s three fields (Oct 17) and the phrase input (Oct 19) are off by ruling; live successor: S1 [delete-for-good successor], itself parked Dec 1 for S1 [delete-my-account successor]', pass: s1Now3.pass === true },
    // PARKED 2026-12-26 (Fable: the Export window's Author field is a seventh, so the fourth successor stands aside for the fifth). This entry as it stood, verbatim:
    //>{ name: 'PARKED (was "S1: NO editor host hardcodes spellCheck={false} any more") - the Title Page sheet\'s three fields (Oct 17) and the phrase input (Oct 19) are off by ruling; live successor: S1 [delete-for-good successor], itself parked Dec 1 for S1 [delete-my-account successor]', pass: s1Now4.pass === true },
    { name: 'PARKED (was "S1: NO editor host hardcodes spellCheck={false} any more") - the Title Page sheet\'s three fields (Oct 17) and the phrase input (Oct 19) are off by ruling; live successor: S1 [delete-for-good successor], itself parked Dec 1 for S1 [delete-my-account successor]', pass: s1Now5.pass === true },
    { name: 'PARKED (was "S1 [page-templates successor]: ... the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields") - the typed-confirmation phrase input is a fourth, by name; live successor: S1 [delete-for-good successor]', pass: s1Succ === false && s1Now.phrase === 1 },
    //>{ name: 'PARKED (was "S1 [delete-for-good successor]: ... the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields and the typed-confirmation PHRASE input") - Settings\' delete-my-account word input is a fifth, by name (Dec 1); live successor: S1 [delete-my-account successor]', pass: s1Now.pass === false && s1Now3.pass === true && s1Now3.word === 1 },
    // PARKED 2026-12-26 (Fable: the Export window's Author field is a seventh, so the fourth successor stands aside for the fifth). This entry as it stood, verbatim:
    //>{ name: 'PARKED (was "S1 [delete-for-good successor]: ... the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields and the typed-confirmation PHRASE input") - Settings\' delete-my-account word input is a fifth, by name (Dec 1); live successor: S1 [delete-my-account successor]', pass: s1Now.pass === false && s1Now4.pass === true && s1Now4.each[1] === 1 },
    { name: 'PARKED (was "S1 [delete-for-good successor]: ... the ONLY hardcoded-off sites are the Title Page sheet AUTHOR, CONTACT and WORD LINE fields and the typed-confirmation PHRASE input") - Settings\' delete-my-account word input is a fifth, by name (Dec 1); live successor: S1 [delete-my-account successor]', pass: s1Now.pass === false && s1Now5.pass === true && s1Now5.each[1] === 1 },
    // PARKED 2026-12-26 (Fable: the Export window's Author field is a seventh, so the fourth successor stands aside for the fifth). This entry as it stood, verbatim:
    //>{ name: 'PARKED (was "S1 [delete-my-account successor]: ... the ONLY hardcoded-off sites are those four and the delete-my-account WORD input") - the who-fields of As a Submission in the Export window are a sixth, by name (Dec 24); live successor: S1 [as-a-submission successor]', pass: s1Now3.pass === false && s1Now4.pass === true && s1Now4.each[2] === 1 },
    { name: 'PARKED (was "S1 [delete-my-account successor]: ... the ONLY hardcoded-off sites are those four and the delete-my-account WORD input") - the who-fields of As a Submission in the Export window are a sixth, by name (Dec 24); live successor: S1 [as-a-submission successor]', pass: s1Now3.pass === false && s1Now5.pass === true && s1Now5.each[2] === 1 },
    { name: 'PARKED (was "S1 [as-a-submission successor]: ... those five and the WHO-FIELDS of As a Submission") - the Export window\'s Author field is a seventh, by name (Dec 26); live successor: S1 [export-author successor]', pass: s1Now4.pass === false && s1Now5.pass === true && s1Now5.each[3] === 1 },
    // PARKED 2026-12-03 (CHAT 1, L35: the parked leg's copy of S2 still read s2Now, which the title templates' field (item 4, Fable Dec 3 9:01 am) makes false; red on 47146675869). The entry as it stood, verbatim:
    // { name: 'PARKED (was "S2: the only sites that can turn the checker ON are ForwardOnlyEditor ... and JournalEntry.tsx") - #13 step 11 deletes JournalEntry.tsx; live successor: S2 [step 11 successor]', pass: s2Now === true },
    { name: 'PARKED (was "S2: the only sites that can turn the checker ON are ForwardOnlyEditor ... and JournalEntry.tsx") - #13 step 11 deletes JournalEntry.tsx, and the title templates field is set aside by name; live successor: S2 [title-templates successor]', pass: s2v3(truthy) === true },
  ];
  for (const c of parked) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}`);
  // ---- PARKED - SUPERSEDED (#13 step 11, Fable Nov 5): this file now parks THREE checks - S1, its page-templates successor, and S2. Kept VERBATIM.
  //
  // console.log(`\nREVSPELL PARKED: ${parked.every((c) => c.pass) ? 'PASS' : 'FAIL'} (${parked.length} checks) - HARNESS_PARKED=1 armed; TWO parks: S1 (no hardcoded-off site at all) and its page-templates successor (only the Title Page sheet); the live successor is S1 [delete-for-good successor].`);
  // PARKED 2026-12-03 (the same: its last words named the step 11 successor). The line as it stood, verbatim:
  // console.log(`\nREVSPELL PARKED: ${parked.every((c) => c.pass) ? 'PASS' : 'FAIL'} (${parked.length} checks) - HARNESS_PARKED=1 armed; THREE parks: S1 (no hardcoded-off site at all), its page-templates successor (only the Title Page sheet), and S2 (JournalEntry.tsx as a second host, deleted in #13 step 11); the live successors are S1 [delete-for-good successor] and S2 [step 11 successor].`);
  console.log(`\nREVSPELL PARKED: ${parked.every((c) => c.pass) ? 'PASS' : 'FAIL'} (${parked.length} checks) - HARNESS_PARKED=1 armed; THREE parks: S1 (no hardcoded-off site at all), its page-templates successor (only the Title Page sheet), and S2 (JournalEntry.tsx as a second host, deleted in #13 step 11); the live successors are S1 [delete-for-good successor] and S2 [title-templates successor].`);
}
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass
  ? `\nREVSPELL VERIFY: PASS (${checks.length} checks)`
  : `\nREVSPELL VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
