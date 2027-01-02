// M-0, THE DOOR OUT OF THE WORDS AND ITS CENSUS (Fable, Dec 22, 12:45 pm: "Now: M-0. No screen, no change she can see. The census red first." Plan: docs/plans/marks-and-figures-dec22.md, Rule A and its census, 6). BROWSERLESS: the source is read, nothing runs in a browser.
// Rule A (Nick's M5): her words on a mark go nowhere by themselves: not to the AI, an export, Publish, a reader, a word count, Find, or a Page's name. The marks live beside the words, in `pageSettings.marks`, so no road that carries the words carries them;
// this check makes that a test and not a comment. TWO HALVES (Fable's 6): every road that sends or writes out a Page's WORDS, and every road that carries `pageSettings` out.
//   E1  the door: store/forEgress.ts is the one function the words leave through; today it is the identity (nothing in the words is hers alone yet) and it never writes to what it is given
//   E2  the Tutor's two roads (the delta and the selection) go through it (components/tutor/assemble.ts)
//   E2b the door is WIRED (Fable, Dec 22, 2:06 pm): it takes the whole words and the range, and a Page with a table, cut by the Tutor's own cursor inside it, sends one label counted from the whole Page, never a raw row; the same for a selection
//   E3  THE SINKS: every file in src that has a sink primitive (a Blob, the clipboard, a fetch, a download, an object URL, a beacon, a print) is listed here with its class; a new sink file, or a blind one that starts to see a Page, fails until it is listed
//   E4  THE WORDS' ROADS: each file that turns a Page's words into something that leaves, is counted or is a name, by file, with what it strips today (the door, wordsOnly, readNotes, nothing); it can only change by changing this table
//   E5  THE SETTINGS' ROADS: each file among the sinks and roads that reads `pageSettings`, with the KEYS it reads (named, never the whole object); `marks` is on none, and no road spreads or passes the whole object out
//   MUT every law has a mutant that must LAND and turn its own check red
// Run: node scripts/harness/egress-census-dec22.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
let n = 0;

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []));
const FILES = new Map(walk(SRC).map((f) => [path.relative(SRC, f).split(path.sep).join('/'), lf(fs.readFileSync(f, 'utf8'))]));
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

