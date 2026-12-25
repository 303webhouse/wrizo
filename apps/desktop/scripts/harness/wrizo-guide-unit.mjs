// SUPERSEDED IN PART (POLISH, Dec 13: Title Case on buttons, "Download Everything"; Fable, 6:55 am, item 2). The line stood as: 47: mutant(..., "settingsDownloadAll: 'Download everything',", ...) (line number before this header). The live line carries the new word.
// BROWSERLESS CHECK for B3 PART 1, THE TUTOR KNOWS WRIZO (TUTOR-B; Nick, Dec 2: "It didn't know what 'the tunnel' was ... It needs to know Wrizo's features and their names"; Fable, Dec 2, 4:17 pm: "a guide
// to Wrizo inside the Tutor's own instructions ... Build it from the lexicon tables, with a check that fails when a word changes and the guide doesn't"). No key, no box, no AI: the real word tables are
// run (scripts/lexicon-live.mjs), the real server prompt file is read and run, and the real chat route is called against a stand-in model.
//   WG1  the committed guide in tutorPrompts.ts is exactly what the word tables give today, for Arbor, Flux and Machina
//   WG2  a changed word fails WG1: a feature's word changed in the tables makes a different guide (mutants on the one set of words and on a theme's own table)
//   WG3  Flux's guide knows "wired in", "the Corridor", "the tunnel", "Wire In" and its own leaving word; Arbor's and Machina's do not claim a Corridor; each theme names the aid as that theme does
//   WG4  the guide carries its one rule (answer only from the list; never invent) and no "I" for the aid
//   WG5  the chat route sends it after the built prompt for a typed ask in a named theme; the Guide's walk and an ask with no known theme get exactly the prompt as before
//   WG6  the writing prompt (/tutor/sprint-prompt) does not carry it
//   WG7  it is small: under 900 tokens (3600 characters) a theme
//   WG8  it names nothing a writer cannot reach today: not Nomad, not Fugue (Workshop shows for everyone since Dec 5, so it left this list)
//        PARKED: WG8  it names nothing a writer cannot reach today: not Workshop (hidden from L33), not Nomad, not Fugue (Fable, Dec 2, 11:14 pm)
//   WG13 a typed ask in Nomad sends the neutral prompt (it has no voice of its own) and then Nomad's guide (Dec 24)
//   WG14 each guide names what came with the Map and the World: by each theme's own words (Fable, Dec 24, 2:41 am: "a writer who asks how to make a map is told it is not on file")
//   WG15 it says what the menus are now (Fable, Dec 24): the Journal is Notes, the tabs differ by a Page's type, the gathered tab is Notes, Sources or Story Bible, and a Page may have more than one Plan
//   WG16 it names the Special Parts' Table of Contents, the Characters, Timeline and Map Sections, and Keep (Fable, Dec 24, 7:22 am)
//   WG9  it says to keep quiet about the app unless she asks about it: on DeepSeek the guide alone made the aid add app tips to "Write my opening paragraph" (Fable, Dec 4, 12:19 am)
//   WG10 it says where Minimal is: a switch in Themes (Fable, Dec 4, 12:19 am: "how to open Minimal" is one of the questions it must answer)
//   WG12 each guide says what Workshop is, by its own word, between Revise and Publish, and says nothing of circles (Fable, Dec 5, 7:11 pm)
// Run (from apps/desktop): node scripts/harness/wrizo-guide-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPTS = path.join(HERE, '..');
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); };
const finish = () => { console.log(fails === 0 ? `\nWRIZO-GUIDE VERIFY: PASS (${checks} checks)` : `\nWRIZO-GUIDE VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails === 0 ? 0 : 1; };

const GEN = path.join(SCRIPTS, 'gen-wrizo-guide.mjs');
if (!fs.existsSync(GEN)) { ok(false, 'WG0 the generator exists: scripts/gen-wrizo-guide.mjs'); finish(); process.exit(1); }
const G = await import(pathToFileURL(GEN).href);
const src = fs.readFileSync(G.PROMPTS, 'utf8').split('\r\n').join('\n');
const guide = G.buildGuide();
const section = G.renderSection(guide);

ok(src.includes(section), 'WG1 the guide committed in tutorPrompts.ts is exactly what the word tables give today (run scripts/gen-wrizo-guide.mjs after changing a word)', src.includes(G.BEGIN) ? 'the committed section differs from the tables' : 'no generated section');

{
  const one = fs.readFileSync(path.join(SCRIPTS, '..', 'src', 'store', 'lexicon', 'overrides', 'oneWords.ts'), 'utf8').split('\r\n').join('\n');
  const flux = fs.readFileSync(path.join(SCRIPTS, '..', 'src', 'store', 'lexicon', 'canonical', 'chrome.ts'), 'utf8').split('\r\n').join('\n');
  const mutant = (key, text, from, to, label) => {
    const landed = text.includes(from);
    let differs = false;
    try { differs = G.renderSection(G.buildGuide({ [key]: text.split(from).join(to) })) !== section; } catch { differs = true; }
    ok(landed && differs, `WG2 ${label} changes the guide, so the committed one fails WG1`, landed ? 'the guide did not change' : 'the mutant did not land');
  };
  mutant('store/lexicon/overrides/oneWords.ts', one, "modeRevise: 'Revise',", "modeRevise: 'Rework',", 'a mode renamed in the one set of words');
  mutant('store/lexicon/canonical/chrome.ts', flux, "flux3JackedLeave: 'Unplug',", "flux3JackedLeave: 'Pull the plug',", "Flux's leaving word changed");
  mutant('store/lexicon/canonical/chrome.ts', flux, "settingsDownloadAll: 'Download Everything',", "settingsDownloadAll: 'Take it all',", "a Settings word changed");
}

// SUCCESSOR (POLISH, Dec 25; Fable's Feedback patch: one name, AI, in every word she reads). The old line, verbatim:
//> ok(['wired in', 'the Corridor', 'the tunnel', 'Wire In', 'Unplug'].every((x) => guide.flux.includes(x))
//>   && !guide.arbor.includes('Corridor') && !guide.machina.includes('Corridor')
//>   && guide.arbor.includes('called The Tutor here') && guide.flux.includes('called The Operator here') && guide.machina.includes('called The Consultant here'),
//>   'WG3 Flux knows "wired in", the Corridor, the tunnel, Wire In and Unplug; the others claim no Corridor; each theme names the aid its own way');
ok(['wired in', 'the Corridor', 'the tunnel', 'Wire In', 'Unplug'].every((x) => guide.flux.includes(x))
  && !guide.arbor.includes('Corridor') && !guide.machina.includes('Corridor')
  && ['arbor', 'flux', 'machina'].every((t) => guide[t].includes('called AI here')),
  'WG3 Flux knows "wired in", the Corridor, the tunnel, Wire In and Unplug; the others claim no Corridor; every theme calls the aid AI');
// SUCCESSOR (TUTOR-B, Dec 24): the feature Where Did I Say That? carries an I of its own, which is not the aid speaking; its name is set aside before the reading. The old lines, verbatim:
// PARKED: ok(Object.values(guide).every((g) => g.includes('Answer only from this list.') && g.includes('Never invent a button, a menu or a setting.') && !/\b(I|I'm|my|we|our)\b/.test(g)),
// PARKED:   'WG4 each guide carries its one rule and never says "I" or "we"');
ok(Object.values(guide).every((g) => g.includes('Answer only from this list.') && g.includes('Never invent a button, a menu or a setting.') && !/\b(I|I'm|my|we|our)\b/.test(g.split('Where Did I Say That?').join(''))),
  'WG4 each guide carries its one rule and never says "I" or "we"');
{
  const { liveWords } = await import(pathToFileURL(path.join(SCRIPTS, 'lexicon-live.mjs')).href);
  const words = liveWords();
  const NAMED = ['boardKindMap', 'worldRoom', 'terrainDoor', 'drawDoor', 'diceSil', 'whereSaid', 'ccName', 'figuresHead', 'citeDo', 'exportTitle', 'marksComment', 'diceRoll'];
  const missing = Object.entries(G.THEMES).flatMap(([voice, theme]) => NAMED.filter((id) => !guide[voice] || !guide[voice].includes(words.term(id, theme))).map((id) => `${voice}:${id}`));
  ok(missing.length === 0, 'WG14 each guide names the Map, the World room, both terrain doors, Silhouettes, Where Did I Say That?, the Continuity Check, Figures, Cite, Export and Comment', missing.slice(0, 12).join(' '));
}
ok(Object.values(guide).every((g) => !g.includes('Journal') && g.includes('- Notes: her notes.') && g.includes('a paper has Style, Figures, Sections; a script Elements, Names, Scenes') && g.includes('Story Bible on a script') && g.includes('(Structure on a script)') && g.includes('New Plan adds another')),
  'WG15 each guide says Notes and not Journal, the tabs by type, the gathered tab by type, and that a Plan can be added', Object.entries(guide).filter(([, g]) => g.includes('Journal') || !g.includes('New Plan adds another')).map(([k]) => k).join(' '));
{
  const types = fs.readFileSync(path.join(SCRIPTS, '..', 'src', 'reorg', 'pageTypes.ts'), 'utf8').split('\r\n').join('\n');
  const from = "plan: 'Structure', gathered: 'Story Bible'", to = "plan: 'Outline', gathered: 'Story Bible'";
  let differs = false;
  try { differs = G.renderSection(G.buildGuide({ 'reorg/pageTypes.ts': types.split(from).join(to) })) !== section; } catch { differs = true; }
  ok(types.includes(from) && differs, 'WG2 a tab\'s word changed in the app\'s table of Page types changes the guide, so the committed one fails WG1');
}
ok(Object.values(guide).every((g) => g.includes('Table of Contents') && g.includes('as Sections made from her Boards: Characters, Timeline, Map.') && g.includes('Keep puts the person rolled on a person\'s card.')),
  'WG16 each guide names the Table of Contents, the Characters, Timeline and Map Sections, and Keep');
// SUCCESSOR (TUTOR-B, Dec 24; Fable, 7:22 am: "raise it to 4,200"): the app has more to name. The old line, verbatim:
// PARKED: ok(Object.values(guide).every((g) => g.length <= 3600), 'WG7 each theme\'s guide is at most 3600 characters (about 900 tokens)', Object.entries(guide).map(([k, g]) => `${k} ${g.length}`).join(', '));
ok(Object.values(guide).every((g) => g.length <= 4200), 'WG7 each theme\'s guide is at most 4200 characters (about 1,050 tokens)', Object.entries(guide).map(([k, g]) => `${k} ${g.length}`).join(', '));

{
  // SUCCESSOR (Dec 5; Fable, 7:11 pm): Workshop shows for everyone now, so it is no longer out of reach; the guide may name it (WG12). The old lines, verbatim:
  // PARKED: const OUT_OF_REACH = /\b(workshop|nomad|fugue)\b/i;
  // PARKED: ok(found.length === 0, 'WG8 no guide names a thing a writer cannot reach today (Workshop, Nomad, Fugue)', found.join(' '));
  // PARKED: const bad = G.buildGuide({ 'store/lexicon/overrides/oneWords.ts': one.split("modeRevise: 'Revise',").join("modeRevise: 'Workshop',") });
  // PARKED: ok(Object.values(bad).every((g) => OUT_OF_REACH.test(g)), '  mutant of WG8: a hidden mode named in the guide lands and turns it red', 'stayed green');
  const OUT_OF_REACH = /\b(nomad|fugue)\b/i;
  const found = Object.entries(guide).filter(([, g]) => OUT_OF_REACH.test(g)).map(([k, g]) => k + ': ' + OUT_OF_REACH.exec(g)[0]);
  ok(found.length === 0, 'WG8 no guide names a thing a writer cannot reach today (Nomad, Fugue)', found.join(' '));
  const one = fs.readFileSync(path.join(SCRIPTS, '..', 'src', 'store', 'lexicon', 'overrides', 'oneWords.ts'), 'utf8').split('\r\n').join('\n');
  const bad = G.buildGuide({ 'store/lexicon/overrides/oneWords.ts': one.split("modeRevise: 'Revise',").join("modeRevise: 'Fugue',") });
  ok(Object.values(bad).every((g) => OUT_OF_REACH.test(g)), '  mutant of WG8: a mode out of reach named in the guide lands and turns it red', 'stayed green');
}

{
  const QUIET = 'Say nothing from this list unless she asks about the app: not as a tip, and not as a way round being stuck.';
  ok(Object.values(guide).every((g) => g.includes(QUIET)), 'WG9 each guide says to keep quiet about the app unless she asks about it', Object.entries(guide).filter(([, g]) => !g.includes(QUIET)).map(([k]) => k).join(' '));
  const committed = src.split(QUIET).length - 1;
  // SUCCESSOR (TUTOR-B, Dec 24): Nomad has a guide of its own now, so there are four. The old line, verbatim:
  // PARKED: ok(committed === 3, 'WG9 and the committed guide holds that line once for each of the three themes', `${committed} found`);
  ok(committed === Object.keys(G.THEMES).length, 'WG9 and the committed guide holds that line once for each theme', `${committed} found`);
}

ok(Object.values(guide).every((g) => g.split('\n').some((l) => l.startsWith('- Minimal') && l.includes('Themes'))), 'WG10 each guide says where Minimal is: a switch in Themes');

{
  // WG12: the line stands in THE MODES, after Revise and before Publish, in each theme's own words
  const LINE = '- Workshop: where readers will read her Page.';
  const bad = Object.entries(guide).filter(([, g]) => { const l = g.split('\n'); const i = l.indexOf(LINE); return i < 0 || !l[i - 1].startsWith('- Revise:') || !l[i + 1].startsWith('- Publish:') || /\bcircles?\b/i.test(g); }).map(([k]) => k);
  // SUCCESSOR (TUTOR-B, Dec 24): four themes. The old line, verbatim:
  // PARKED: ok(bad.length === 0 && src.split(LINE).length - 1 === 3, 'WG12 each guide says what Workshop is, between Revise and Publish, and says nothing of circles, in the built and the committed guide', bad.join(' ') || `${src.split(LINE).length - 1} committed`);
  ok(bad.length === 0 && src.split(LINE).length - 1 === Object.keys(G.THEMES).length, 'WG12 each guide says what Workshop is, between Revise and Publish, and says nothing of circles, in the built and the committed guide', bad.join(' ') || `${src.split(LINE).length - 1} committed`);
}

{
  // WG11 (Fable, Dec 4, 1:26 am): the top Search looks only through her writing (reorg/search/searchFind.ts), so the guide must not send her there for a setting or a how.
  const LINE = 'If it is not here, say it is not on file. Search looks only through her writing: never offer it to find a setting or how to do a thing.';
  const bad = Object.entries(guide).filter(([, g]) => !g.includes(LINE) || /suggest the app's search/i.test(g)).map(([k]) => k);
  // SUCCESSOR (TUTOR-B, Dec 24): four themes. The old line, verbatim:
  // PARKED: ok(bad.length === 0 && src.split('Search looks only through her writing').length - 1 === 3, 'WG11 each guide says Search looks only through her writing and never offers it to find a setting, in the built and the committed guide', bad.join(' '));
  ok(bad.length === 0 && src.split('Search looks only through her writing').length - 1 === Object.keys(G.THEMES).length, 'WG11 each guide says Search looks only through her writing and never offers it to find a setting, in the built and the committed guide', bad.join(' '));
}

// ---- the real route, a stand-in model ----
const evalDir = path.join(SCRIPTS, '..', '..', 'server', 'scripts', 'tutor-eval');
const { startStandInModel } = await import(pathToFileURL(path.join(evalDir, 'stand-in-model.mjs')).href);
const model = await startStandInModel();
process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = `http://127.0.0.1:${model.port}`;
process.env.TUTOR_DAILY_BUDGET = '500';
process.env.TUTOR_GLOBAL_DAILY_BUDGET = '5000';
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';
delete process.env.TUTOR_DISABLED;
const L = await import(pathToFileURL(path.join(evalDir, 'load-server.mjs')).href);
const srv = L.loadServer();
const P = srv.load('tutorPrompts.ts');
const router = srv.load('tutor.ts').tutorRouter;
const chat = L.findHandler(router, '/tutor/chat');
const sprint = L.findHandler(router, '/tutor/sprint-prompt');
let n = 0;
const sentFor = async (handler, body) => { model.reset(); model.say('A reader may ask where it opens.\nRead: Part 1.'); await L.callRoute(handler, body, `u-wg-${n += 1}`); return String((model.requests[0] || {}).system || ''); };
const ask = [{ role: 'writer', text: 'Where is the tunnel?' }];
const bad = [];
for (const voice of ['arbor', 'flux', 'machina']) {
  const got = await sentFor(chat, { messages: ask, theme: voice });
  const want = P.buildSystemPrompt({ hat: 'tutor', voice, task: 'ask' }) + `\n\n${guide[voice]}`;
  if (got !== want) bad.push(`${voice} (${got.length} sent, ${want.length} wanted)`);
}
ok(bad.length === 0, 'WG5 a typed ask in a named theme sends the built prompt, then that theme\'s guide', bad.join(' '));
const none = await sentFor(chat, { messages: ask });
ok(none === P.buildSystemPrompt({ hat: 'tutor', voice: null, task: 'ask' }) && !none.includes('WRIZO · THE APP'), 'WG5 with no known theme the prompt is exactly as before: no guide');
const walk = await sentFor(chat, { messages: ask, theme: 'flux', walk: { structure: 'Three-Act Structure', step: 'Climax', kind: 'stories', note: '' } });
ok(walk === P.buildSystemPrompt({ hat: 'tutor', voice: 'flux', task: 'walk' }), 'WG5 the Guide\'s walk gets exactly its own prompt, no guide', `${walk.length} chars`);
const nomad = await sentFor(chat, { messages: ask, theme: 'nomad' });
ok(!!guide.nomad && nomad === P.buildSystemPrompt({ hat: 'tutor', voice: null, task: 'ask' }) + `\n\n${guide.nomad}`, 'WG13 a typed ask in Nomad sends the neutral prompt, then Nomad\'s guide', `${nomad.length} chars`);
const spr = await sentFor(sprint, {});
ok(spr.length > 0 && !spr.includes('WRIZO · THE APP'), 'WG6 the writing prompt does not carry the guide', `${spr.length} chars`);
srv.cleanup();
await model.close();
finish();
