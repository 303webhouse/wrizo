// EXPORT: IMPORT A DRAFT OPENS A SCREENPLAY (Fable's next-wave-5-brief-dec24.md). The real readers (store/importFile/script), the real writers (store/scriptExport.ts) and the real store, in no browser.
//   S1  Fable's script.fountain reads line for line, each as its kind; its title page; what stays behind, counted; the speeches side by side one after the other
//   S2  Fable's script.fdx the same
//   S3  a Fountain file that breaks the rules in the usual ways (a lower-case int., no blank line under a heading, a name with a period) reads as she meant
//   S4  a Final Draft file as Final Draft writes it: New Act makes Sections, two columns one after the other, notes, revisions, tags, locked pages counted, its Title Page
//   S5  a Fade In file (a zip, the Open Screenplay Format): the same, with a style of her own
//   S6  a Highland file (a zip with a text bundle), and an older one that is the text itself
//   S7  acts in Fountain: a Section for each, a lower heading counted; a teaser before the first act keeps its own Section, a bare FADE IN: joins the act
//   S8  more acts than an import makes: the most, and not a line lost
//   S9  what is a script and what is a draft: by ending; a .txt only when it is plainly one
//   S10 refusals: a DTD, another XML, a broken one, an empty script, a zip that holds no script
//   S11 180 pages: read and planned in under two seconds, both ways, line for line
//   R1  there and back in Fountain: her script, written by the app's writer, made again, and written again, is the same file
//   R2  there and back in Final Draft
//   R3  Section names go out in Fountain as lines that never print, and come back; an unnamed script gets none
//   M1  made: a screenplay Doc in her Project's Drawer, its Title Page first, a script Section for each act; Undo takes it all back
//   M2  made into the screenplay she chose: more Sections after hers, her Title Page kept
//   M3  made into a stage play: the new Sections are a play's pages too
// Run: node scripts/harness/import-script-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn). IMPORT_SRC=<a src folder> reads another tree's code (the red run).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseXml } from '../mini-xml.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(HERE, '..', '..');
const SRC = process.env.IMPORT_SRC ? path.resolve(process.env.IMPORT_SRC) : path.join(DESKTOP, 'src');
const FIX = path.join(HERE, 'fixtures', 'import');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const J = JSON.stringify;
const NAMES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'R1', 'R2', 'R3', 'M1', 'M2', 'M3'];
const checks = new Map();
const ok = (name, pass, detail) => { checks.set(name, !!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 1400))); };
const check = async (name, run) => { try { await run(); } catch (e) { ok(name, false, String((e && e.stack) || e).slice(0, 900)); } };

// the few things of a browser the store looks for when it loads
const held = new Map();
globalThis.window = globalThis;
globalThis.localStorage = { getItem: (k) => held.get(k) ?? null, setItem: (k, v) => held.set(k, String(v)), removeItem: (k) => held.delete(k), clear: () => held.clear(), key: (i) => [...held.keys()][i] ?? null, get length() { return held.size; } };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.document = { documentElement: { setAttribute() {}, removeAttribute() {}, getAttribute: () => null }, addEventListener() {}, removeEventListener() {}, visibilityState: 'visible' };
globalThis.addEventListener ??= () => {};
globalThis.removeEventListener ??= () => {};