const SINK = /new Blob\(|navigator\.clipboard|\bfetch\(|window\.print|\.print\(|createObjectURL|sendBeacon|\.download\s*=/;   // any window's print: Print's pages go from a frame of their own
const SEES = { text: /\.text\b/, settings: /pageSettings/, entry: /JournalEntry|getJournalEntry|loadJournal/ };

// E3: every sink file; BLIND = reads no Page text, no pageSettings and no entry (so it cannot carry a Page's words or settings by construction); SEEING = reads one of them, and says what it does with it
// (CHAT 1 at L104's cut, Fable's line of Dec 22, 5:49 pm: the picture swatch joins BLIND; it reads only the picture she chose.)
// (Fable, Jan 1, 2027: store/drawnPicture.ts. It paints the strokes she drew for a person's picture into an image held in this browser, and sends nothing. It reads no Page, no pageSettings and no entry.)
// (SCRIPT, Dec 23, Figures tip 7: store/figureArt.ts. It paints a chart's drawing, which holds her labels, into an image for the file she asked for, and GETs her own picture's file. It sends nothing anywhere.
// It reads no Page text, no pageSettings and no entry, so it is blind by this list's rule.)
// (Fable, Dec 24, the L113 join: store/continuityRoad.ts, the Continuity Check's road. It carries only what the screen hands it, at her press, after "I Agree", never with No AI on; her Page's words go through the door first, store/continuityRead.ts pageSent: E2c and E4.)
// (TRUST, Dec 24: store/notesRoad.ts, From My Notes' road. It carries the words of the notes box, at her press, after "I Agree", never with No AI on; it reads no Page, no settings and no entry.)
// (Fable, Dec 24, the L116 join: mobile/landPicture.ts. It paints a Board's land on the phone from the land, its cover and its look, which it is handed; its object URL is the img on the phone's screen. Nothing is sent or saved.)
// (INK, Dec 25: People in 3D left the app, and its two files left this list with it.)
// (MOBILE-B, Dec 24: mobile/PhoneShare.tsx. At her press it hands a picture of what she has open, made on the phone from what the screen shows with her marks and Comments off (mobile/shareShot.ts), to the phone's
// own share sheet, or saves it where files can't be shared. The app sends nothing itself, and asks nothing about where it went.)
// (EXPORT, Dec 24, Import a Draft opens a file: store/importFile/zipRead.ts unpacks the file she opened, on this computer; store/importFile/picture.ts makes one of its pictures ready for her own file store.
// Neither reads a Page, its settings or an entry, and neither sends anything.)
// (PRESETS-B, Dec 24: components/animatic/record.ts, the Board that plays. At her press it records the stage into a video she downloads (store/download.ts); the stage holds her drawings and, painted by
// components/animatic/paint.ts, her Cards' words. It reads no Page, no pageSettings and no entry, and sends nothing: blind by this list's rule, as store/figureArt.ts is.)
// (EXPORT, Dec 25, her face in the PDF: store/pdfFaces.ts fetches the chosen face's own font files from the app itself, as store/prosePdfFonts.ts does its two. It reads no Page, no settings and no entry, and sends nothing.)
// (EXPORT, Dec 26, her book's cover: reorg/keptCover.ts reads the picture she chose back from her own file store (this device, or her account) to stand it in the file she asked for, and hands a pick of
// hers to that store (store/files.ts). It reads no Page text, no page settings and no entry, and sends nothing anywhere else.)
// (INK, Dec 26, Faces: studio/faces/faceBitmap.ts draws a face she kept into an image for the screen, and its object URL is that img. It reads no Page, no settings and no entry, and sends nothing.)
const BLIND = [
  'owner/OwnerDoor.tsx',   // (TRUST, Dec; Fable at the join, Dec 31: the owner's dashboard. It asks this app's own server for the totals, and posts the code or the address the owner typed. It reads no Page, no settings and no entry.)
  'studio/faces/faceBitmap.ts',
  'reorg/keptCover.ts',
  'store/pdfFaces.ts',
  'mobile/PhoneShare.tsx',
  'store/importFile/picture.ts',
  'store/importFile/zipRead.ts',
  'components/animatic/record.ts',
  'mobile/landPicture.ts',
  'nomad/duneRoom.ts',   // (NOMAD, Dec 26: Nomad's land. On the way to morning it paints the land that stands before her Page's foot from our own picture and hands it to the sheet by an object URL. It reads no Page, no settings and no entry, and sends nothing.)
  'store/notesRoad.ts',
  'arbor2/pergola.ts', 'components/ink/PictureSwatch.tsx', 'components/ink/inkExportRun.ts', 'mobile/dress.ts', 'mobile/photo.ts', 'mobile/session.ts', 'reorg/prefsSaved.ts', 'reorg/railSaved.ts', 'store/accountDelete.ts', 'store/accountExport.ts',
  'store/alphaRecord.ts', 'store/clipboard.ts', 'store/contact.ts', 'store/continuityRoad.ts', 'store/download.ts', 'store/files.ts', 'store/filesCore.ts', 'store/drawnPicture.ts', 'store/figureArt.ts', 'store/firstSteps.ts', 'store/passwordReset.ts', 'store/proofing.ts', 'store/prosePdfFonts.ts', 'store/staffActions.ts',
  'store/studioApi.ts', 'store/pageDefaults.ts', 'store/supportCopy.ts', 'store/themeUnlock.ts', 'store/totalsOut.ts',
];
const SEEING = {
  // (POLISH, Dec 24; Fable, the L119 join)
  'components/later.tsx': 'the parts that wait until they are opened: it asks this app\'s own front page which build it serves now, and the `text` it reads is that page\'s; nothing of hers goes with it',
  // (EXPORT, Dec 24, wave four: Print.) It takes laid pages from the PDF's writers and reads their letters only to load the faces.
  'reorg/printPages.tsx': 'PRINT: the PDF\'s own pages, drawn for the computer\'s print window when she presses Print. The app sends and saves nothing; the printer or file she picks there is hers',
  // (Fable, Dec 24, the L115 join: two new roads, each read whole.)
  'components/MapBody.tsx': 'HER MAP ON HER PAGE: the picture drawn here, in her browser, from what the Map Section lets in (store/worldMap.ts: the land, her drawing, the names and labels she chose); its object URL is the img on her screen, let go when the next one comes. Nothing is sent and nothing is saved',
  'reorg/worldPackFiles.ts': 'THE WORLD PACK: her World\'s Boards as a file, at her press in the Export window, handed to the browser\'s own download. store/worldPack.ts and store/worldFolder.ts say what goes: her Cards\' words and fields, never a comment, a tag, a Card of the Tutor\'s words or a kept person\'s parts',
  'mobile/Companion.tsx': 'the phone\'s capture: a note she writes on the phone, sent to her own account (a note, not a Page\'s words to anyone else)',
  'mobile/sendNote.ts': 'sends a captured note to her own account',
  // (MOBILE-B, Dec 26: the phone's Note, where the app opens)
  'mobile/PhoneNote.tsx': 'THE PHONE\'S NOTE: her picture shown on her own screen from an object URL, and a Board\'s name read for "Kept in". This file sends nothing: the note goes by mobile/sendNote.ts, to her own account',
  // (EXPORT, Dec 27; Fable, 12:16 am: the Import window)
  'reorg/importWindow/ImportWindow.tsx': 'THE IMPORT WINDOW: the pictures inside the file she chose, drawn on her own screen from object URLs (the first page of a Section), let go when it changes; the Sections it makes are her own Pages like any other. This file sends nothing',
  'reorg/publishing.ts': 'THE EXPORT AND PUBLISH ROAD (also a words road, E4, and a settings road, E5)',
  'store/api.ts': 'her own account\'s sync transport: all her data, to her account, by design; the AI\'s request is built from pageText and the selection alone (E2)',
  'store/pdfWriter.ts': 'writes a PDF file at her act, from the text its caller passes (the roads of E4 are its callers)',
  'store/scriptPdf.ts': 'the script PDF road (also a words road, E4, and a settings road, E5)',
  'store/tutorNotes.ts': 'her kept Tutor lines, to her own account; not the Page\'s words',
};
// E4: a Page's words turned into something that leaves, is counted or is a name: file -> what it strips today ('door' = forEgress; 'wordsOnly'; 'readNotes' = takes the notes block off; 'none')
const ROADS = {
  'components/tutor/assemble.ts': 'door',            // the AI: the delta and the selection (E2)
  'store/continuityRead.ts': 'door',                 // the AI: the Continuity Check's Page (E2c)
  'store/studioApi.ts': 'door',                      // the AI: Find Places and What's Missing? (E2d)
  'reorg/publishing.ts': 'readNotes',                // Publish and the export list
  'store/pageExport.ts': 'none',                     // a Page's own export (formatted and plain)
  'store/scriptExport.ts': 'none',                   // a script's export
  'store/scriptPdf.ts': 'none',                      // a script's PDF
  'store/proseDocx.ts': 'none',                      // Word
  'reorg/publishingHtml.ts': 'none',                 // the HTML of Publish
  'reorg/publishingText.ts': 'none',                 // the text of Publish
  'store/prosePdf.ts': 'none',                       // a prose PDF
  'store/wordCount.ts': 'wordsOnly',                 // the count (the server's twin does the same)
  'store/writingGoal.ts': 'wordsOnly',               // the goal's count
  'reorg/parts.ts': 'none',                          // a Page's name (standIn)
  // (EXPORT, Dec 23; Fable, 11:19 pm: her Comments go out with a Word file when she ticks them.) The one door they leave by: it writes each Comment's two ends into a COPY of her words for the Word writer.
  'store/commentAnchors.ts': 'none',
  // (EXPORT, Dec 24; Fable, 10:01 am: This Board as a file.) Her Sheets' Cards' words leave as she typed them, her marks read and gone, in the file she asked for.
  'store/boardSheets.ts': 'none',                    // lays out her Cards' words for This Board's files
  'reorg/boardSheetsFiles.ts': 'none',               // This Board's PDF, Word and Web Page
};
// E5: the settings' roads: file -> the named keys of `pageSettings` it reads, sorted
const SETTINGS = {
  //> 'reorg/publishing.ts': ['face', 'footers', 'headers', 'hiddenPlanCards', 'lineSpacing', 'margins', 'name', 'pageNumbers', 'size', 'template'],
  // (POLISH, Dec 24, the verse page: `lineNumbers`, a yes or no; no words of hers.)
  //> 'reorg/publishing.ts': ['face', 'footers', 'headers', 'hiddenPlanCards', 'lineNumbers', 'lineSpacing', 'margins', 'name', 'pageNumbers', 'size', 'template'],
  // (Fable, Dec 24, L117: the yes is asked of reorg/pageSetupScope.ts, lineNumbersOn, which reads that one key and hands on a yes or a no)
  //> 'reorg/publishing.ts': ['face', 'footers', 'headers', 'hiddenPlanCards', 'lineSpacing', 'margins', 'name', 'pageNumbers', 'size', 'template'],
  // (Fable, Jan 2, 2027: `born`, a number: the size the app began the Page at, so that a size nobody picked is not taken for hers. No words of hers.)
  'reorg/publishing.ts': ['born', 'face', 'footers', 'headers', 'hiddenPlanCards', 'lineSpacing', 'margins', 'name', 'pageNumbers', 'size', 'template'],
  'reorg/worldPackFiles.ts': ['name'],               // the name a Page linked to a Card goes by
  'mobile/Companion.tsx': ['name'],                  // (MOBILE-B, Dec 24; Fable, the L118 join) the Page's own name, at the head of the pad she writes on
  'store/pageExport.ts': ['name', 'template'],
  // PARKED (EXPORT, Dec 24; Fable, 10:55 pm: her Fountain file carries each named Section's name, on a section line that never prints, so it comes back named). As it stood:
  //>'store/scriptExport.ts': ['template'],
  'store/scriptExport.ts': ['name', 'template'],
  // PARKED (SCRIPT, Dec 24: a play's PDF heads Characters and Setting with each Section's own name). As it stood:
  //>'store/scriptPdf.ts': ['template'],
  'store/scriptPdf.ts': ['name', 'template'],
  'store/commentAnchors.ts': ['marks'],              // the door above: her Comments, and no other key
};
// the one words' road that also touches pageSettings but is not a road OUT of them: it is the writer of them
const INSIDE = { 'reorg/parts.ts': 'the Parts writer: it reads and writes pageSettings inside the app and hands a Page\'s name (a string) out, never the object' };

const sinkFiles = (files) => [...files].filter(([f, t]) => f !== 'store/forEgress.ts' && SINK.test(noComments(t))).map(([f]) => f).sort();
const statusOf = (t) => (/forEgress/.test(t) ? 'door' : /\bwordsOnly\b/.test(t) ? 'wordsOnly' : /\breadNotes\b/.test(t) ? 'readNotes' : 'none');
/** the named keys a file reads from pageSettings: `x.pageSettings?.key`, and the keys of one alias (`const s = e.pageSettings;` read to the end of its function) */
function keysOf(t) {
  const code = noComments(t);
  const keys = new Set([...code.matchAll(/pageSettings\??\.([A-Za-z]+)/g)].map((m) => m[1]));
  const a = /const (\w+) = [\w.]*pageSettings;/.exec(code);
  if (a) { const rest = code.slice(a.index); const end = rest.indexOf('\n}'); for (const m of rest.slice(0, end < 0 ? undefined : end).matchAll(new RegExp(`\\b${a[1]}\\.([A-Za-z]+)`, 'g'))) keys.add(m[1]); }
  return [...keys].sort();
}
/** a use of the whole object: pageSettings not followed by `.` or `?.`, other than the one alias read above */
const wholeUses = (t) => noComments(t).split('\n').map((l) => l.trim()).filter((l) => /pageSettings(?!\??\.)/.test(l) && !/^const \w+ = [\w.]*pageSettings;$/.test(l));

async function loadDoor() {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/forEgress'; export { assembleTutorDelta, capSelection } from './components/tutor/assemble'; export { pageSent } from './store/continuityRead'; export { studioPlain } from './store/studioApi';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 120) }; }
}

function checks(files, door) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const frozen = Object.freeze({ s: 'Her words.\n- one\n^x^' });
  let wrote = null; try { door.forEgress?.(frozen.s); } catch (e) { wrote = e.message; }
  ok('E1: forEgress is the one door out of the words: today the identity, pure, and it writes to nothing (a string in, the same string out, twice)', typeof door.forEgress === 'function' && door.forEgress(frozen.s) === frozen.s && door.forEgress('') === '' && door.forEgress(frozen.s) === door.forEgress(frozen.s) && wrote === null, door.error ?? typeof door.forEgress);
  const as = files.get('components/tutor/assemble.ts') ?? '';
  const delta = /export function assembleTutorDelta[\s\S]*?\n}/.exec(as)?.[0] ?? '', sel = /export function capSelection[\s\S]*?\n}/.exec(as)?.[0] ?? '';
  ok('E2: the Tutor\'s two roads, the delta and the selection, go through the door (it is imported, and each function calls it)', /import \{[^}]*forEgress[^}]*\} from '[^']*forEgress'/.test(as) && /forEgress\(/.test(delta) && /forEgress\(/.test(sel), { imported: /forEgress/.test(as), delta: /forEgress\(/.test(delta), sel: /forEgress\(/.test(sel) });

  const tab = '```figure:table Ledger\n| Port | Hulls |\n| --- | --- |\n| Varn | 9 |\n| Orrin | 4 |\n```';
  const page = 'She read it twice.\n![x](file:ab12cd34){w=10 h=10}\nThen this.\n' + tab + '\nShe shut the book.', cut = page.indexOf('| Orrin');
  let d1 = null, d2 = null, d3 = null, d4 = null;
  try { d1 = door.assembleTutorDelta(page, { at: 'x', chars: cut }); d2 = door.capSelection(page.slice(cut, cut + 9), page); d3 = door.forEgress(page, { start: cut, end: page.length }); d4 = door.forEgress(page); } catch (e) { d1 = String(e.message).slice(0, 80); }
  ok('E1b: the door takes the whole words and a range: a stretch cut inside a table is one label counted from the whole Page; the whole Page has each figure as one label', d3 === '[Table 1]\nShe shut the book.' && typeof d4 === 'string' && d4.includes('[Figure 1]') && d4.includes('[Table 1]') && !d4.includes('Varn'), { d3, d4 });
  ok('E2b: the Tutor\'s delta is cut by the Page\'s own cursor, and a table cut inside it goes as one label, no row raw; a selection inside a table the same (the whole words are given beside it)', !!d1 && d1.delta === '[Table 1]\nShe shut the book.' && !!d2 && d2.text === '[Table 1]' && d2.wordsSent === 0, { d1, d2 });
  let d5 = null;
  try { d5 = door.pageSent([{ id: 's1', text: page }, { id: 's2', text: 'Plain words.' }]); } catch (e) { d5 = String(e.message).slice(0, 80); }
  ok('E2c: the Continuity Check\'s Page goes through the door too: a table as its label and no row raw, a picture as its label and no file name, plain words as they are; and the screen hands the road nothing else', Array.isArray(d5) && d5.length === 2 && d5[0].id === 's1' && d5[0].text === d4 && !/Varn|file:/.test(d5[0].text) && d5[1].text === 'Plain words.' && /road\.ask\(\{ page: pageSent\(/.test(files.get('reorg/ContinuityCheck.tsx') ?? '') && !/\.ask\(\{ page: (?!pageSent\()/.test(files.get('reorg/ContinuityCheck.tsx') ?? ''), d5);
  let d6 = null;
  try { d6 = door.studioPlain(page); } catch (e) { d6 = String(e.message).slice(0, 80); }
  ok('E2d: a Page read for Find Places and What\'s Missing? goes through the door: a table and a picture as their labels, no row raw and no file name, her own words as they are', typeof d6 === 'string' && !/Varn|Orrin|file:/.test(d6) && d6.includes('(Table 1)') && d6.includes('(Figure 1)') && d6.includes('She read it twice.') && d6.includes('She shut the book.'), d6);
  const sinks = sinkFiles(files), want = [...BLIND, ...Object.keys(SEEING)].sort();
  ok('E3: the sink files are the listed ones, all of them (a new one is a new road out: list it with its class)', J(sinks) === J(want), { newOnes: sinks.filter((f) => !want.includes(f)), gone: want.filter((f) => !sinks.includes(f)) });
  const seesNow = (f) => Object.entries(SEES).filter(([, re]) => re.test(noComments(files.get(f) ?? ''))).map(([k]) => k);
  const wrongBlind = BLIND.filter((f) => seesNow(f).length > 0);
  ok('E3: a blind sink stays blind: none of them reads a Page\'s text, `pageSettings` or an entry', wrongBlind.length === 0, wrongBlind.map((f) => [f, seesNow(f)]));
  const wrongSeeing = Object.keys(SEEING).filter((f) => seesNow(f).length === 0);
  ok('E3: a sink that is listed as seeing something still does (else it moves to the blind list, with its reason gone)', wrongSeeing.length === 0, wrongSeeing);
  ok('E3: every seeing sink says what it is, in a sentence', Object.values(SEEING).every((r) => r.length > 20));

  const gotRoads = Object.fromEntries(Object.keys(ROADS).map((f) => [f, files.has(f) ? statusOf(files.get(f)) : 'missing']));
  ok('E4: the words\' roads, each with what it strips today (the Tutor through the door; the count through wordsOnly; Publish through readNotes; the rest nothing yet: the slice that adds a figure moves each one)', J(gotRoads) === J(ROADS), Object.keys(ROADS).filter((f) => gotRoads[f] !== ROADS[f]).map((f) => [f, gotRoads[f], ROADS[f]]));

  const carriers = [...new Set([...sinks, ...Object.keys(ROADS)])].filter((f) => SEES.settings.test(noComments(files.get(f) ?? ''))).filter((f) => !(f in INSIDE)).sort();
  ok('E5: the settings\' roads are the listed ones: every sink or words\' road that reads `pageSettings` (a new one is listed with its keys)', J(carriers) === J(Object.keys(SETTINGS).sort()), { got: carriers, want: Object.keys(SETTINGS).sort() });
  const gotKeys = Object.fromEntries(Object.keys(SETTINGS).map((f) => [f, keysOf(files.get(f) ?? '')]));
  ok('E5: each reads its own named keys and no others', J(gotKeys) === J(SETTINGS), Object.keys(SETTINGS).filter((f) => J(gotKeys[f]) !== J(SETTINGS[f])).map((f) => [f, gotKeys[f]]));
  const named = [...new Set([...carriers, ...Object.keys(ROADS), ...sinks])].filter((f) => /pageSettings[^;\n]*\bmarks\b|\.marks\b|\bmarks:/.test(noComments(files.get(f) ?? '')) && f !== 'store/forEgress.ts');
  // PARKED (EXPORT, Dec 23; Fable, 11:19 pm, over the Marks brief's "in no export": "In Word they are Word's own comments, each at her words", off at first). The line as it stood, verbatim:
  //> ok('E5: the remarks are on neither half: no sink and no road, for the words or the settings, names `marks`', named.length === 0, named);
  // SUCCESSOR: they leave by ONE road, store/commentAnchors.ts, which only reorg/publishing.ts calls (for the Word file she ticked them into); no other sink and no road names them.
  const doors = [...files].filter(([, t]) => /from '[^']*\/commentAnchors'/.test(noComments(t))).map(([f]) => f).sort();
  ok('E5: her remarks leave by one road, store/commentAnchors.ts, which only reorg/publishing.ts calls: no other sink and no road, for the words or the settings, names `marks`', J(named) === J(['store/commentAnchors.ts']) && J(doors) === J(['reorg/publishing.ts']), { named, doors });
  const whole = Object.fromEntries(Object.keys(SETTINGS).map((f) => [f, wholeUses(files.get(f) ?? '')]).filter(([, u]) => u.length > 0));
  ok('E5: no road passes the whole `pageSettings` object out (a spread, an argument, a stringify): only named keys, and the one alias read in publishing.ts', J(whole) === '{}', whole);
  // TRUST (Nick's yes, Dec 24, 1:54 pm: Track Changes' kept copy is in Download Everything, labelled, and nowhere else)
  const copyDoor = [...files].filter(([, t]) => /from '[^']*\/trackCopies'/.test(noComments(t))).map(([f]) => f).sort();
  const readsCopy = [...new Set([...sinks, ...Object.keys(ROADS)])].filter((f) => !INSIDE[f] && /readTrack|\.track\b/.test(noComments(files.get(f) ?? '')));   // the Parts writer cuts and joins the copy with her words, inside the app
  // PARKED (EXPORT, Dec 24; the Wrizors' picture 4, "Export, Word only: With Changes Shown"): her kept copy now leaves by a second door she opens herself. The line as it stood, verbatim:
  //> ok('E6: Track Changes\' kept copy leaves by Download Everything alone: only store/trackCopies.ts gathers it, only store/accountExport.ts calls that, and no sink or words\' road reads it', J(copyDoor) === J(['store/accountExport.ts']) && readsCopy.length === 0, { copyDoor, readsCopy });
  // EXPORT (the Wrizors' picture 4): and by the Word file she asks for with her changes shown, off each time the window opens
  const shownDoor = [...files].filter(([, t]) => /from '[^']*\/changesOut'/.test(noComments(t))).map(([f]) => f).sort();
  const readers = [...files].filter(([, t]) => /\breadTrack\b/.test(noComments(t))).map(([f]) => f).sort();
  ok('E6: Track Changes\' kept copy leaves by two doors alone: Download Everything (store/trackCopies.ts, which only store/accountExport.ts calls) and the Word file with changes shown (reorg/changesOut.ts, which only the Export window calls); no sink or words\' road reads it, and no other file does', J(copyDoor) === J(['store/accountExport.ts']) && J(shownDoor) === J(['reorg/ExportWindow.tsx']) && J(readers) === J(['reorg/TrackChanges.tsx', 'reorg/changesOut.ts', 'reorg/parts.ts', 'store/track.ts', 'store/trackCopies.ts']) && readsCopy.length === 0, { copyDoor, shownDoor, readers, readsCopy });
  return out;
}

const door0 = await loadDoor();
const real = checks(FILES, door0);

const patch = (file, from, to) => { const m = new Map(FILES); const t = m.get(file); if (t === undefined || !t.includes(from)) throw new Error('did not land: ' + file); m.set(file, t.replace(from, to)); return m; };
const append = (file, code) => { const m = new Map(FILES); if (!m.has(file)) throw new Error('did not land: ' + file); m.set(file, m.get(file) + '\n' + code + '\n'); return m; };
const MUTANTS = [
  ['a new file sends a Page out (a new sink)', () => { const m = new Map(FILES); m.set('store/newSink.ts', "export const send = (t: string) => fetch('/x', { body: t });"); return [m, door0]; }, /^E3: the sink files/],
  ['a new file prints from a frame of its own', () => { const m = new Map(FILES); m.set('store/newPrint.ts', 'export const out = (f: HTMLIFrameElement) => f.contentWindow!.print();'); return [m, door0]; }, /^E3: the sink files/],
  ['a blind sink starts to read a Page\'s text', () => [append('store/clipboard.ts', 'export const leak = (e: { text: string }) => e.text;'), door0], /^E3: a blind/],
  ['a Page read for the Studio\'s two asks keeps its raw rows', () => [patch('store/studioApi.ts', 'text = forEgress(text).replace', 'text = text.replace'), { ...door0, studioPlain: (t) => t }], /^E2d|^E4/],
  ['the Continuity Check sends her Page raw', () => [patch('reorg/ContinuityCheck.tsx', 'page: pageSent(now.page)', 'page: now.page'), door0], /^E2c/],
  ['the Tutor\'s selection stops going through the door', () => [patch('components/tutor/assemble.ts', 'const stretch = at >= 0 && whole !== undefined ? forEgress(whole, { start: at, end: at + rawStretch.length }) : forEgress(rawStretch);', 'const stretch = rawStretch;'), door0], /^E2/],
  ['an export road reads the remarks', () => [patch('store/pageExport.ts', "entry.pageSettings?.template === 'outline') return outlineBody(entry.text ?? '', 'formatted');", "entry.pageSettings?.template === 'outline') return outlineBody(entry.text ?? '', 'formatted') + (entry.pageSettings as { marks?: string }).marks;"), door0], /^E5: her remarks|^E5: each reads/],
  ['a second file opens the door for her remarks', () => [append('store/pageExport.ts', "import { commentCount } from './commentAnchors';"), door0], /^E5: her remarks/],
  ['a road passes the whole settings object out', () => [patch('store/scriptExport.ts', 'e.pageSettings?.template', 'e.pageSettings?.template && JSON.stringify(e.pageSettings) && e.pageSettings?.template'), door0], /^E5: no road passes/],
  ['a road that read nothing of the settings starts to', () => [append('store/proseDocx.ts', 'export const leakSettings = (e: { pageSettings?: { name?: string } }) => e.pageSettings?.name;'), door0], /^E5: the settings' roads are/],
  ['an export road reads Track Changes\' copy', () => [append('store/pageExport.ts', 'export const leakCopy = (e: { pageSettings?: unknown }) => readTrack(e.pageSettings);'), door0], /^E6/],
  ['another road asks the window\'s door for her changes', () => [append('store/pageExport.ts', "export { keptDoc } from '../reorg/changesOut';"), door0], /^E6/],
  ['the door stops being the identity', () => [FILES, { forEgress: (t) => t + ' ' }], /^E1/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); }
for (const [what, make, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const [m, d] = make(); red = checks(m, d).some(([name, pass]) => !pass && expect.test(name)); } catch (e) { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [did not land]'}`);
}
console.log(`\nEGRESS-CENSUS-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