let O, PL, MK, FM, W, P, T, TP, PG, LD;
try {
  const res = await esbuild.build({
    stdin: {
      contents: "export * as O from './store/importFile/script/open'; export * as PL from './store/importFile/script/plan'; export * as MK from './store/importFile/script/make'; export * as FM from './store/importFile/make'; export * as W from './store/scriptExport'; export * as P from './store/persistence'; export * as T from './store/scriptDoc'; export * as TP from './store/titlePage'; export * as PG from './store/scriptPaginate'; export * as LD from './store/scriptLedger';",
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.css': 'empty' }, external: ['@fontsource/*'],
    define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' },
  });
  ({ O, PL, MK, FM, W, P, T, TP, PG, LD } = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64')));
} catch (e) {
  for (const n of NAMES) ok(n, false, `there is no screenplay reader in ${SRC}: ${String(e.message).slice(0, 300)}`);
  console.log(`IMPORT-SCRIPT-UNIT VERIFY: FAIL - 0 of ${NAMES.length} checks ran`);
  process.exit(1);
}

// ---- the files --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const enc = (s) => new TextEncoder().encode(s);
const fixture = (name) => new Uint8Array(fs.readFileSync(path.join(FIX, name)));
function zipOf(files) {
  const locals = [], cens = [];
  let at = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = Buffer.from(content), n = Buffer.from(name);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
    const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(n.length, 28); cen.writeUInt32LE(at, 42);
    locals.push(local, n, data); cens.push(cen, n); at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(cens), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...locals, dir, end]));
}
const read = async (name, bytes) => {
  const format = O.scriptFormat(name, bytes);
  if (!format) throw new Error(`${name} was not taken for a script`);
  return O.readScript(format, bytes, { parse: parseXml });
};
const why = async (name, bytes) => { try { await read(name, bytes); return null; } catch (e) { return e.why ?? String(e.message); } };
/** Every line, its kind and its words. */
const flat = (got) => got.sections.flatMap((s) => s.lines.map((l) => [l.t, l.text]));
const named = (got) => got.sections.map((s) => [s.name, s.lines.map((l) => [l.t, l.text])]);
const counted = (b) => Object.fromEntries(Object.entries(b).filter(([, v]) => v));
/** The same, whatever order an object's keys came in. */
const stable = (v) => J(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
const same = (a, b) => stable(a) === stable(b);
/** The first place two lists part, for the report. */
const parts = (got, want) => { const i = got.findIndex((x, k) => !same(x, want[k])); const k = i < 0 ? Math.min(got.length, want.length) : i; return same(got, want) ? null : { at: k, got: got.slice(k, k + 3), want: want.slice(k, k + 3), gotLength: got.length, wantLength: want.length }; };

const QUAY = [
  ['transition', 'FADE IN:'], ['scene', 'EXT. QUAY - DUSK'], ['action', 'The boats come in one by one. MAREN (40s) counts them.'], ['character', 'MAREN'], ['paren', '(under her breath)'], ['dialogue', 'Eleven.'],
  ['character', 'JORY'], ['dialogue', 'There were twelve this morning.'], ['action', 'He looks at the water, not at her.'], ['scene', 'INT. HARBOR OFFICE - NIGHT'], ['action', 'A lamp. The tide table on its nail.'],
  ['character', 'MAREN'], ['dialogue', 'Say it again.'], ['character', 'JORY'], ['dialogue', 'Say it again.'],
];
await check('S1', async () => {
  const got = await read('script.fountain', fixture('script.fountain'));
  const want = [...QUAY, ['character', "MAREN (CONT'D)"], ['dialogue', 'Twelve.'], ['scene', 'THE STONES, LOW WATER'], ['action', 'Nobody walks here at four.'], ['character', 'JORY (O.S.)'], ['dialogue', 'Bring the lamp.'],
    ['transition', 'CUT TO:'], ['action', 'INT. is how this line of action begins.'], ['action', 'The low water, the high water'], ['action', 'THE END']];
  const title = { contact: ['Oake Agency', '12 Harbor Street', 'December 1, 2026'], words: '', title: 'The Quay', author: 'Maren Oake' };
  ok('S1', same(flat(got), want) && same(got.title, title) && got.dual === 1 && same(counted(got.behind), { notes: 1, sceneNumbers: 3, lyrics: 1, centred: 1 }), { lines: parts(flat(got), want), title: got.title, dual: got.dual, behind: counted(got.behind) });
});

await check('S2', async () => {
  const got = await read('script.fdx', fixture('script.fdx'));
  const want = [...QUAY, ['character', 'MAREN (CONT’D)'], ['dialogue', 'Twelve.'], ['scene', 'THE STONES, LOW WATER'], ['action', 'Nobody walks here at four.'], ['character', 'JORY (O.S.)'], ['dialogue', 'Bring the lamp.'],
    ['shot', 'CLOSE ON THE LAMP'], ['general', 'A line that is no kind of line.'], ['transition', 'CUT TO:'], ['action', 'THE END']];
  const title = { contact: ['Oake Agency', '12 Harbor Street'], words: '', title: 'THE QUAY', author: 'Maren Oake' };
  ok('S2', same(flat(got), want) && same(got.title, title) && got.dual === 1 && same(counted(got.behind), { notes: 1, sceneNumbers: 3, emphasis: 1 }), { lines: parts(flat(got), want), title: got.title, dual: got.dual, behind: counted(got.behind) });
});

await check('S3', async () => {
  const text = ['int. the lighthouse - night', 'The lamp turns. Nobody is there.', '(That line stays action.)', '', 'DR. ELLIS.', 'I said nobody.', '', '@Mrs. Oake', '(quietly)', 'He came back.', '',
    'EXT.THE ROCKS - DAY', '', 'ext the rocks - later', '', 'MAREN  ^', 'Again.', '', 'Cut to:', '', 'CUT TO:', '', 'INT./EXT. CAR - CONTINUOUS', 'Rain.', '', '      an indented action line', '',
    'est. 1962, the sign says.', '', 'Note: a colon is not a title key here.', '', '[[a note', 'over two lines]]', '', '/* cut:', 'INT. NOWHERE - DAY', 'gone', '*/', '', 'The end.'].join('\r\n');
  const got = await read('broken.fountain', enc(text));
  const want = [['scene', 'int. the lighthouse - night'], ['action', 'The lamp turns. Nobody is there.\n(That line stays action.)'], ['character', 'DR. ELLIS.'], ['dialogue', 'I said nobody.'],
    ['character', 'Mrs. Oake'], ['paren', '(quietly)'], ['dialogue', 'He came back.'], ['scene', 'EXT.THE ROCKS - DAY'], ['scene', 'ext the rocks - later'], ['character', 'MAREN'], ['dialogue', 'Again.'],
    ['action', 'Cut to:'], ['transition', 'CUT TO:'], ['scene', 'INT./EXT. CAR - CONTINUOUS'], ['action', 'Rain.'], ['action', '      an indented action line'], ['action', 'est. 1962, the sign says.'],
    ['action', 'Note: a colon is not a title key here.'], ['action', 'The end.']];
  ok('S3', same(flat(got), want) && got.title === null && got.dual === 1 && same(counted(got.behind), { notes: 1, setAside: 1 }), { lines: parts(flat(got), want), title: got.title, dual: got.dual, behind: counted(got.behind) });
});

const FDX = `<?xml version="1.0" encoding="UTF-8" standalone="no" ?>
<FinalDraft DocumentType="Script" Template="No" Version="5">
  <Content>
    <Paragraph Type="New Act" Alignment="Center"><Text>ACT ONE</Text></Paragraph>
    <Paragraph Type="Scene Heading" Number="12"><SceneProperties Length="2/8" Page="1" Title=""/><Text>INT. FERRY - DAY</Text></Paragraph>
    <Paragraph Type="Action">
      <Text>The deck is </Text><Text Style="Bold+Italic" RevisionID="1">empty</Text><Text TagNumber="1">.</Text>
    </Paragraph>
    <Paragraph Type="General">
      <DualDialogue>
        <Paragraph Type="Character"><Text>BO</Text></Paragraph>
        <Paragraph Type="Dialogue"><Text>Now.</Text></Paragraph>
        <Paragraph Type="Character"><Text>ADA</Text></Paragraph>
        <Paragraph Type="Parenthetical"><Text>(at the same time)</Text></Paragraph>
        <Paragraph Type="Dialogue"><Text>Not now.</Text></Paragraph>
      </DualDialogue>
    </Paragraph>
    <Paragraph Type="End of Act" Alignment="Center"><Text>END OF ACT ONE</Text></Paragraph>
    <Paragraph Type="New Act"><Text>ACT TWO</Text></Paragraph>
    <Paragraph Type="Outline 1"><Text>the crossing</Text></Paragraph>
    <Paragraph Type="Scene Heading" StartsNewPage="Yes"><Text>EXT. HARBOR - NIGHT</Text></Paragraph>
    <Paragraph Type="Action"><ScriptNote Color="#FFFF00"><Paragraph><Text>Too long?</Text></Paragraph></ScriptNote><Text>Lights &amp; horns.</Text></Paragraph>
    <Paragraph Type="Singing"><Text>La la.</Text></Paragraph>
  </Content>
  <HeaderAndFooter FooterFirstPage="No"><Header><Paragraph><DynamicLabel Type="Page #"/><Text>.</Text></Paragraph></Header></HeaderAndFooter>
  <SmartType><Characters><Character>BO</Character></Characters></SmartType>
  <LockedPages><LockedPage Label="12A"/></LockedPages>
  <TitlePage>
    <HeaderAndFooter/>
    <Content>
      <Paragraph Alignment="Center"><Text></Text></Paragraph>
      <Paragraph Alignment="Center"><Text>THE FERRY</Text></Paragraph>
      <Paragraph Alignment="Center"><Text>by Bo Lind</Text></Paragraph>
      <Paragraph Alignment="Right"><Text>Second draft</Text></Paragraph>
    </Content>
  </TitlePage>
</FinalDraft>
`;
await check('S4', async () => {
  const got = await read('the-ferry.fdx', enc(FDX));
  const want = [['ACT ONE', [['scene', 'INT. FERRY - DAY'], ['action', 'The deck is empty.'], ['character', 'BO'], ['dialogue', 'Now.'], ['character', 'ADA'], ['paren', '(at the same time)'], ['dialogue', 'Not now.'], ['general', 'END OF ACT ONE']]],
    ['ACT TWO', [['scene', 'EXT. HARBOR - NIGHT'], ['action', 'Lights & horns.'], ['general', 'La la.']]]];
  const title = { contact: ['Second draft'], words: '', title: 'THE FERRY', author: 'Bo Lind' };
  ok('S4', same(named(got), want) && same(got.title, title) && got.dual === 1 && same(counted(got.behind), { notes: 1, revisions: 1, tags: 1, lockedPages: 1, sceneNumbers: 1, emphasis: 1, headings: 1, pageBreaks: 1 }), { sections: parts(named(got), want), title: got.title, dual: got.dual, behind: counted(got.behind) });
});

const OSF = `<?xml version="1.0" encoding="UTF-8"?>
<document type="Open Screenplay Format document" version="40">
  <info pagecount="1"/>
  <settings pages_locked="0"/>
  <styles>
    <style name="Normal Text"/>
    <style name="Shouting" basestylename="Dialogue"/>
  </styles>
  <paragraphs>
    <para number="1" page_number="1"><style basestylename="Scene Heading"/><text>INT. ROOM - DAY</text></para>
    <para note="fix this" synopsis="they argue"><style basestyle="Action"/><text bold="1">Loud</text><text>.</text></para>
    <para><style basestylename="Character" dualdialogue="1"/><text>ADA</text></para>
    <para><style basestylename="Dialogue"/><text>Go.</text></para>
    <para><style basestylename="Character"/><text>BO</text></para>
    <para><style stylename="Shouting"/><text revision="2">STAY.</text></para>
    <para><style basestylename="Transition" pagebreakbefore="1"/><text>CUT TO:</text></para>
    <para><style basestylename="Shot"/><text>CLOSE ON BO</text></para>
    <para><style basestylename="Normal Text"/><text>A note to self.</text></para>
    <para><style basestylename="New Act"/><text>ACT TWO</text></para>
    <para><style basestylename="Scene Heading"/><text>EXT. STREET - DAY</text></para>
  </paragraphs>
  <titlepage>
    <para bookmark="Title"><style basestylename="Normal Text"/><text>Noise</text></para>
    <para><style/><text>written by</text></para>
    <para bookmark="Author"><text>Bo Lind</text></para>
    <para bookmark="Contact"><text>14 Quay Street</text></para>
  </titlepage>
</document>
`;
await check('S5', async () => {
  const got = await read('noise.fadein', zipOf({ 'document.xml': OSF }));
  const want = [[null, [['scene', 'INT. ROOM - DAY'], ['action', 'Loud.'], ['character', 'ADA'], ['dialogue', 'Go.'], ['character', 'BO'], ['dialogue', 'STAY.'], ['transition', 'CUT TO:'], ['shot', 'CLOSE ON BO'], ['general', 'A note to self.']]],
    ['ACT TWO', [['scene', 'EXT. STREET - DAY']]]];
  const title = { contact: ['14 Quay Street'], words: '', title: 'Noise', author: 'Bo Lind' };
  // two places one after the other, both columns marked in each: two places, not one
  const cue = (name, both) => `<para><style basestylename="Character"${both ? ' dualdialogue="1"' : ''}/><text>${name}</text></para><para><style basestylename="Dialogue"/><text>Yes.</text></para>`;
  const pairs = await read('two.fadein', zipOf({ 'document.xml': `<?xml version="1.0"?><document><paragraphs>${cue('A', true)}${cue('B', true)}${cue('C', true)}${cue('D', true)}${cue('E', false)}${cue('F', true)}</paragraphs></document>` }));
  ok('S5', same(named(got), want) && same(got.title, title) && got.dual === 1 && same(counted(got.behind), { notes: 1, synopses: 1, emphasis: 1, revisions: 1, pageBreaks: 1, sceneNumbers: 1 }) && pairs.dual === 3, { sections: parts(named(got), want), title: got.title, dual: got.dual, pairs: pairs.dual, behind: counted(got.behind) });
});

await check('S6', async () => {
  const bundled = await read('noise.highland', zipOf({ 'Noise.textbundle/info.json': '{"version":2}', 'Noise.textbundle/text.md': 'Title: Noise\n\nINT. A - DAY\n\nHi.\n', 'Noise.textbundle/assets/photo.png': 'x', '__MACOSX/Noise.textbundle/._text.md': 'junk' }));
  const old = await read('noise.highland', enc('INT. A - DAY\n\nBO\nHi.\n'));
  ok('S6', same(flat(bundled), [['scene', 'INT. A - DAY'], ['action', 'Hi.']]) && bundled.title?.title === 'Noise' && bundled.behind.pictures === 1 && same(flat(old), [['scene', 'INT. A - DAY'], ['character', 'BO'], ['dialogue', 'Hi.']]), { bundled: flat(bundled), title: bundled.title, pictures: bundled.behind.pictures, old: flat(old) });
});

await check('S7', async () => {
  const acts = await read('a.fountain', enc('FADE IN:\n\nINT. TEASER - NIGHT\n\nDark.\n\n# ACT ONE\n\n## The arrival\n\nINT. HALL - DAY\n\nLight.\n\n# ACT TWO\n\nINT. CELLAR - DAY\n\nCold.\n'));
  const fade = await read('b.fountain', enc('FADE IN:\n\n# ONE\n\nINT. X - DAY\n\n= a synopsis\n\nGo.\n\n===\n'));
  const want = [[null, [['transition', 'FADE IN:'], ['scene', 'INT. TEASER - NIGHT'], ['action', 'Dark.']]], ['ACT ONE', [['scene', 'INT. HALL - DAY'], ['action', 'Light.']]], ['ACT TWO', [['scene', 'INT. CELLAR - DAY'], ['action', 'Cold.']]]];
  const wantFade = [['ONE', [['transition', 'FADE IN:'], ['scene', 'INT. X - DAY'], ['action', 'Go.']]]];
  ok('S7', same(named(acts), want) && acts.behind.headings === 1 && same(named(fade), wantFade) && fade.behind.synopses === 1 && fade.behind.pageBreaks === 1, { acts: parts(named(acts), want), headings: acts.behind.headings, fade: named(fade), behind: counted(fade.behind) });
});

await check('S8', async () => {
  const text = Array.from({ length: 45 }, (_, i) => `# ACT ${i + 1}\n\nINT. ROOM ${i + 1} - DAY\n\nLine ${i + 1}.\n`).join('\n');
  const plan = PL.planScript(await read('long.fountain', enc(text)), 'long.fountain');
  const lines = plan.sections.flatMap((s) => s.elements.map((e) => e.text));
  ok('S8', plan.sections.length === 40 && plan.merged === 5 && lines.length === 90 && lines[89] === 'Line 45.' && plan.sections[39].name === 'ACT 40' && plan.sections[39].scenes === 6 && plan.scenes === 45, { sections: plan.sections.length, merged: plan.merged, lines: lines.length, last: plan.sections[39] && [plan.sections[39].name, plan.sections[39].scenes] });
});

await check('S9', async () => {
  const story = fixture('story.txt'), script = enc('FADE IN:\n\nINT. HALL - DAY\n\nShe waits.\n\nEXT. YARD - DAY\n\nHe waits.\n');
  const speeches = enc('INT. HALL - DAY\n\nMARA\nHello.\n\nBO\nWhat?\n');
  const novel = enc('Chapter One\n\nHe said it twice.\n\nTHE END\n\nAnd then more.\n');
  const got = {
    story: O.scriptFormat('story.txt', story), script: O.scriptFormat('s.txt', script), speeches: O.scriptFormat('s.TXT', speeches), novel: O.scriptFormat('n.txt', novel),
    docx: O.scriptFormat('story.docx', fixture('story.docx')), md: O.scriptFormat('s.md', script), xml: O.scriptFormat('x.txt', enc(FDX)),
    spmd: O.scriptFormat('a.spmd', novel), fdx: O.scriptFormat('a.FDX', novel), highland: O.scriptFormat('a.highland', novel), fadein: O.scriptFormat('a.fadein', novel),
  };
  const want = { story: null, script: 'fountain', speeches: 'fountain', novel: null, docx: null, md: null, xml: 'fdx', spmd: 'fountain', fdx: 'fdx', highland: 'highland', fadein: 'fadein' };
  ok('S9', same(got, want), got);
});

await check('S10', async () => {
  const got = {
    dtd: await why('a.fdx', enc('<?xml version="1.0"?><!DOCTYPE FinalDraft [<!ENTITY x "y">]><FinalDraft><Content/></FinalDraft>')),
    other: await why('a.fdx', enc('<?xml version="1.0"?><html><body/></html>')),
    broken: await why('a.fdx', enc('<?xml version="1.0"?><FinalDraft><Content><Paragraph Type="Action"><Text>x</Text>')),
    empty: await why('a.fountain', enc('\n\n[[only a note]]\n')),
    blank: await why('a.fdx', enc('<FinalDraft><Content><Paragraph Type="Action"><Text>  </Text></Paragraph></Content></FinalDraft>')),
    nozip: await why('a.fadein', enc('INT. A - DAY')),
    nopart: await why('a.fadein', zipOf({ 'picture.png': 'x' })),
    notext: await why('a.highland', zipOf({ 'x.textbundle/info.json': '{}' })),
  };
  const want = { dtd: 'importNotScript', other: 'importNotScript', broken: 'importNotWhole', empty: 'importNoWords', blank: 'importNoWords', nozip: 'importNotScript', nopart: 'importNotScript', notext: 'importNotScript' };
  ok('S10', same(got, want), got);
});

// ---- there and back ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
let n = 0;
const el = (t, text) => ({ id: `t${n++}`, t, text });
/** Her script, with everything that could be read as something else. */
const HERS = () => [
  [el('transition', 'fade in:'), el('scene', 'int. kitchen - day'), el('action', 'Mara waits.'), el('character', 'mara'), el('paren', 'quietly'), el('dialogue', 'Not *yet*.\n\nNot_yet.'),
    el('scene', 'the harbour #3#'), el('action', 'INT. is what the sign says.\n.45 on the table\n> arrow\n# one\n= two\n~ three\n! four\n@ five\nBANG\nA [[note]] and /* more */ and a back\\slash'),
    el('dialogue', 'Nobody said this.'), el('transition', 'cut to:'), el('transition', 'fade out.'), el('shot', 'angle on the water'), el('general', 'General words.\n\nAnd more.'), el('action', 'Note: bring rope.'),
    el('paren', 'to no one'), el('character', 'nobody'), el('action', 'Silence.'), el('dialogue', 'Alone.\n\nAND LOUD.'), el('character', 'last')],
  [el('scene', '.45 on the desk'), el('action', 'First line.\n\nSecond line.'), el('character', 'r2'), el('dialogue', 'Beep ^'), el('character', 'dr. ellis (v.o.)'), el('dialogue', 'One.'), el('dialogue', 'Two.'),
    el('character', '7'), el('dialogue', 'Seven.'), el('shot', 'insert - the /*shot*/ book'), el('action', '/*general*/'), el('action', 'TITLE: not a key'), el('transition', 'smash to:'), el('action', '> not centred <'), el('action', 'THE END')],
];
/** A screenplay Doc of hers in the store, with its Title Page. */
const make = (title, names = [], play = false) => {
  const drawer = P.createDrawer(title);
  const doc = P.createProject(title, 'creative');
  P.saveProject({ ...doc, kind: 'screenplay', drawerId: drawer.id });
  const at = (k) => `2026-10-01T00:00:0${k}.000Z`;
  P.saveJournalEntry({ id: `${doc.id}-t`, text: TP.serializeTitlePage({ contact: ['Bo Lind, agent', '14 Quay Street'], words: '', title: 'The Late Ferry', author: 'Ada Marsh' }), projectId: doc.id, pageType: 'manuscript', source: 'page', origin: 'project', pageSettings: { template: 'title', name: 'Title Page' }, orderIndex: 0, createdAt: at(0), updatedAt: at(0) });
  HERS().forEach((elements, i) => {
    const script = { v: 1, scenes: T.groupIntoScenes(elements) };
    const settings = names[i] || play ? { pageSettings: { ...(names[i] ? { name: names[i] } : {}), ...(play ? { scriptForm: 'stage' } : {}) } } : {};
    P.saveJournalEntry({ id: `${doc.id}-s${i}`, text: 'x', script, projectId: doc.id, pageType: 'script', source: 'page', origin: 'project', ...settings, orderIndex: i + 1, createdAt: at(i + 1), updatedAt: at(i + 1) });
  });
  P.flushNow();
  return { doc: P.getProject(doc.id), drawer, first: `${doc.id}-s0` };
};
/** Her lines as both formats carry them: kind and words, capitals where the screen draws them, a parenthetical in its brackets, empty lines aside. */
const lines = (elements) => elements.flatMap((e) => {
  const up = ['scene', 'character', 'transition', 'shot'].includes(e.t);
  const text = up ? e.text.toUpperCase() : e.text;
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => [e.t, e.t === 'paren' && !l.startsWith('(') ? `(${l})` : l]);
});
const namesOfDoc = (projectId) => P.getBinderPages(projectId).filter((e) => e.pageType === 'script').sort((a, b) => a.orderIndex - b.orderIndex).map((e) => e.pageSettings?.name ?? null);
const linesOfDoc = (projectId) => P.getBinderPages(projectId).filter((e) => e.pageType === 'script').sort((a, b) => a.orderIndex - b.orderIndex).flatMap((e) => lines(T.flattenScenes(e.script.scenes)));

const thereAndBack = async (name, format, names) => {
  const hers = make(`Ferry ${format}`, names);
  const first = W.scriptFile(hers.first, format);
  const got = await read(first.filename, enc(first.content));
  const plan = PL.planScript(got, first.filename);
  const home = P.createProject('Her Novel', 'creative');
  P.saveProject({ ...home, drawerId: hers.drawer.id });
  const made = await MK.makeScript(plan, home.id, async () => {});
  const sections = P.getBinderPages(made.projectId).filter((e) => e.pageType === 'script');
  const second = W.scriptFile(sections[0].id, format);
  const want = linesOfDoc(hers.doc.id), back = linesOfDoc(made.projectId);
  const titlePart = P.getBinderPages(made.projectId).find((e) => e.pageSettings?.template === 'title');
  // the file's own name is the Doc's name, so only the words inside are compared
  // Fountain carries her Sections' names (lines that never print); Final Draft has no such line (New Act prints), so there they come back as one
  const sectionsBack = format === 'fountain' ? names.map((n) => n ?? null) : [null];
  const namesBack = namesOfDoc(made.projectId);
  ok(name, same(back, want) && same(namesBack, sectionsBack) && second.content === first.content && !!titlePart && P.getProject(made.projectId).kind === 'screenplay', { lines: parts(back, want), names: namesBack, file: second.content === first.content ? 'same' : parts(second.content.split('\n'), first.content.split('\n')), title: titlePart?.text });
};
await check('R1', () => thereAndBack('R1', 'fountain', ['The Kitchen: #1', undefined]));
await check('R2', () => thereAndBack('R2', 'fdx', ['The Kitchen: #1', undefined]));
await check('R3', async () => {
  // names Fountain could misread, and a Section with none between two that have one
  const hers = make('Odd Names', ['*Act* one [[x]]', undefined]);
  const odd = W.scriptFile(hers.first, 'fountain');
  const got = await read(odd.filename, enc(odd.content));
  const lone = make('One Name', ['Only']);
  const one = await read('one.fountain', enc(W.scriptFile(lone.first, 'fountain').content));
  const none = make('No Names', []);
  const plain = W.scriptFile(none.first, 'fountain').content;
  ok('R3', same(got.sections.map((s) => s.name), ['*Act* one [[x]]', null]) && got.behind.notes === 0 && same(one.sections.map((s) => s.name), ['Only', null]) && !/^#/m.test(plain), { odd: got.sections.map((s) => s.name), behind: counted(got.behind), one: one.sections.map((s) => s.name), hashes: plain.split('\n').filter((l) => l.startsWith('#')) });
});

// ---- 180 pages ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const long = () => {
  const out = [];
  for (let s = 0; PL.planScript({ sections: [{ name: null, lines: out }], title: null, behind: {}, dual: 0 }, 'x.fdx').pages < 180; s += 12) {
    for (let k = s; k < s + 12; k += 1) {
      out.push({ t: 'scene', text: `INT. ROOM ${k} - DAY` }, { t: 'action', text: 'The room is long and the light goes slowly down it, past the table, the two chairs and the door that will not close.' });
      for (let j = 0; j < 5; j += 1) out.push({ t: 'character', text: j % 2 ? 'MARA' : 'BO' }, ...(j === 2 ? [{ t: 'paren', text: '(slowly)' }] : []), { t: 'dialogue', text: 'I have said it before and I will say it again, as long as anyone here will listen to me say it.' });
      out.push({ t: 'transition', text: 'CUT TO:' });
    }
  }
  return out;
};
await check('S11', async () => {
  const elements = long().map((l) => el(l.t, l.text));
  const files = { fountain: W.fountainText([elements], null), fdx: W.fdxText([elements], null) };
  const out = {};
  for (const [format, content] of Object.entries(files)) {
    const started = Date.now();
    const plan = PL.planScript(await read(`long.${format}`, enc(content)), `long.${format}`);
    // the pages the app's own pager counts, the one number in the whole app
    out[format] = { ms: Date.now() - started, pages: plan.pages, app: PG.paginate(LD.lineLedger(plan.sections[0].elements)).length, same: same(lines(plan.sections[0].elements), lines(elements)), lines: plan.lines, size: content.length };
  }
  // one-line actions, where one line more on a sheet is one more line of hers on it: the window and the Page must still agree
  const short = Array.from({ length: 1000 }, (_, i) => el('action', `Line ${i + 1}.`));
  const shortPlan = PL.planScript(await read('short.fountain', enc(W.fountainText([short], null))), 'short.fountain');
  out.short = { pages: shortPlan.pages, app: PG.paginate(LD.lineLedger(shortPlan.sections[0].elements)).length };
  ok('S11', Object.values(out).every((o) => (o.ms === undefined || (o.ms < 2000 && o.same && o.pages >= 180)) && o.pages === o.app), out);
});

await check('M1', async () => {
  const drawer = P.createDrawer('Plays'), home = P.createProject('A Novel', 'creative');
  P.saveProject({ ...home, drawerId: drawer.id });
  const plan = PL.planScript(await read('the-ferry.fdx', enc(FDX)), 'the-ferry.fdx');
  const ticks = [];
  const made = await MK.makeScript(plan, home.id, async (k) => { ticks.push(k); });
  const doc = P.getProject(made.projectId);
  const pages = P.getBinderPages(made.projectId).sort((a, b) => a.orderIndex - b.orderIndex);
  const shape = pages.map((e) => [e.pageType, e.pageSettings?.name ?? null, e.pageSettings?.template ?? null, e.orderIndex, !!e.importedAt, e.origin, e.source]);
  const want = [['manuscript', 'Title Page', 'title', 0, true, 'project', 'page'], ['script', 'ACT ONE', null, 1, true, 'project', 'page'], ['script', 'ACT TWO', null, 2, true, 'project', 'page']];
  const openFirst = made.entryIds[0] === pages[1].id;
  const scene = pages[1].script.scenes[0];
  await FM.undoFile(made);
  const left = P.getBinderPages(made.projectId).length, gone = !P.getProjects().some((p) => p.id === made.projectId);
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:10 am: a title typed all in capitals is offered as a title has its capitals). As it stood:
  //> ok('M1', doc.kind === 'screenplay' && doc.drawerId === drawer.id && doc.title === 'THE FERRY' && made.newProject && same(shape, want) && openFirst && same(ticks, [1, 2]) && scene.heading.text === 'INT. FERRY - DAY' && pages[1].text.startsWith('INT. FERRY - DAY\n\nThe deck is empty.') && left === 0 && gone,
  //>   { kind: doc.kind, title: doc.title, shape, openFirst, ticks, left, gone });
  ok('M1', doc.kind === 'screenplay' && doc.drawerId === drawer.id && doc.title === 'The Ferry' && made.newProject && same(shape, want) && openFirst && same(ticks, [1, 2]) && scene.heading.text === 'INT. FERRY - DAY' && pages[1].text.startsWith('INT. FERRY - DAY\n\nThe deck is empty.') && left === 0 && gone,
    { kind: doc.kind, title: doc.title, shape, openFirst, ticks, left, gone });
});

await check('M2', async () => {
  const hers = make('Mine');
  const before = P.getBinderPages(hers.doc.id).map((e) => J(e));
  const plan = PL.planScript(await read('script.fountain', fixture('script.fountain')), 'script.fountain');
  const made = await MK.makeScript(plan, hers.doc.id, async () => {});
  const pages = P.getBinderPages(hers.doc.id).sort((a, b) => a.orderIndex - b.orderIndex);
  const untouched = before.every((row) => pages.some((e) => J(e) === row));
  const titles = pages.filter((e) => e.pageSettings?.template === 'title').length;
  await FM.undoFile(made);
  const after = P.getBinderPages(hers.doc.id).map((e) => J(e));
  ok('M2', !made.newProject && made.projectId === hers.doc.id && pages.length === 4 && pages[3].id === made.entryIds[0] && titles === 1 && untouched && same(after.sort(), before.sort()) && !!P.getProject(hers.doc.id),
    { newProject: made.newProject, pages: pages.map((e) => [e.id, e.orderIndex]), titles, untouched, restored: same(after.sort(), before.sort()) });
});

await check('M3', async () => {
  // into a stage play: a new Section there is a play's page too, as the app's own new Sections are
  const hers = make('The Play', ['Act One'], true);
  const plan = PL.planScript(await read('the-ferry.fdx', enc(FDX)), 'the-ferry.fdx');
  const made = await MK.makeScript(plan, hers.doc.id, async () => {});
  const added = made.entryIds.map((id) => P.getJournalEntry(id)).map((e) => [e.pageSettings?.name ?? null, e.pageSettings?.scriptForm ?? null]);
  const fresh = await MK.makeScript(plan, P.createProject('Elsewhere', 'creative').id, async () => {});
  const plainForms = P.getBinderPages(fresh.projectId).filter((e) => e.pageType === 'script').map((e) => e.pageSettings?.scriptForm ?? null);
  await FM.undoFile(made); await FM.undoFile(fresh);
  ok('M3', same(added, [['ACT ONE', 'stage'], ['ACT TWO', 'stage']]) && same(plainForms, [null, null]), { added, plainForms });
});

const passed = NAMES.filter((x) => checks.get(x)).length;
console.log(passed === NAMES.length ? `IMPORT-SCRIPT-UNIT VERIFY: PASS (${passed} checks)` : `IMPORT-SCRIPT-UNIT VERIFY: FAIL - ${NAMES.length - passed} of ${NAMES.length} failed`);   // the suite reads this form of verdict (Fable, Dec 25); it said `VERDICT PASS n/n`
process.exit(passed === NAMES.length ? 0 : 1);
