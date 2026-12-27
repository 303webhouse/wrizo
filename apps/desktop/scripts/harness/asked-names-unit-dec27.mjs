// TWO HUNDRED ASKS, BROWSERLESS (PRESETS-B; Fable, Dec 26, 10:49 pm: "collect two hundred of them from memory of real askers, type each one, keep the list as a unit check: word in, first answer out").
// The app's own list and ranking are built and asked: newList (reorg/newWindow/newList.ts), presetFinds and kindAsked (reorg/find/findPresets.ts), and Find or Do's tools (reorg/find/findTools.ts).
//   A1  each ask finds its preset first in Find or Do, and it stands as a kind of writing: above the tools and her own lines
//   A2  each finds it first in Every Preset's field and the New window's
//   A3  a name people use has one answer: no word stands on two presets, none is another preset's name, and none is a tool's own word
//   A4  a tool's own word is not taken for a kind ("sources", "timeline", "title page"), and a whole word is not a piece of one ("letter" is not in "lettering")
//   A5  the seven we lacked are made: each with its Sections, a question in each, a note, a type
// Each law is given a mutant that must turn its own check red. VERIFY: the verdict line at the foot (ASKED-NAMES-UNIT-DEC27 VERIFY). Run: node scripts/harness/asked-names-unit-dec27.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const results = [];
const ok = (name, pass, detail) => results.push({ name, pass: !!pass, detail });

// word:preset — a teacher's, a student's, an office's, a church's, a writer's; a few as they are misspelled; a few with the asking still on
const ASKS = `
obituary:obituary|obit:obituary|death notice:obituary|write an obituary:obituary|obituery:obituary|funeral notice:obituary|newspaper obituary:obituary|in memoriam:obituary|Obituary:obituary
|sonnet:poem|haiku:poem|limerick:poem|free verse:poem|elegy:poem|love poem:poem|peom:poem|poetry:poem|ode:poem|villanelle:poem
|tv pilot:tv-hour|pilot:tv-hour|tv drama:tv-hour|pilot episode:tv-hour|sitcom pilot:tv-half-hour|sitcom:tv-half-hour|comedy script:tv-half-hour
|children:picture-book|childrens book:picture-book|children's book:picture-book|kids book:picture-book|picture book:picture-book|storybook:picture-book|bedtime book:picture-book|early reader:picture-book
|sermon:sermon|homily:sermon|sunday sermon:sermon|church talk:sermon|bible talk:sermon|preaching:sermon|sermen:sermon|devotional:sermon|khutbah:sermon|write a sermon:sermon
|monologue:monologue|audition monologue:monologue|soliloquy:monologue|stand up:monologue|standup:monologue|comedy set:monologue|monolouge:monologue|dramatic monologue:monologue
|zine:collage-essay|collage:collage-essay|vignettes:collage-essay
|business plan:business-plan|i need a business plan:business-plan|buisness plan:business-plan|startup plan:business-plan|small business plan:business-plan|company plan:business-plan|plan for a business:business-plan
|wedding vows:wedding-vows|vows:wedding-vows|my vows:wedding-vows|marriage vows:wedding-vows|vow renewal:wedding-vows|weding vows:wedding-vows|how to write wedding vows:wedding-vows
|annotated bibliography:annotated-bibliography|annotated bib:annotated-bibliography|annotated biblography:annotated-bibliography|reading list with notes:annotated-bibliography
|college essay:personal-statement|admissions essay:personal-statement|university application:personal-statement|statement of purpose:personal-statement|scholarship essay:personal-statement|application essay:personal-statement
|lesson plan:lesson-plan|lesson:lesson-plan|teaching plan:lesson-plan|unit plan:lesson-plan|leson plan:lesson-plan
|letter:letter|a letter:letter|write a letter:letter|thank you note:letter|apology letter:letter|letter of resignation:letter|letter to the editor:letter|reference letter:letter|lettr:letter
|cover letter:cover-letter|how to write a cover letter:cover-letter|job letter:cover-letter|covering letter:cover-letter|letter of application:cover-letter|coverletter:cover-letter|cover leter:cover-letter
|term paper:academic-research|research paper:academic-research|academic paper:academic-research|journal paper:academic-research|conference paper:academic-research|reserch paper:academic-research
|essay:class-essay|write an essay:class-essay|school paper:class-essay|english essay:class-essay|history essay:class-essay|5 paragraph essay:class-essay|essey:class-essay|compare and contrast essay:class-essay|my homework:class-essay
|persuasive essay:argumentative-essay|persuasive paper:argumentative-essay|argument essay:argumentative-essay|opinion essay:argumentative-essay
|reflective essay:personal-essay|narrative essay:personal-essay|personal reflection:personal-essay|my essay:personal-essay
|thesis:thesis-or-dissertation|dissertation:thesis-or-dissertation|masters thesis:thesis-or-dissertation|phd thesis:thesis-or-dissertation|disertation:thesis-or-dissertation|senior thesis:thesis-or-dissertation
|lab report:lab-report|lab write up:lab-report|chemistry report:lab-report|physics lab:lab-report|experiment report:lab-report
|book report:book-review|book review:book-review|reading response:book-review
|literature review:literature-review|lit review:literature-review|literture review:literature-review|thesis proposal:research-proposal|dissertation proposal:research-proposal|research proposal:research-proposal
|eulogy:eulogy|write a eulogy:eulogy|help me write a eulogy:eulogy|funeral speech:eulogy|memorial speech:eulogy|eulagy:eulogy|funeral reading:eulogy
|toast:toast|wedding toast:toast|best man speech:toast|maid of honor speech:toast|father of the bride speech:toast|birthday toast:toast|help me write a toast:toast
|speech:speech|graduation address:speech|keynote speech:speech|valedictorian speech:speech|speach:speech
|resume:resume|cv:resume|my cv:resume|my resume:resume|curriculum vitae:resume|resumee:resume|job resume:resume
|recipe:recipe|receipe:recipe|family recipe:recipe|recipie:recipe
|song:song|lyrics:song|song writing:song
|novel:novel|a novel:novel|my novel:novel|a book:novel|fantasy novel:novel|novle:novel|write a book:novel
|short story:short-story|a story:short-story|write a story:short-story|bedtime story:short-story|ghost story:short-story|fable:short-story
|memoir:memoir|memior:memoir|my life story:memoir|childhood memories:memoir|story of my life:memoir
|flash fiction:flash-fiction|drabble:flash-fiction|micro fiction:flash-fiction|six word story:flash-fiction|novela:novella
|film screenplay:screenplay-feature|movie script:screenplay-feature|screen play:screenplay-feature|short movie:short-film|student film:short-film
|a play:stage-play|theatre script:stage-play|one act:one-act-play|10 minute play:ten-minute-play
|memo:memo|office memo:memo|memorandum:memo|annual report:report|incident report:report|monthly report:report|weekly report:status-update|progress update:status-update
|project proposal:proposal|sales proposal:proposal|estimate:proposal|minutes:meeting-minutes|board minutes:meeting-minutes|grant:grant-application|grant writing:grant-application|funding application:grant-application
|blog:blog-post|blogpost:blog-post|church bulletin:newsletter|news letter:newsletter|school newsletter:newsletter|newspaper article:news-story|magazine article:feature|advice column:column
|press release:press-release|media announcement:press-release|my bio:bio|biography:bio|creative brief:project-brief|user guide:how-to-guide|instruction manual:how-to-guide|sop:how-to-guide
|fanfic:fan-fiction|podcast:podcast-episode|podcast script:podcast-episode|chapbook:poetry-collection|short stories:linked-stories|book proposal:nonfiction-book-proposal|case studies:case-study`;
const PAIRS = ASKS.replace(/\n/g, '').split('|').filter(Boolean).map((p) => { const at = p.lastIndexOf(':'); return [p.slice(0, at), p.slice(at + 1)]; });
const SEVEN = ['obituary', 'business-plan', 'monologue', 'sermon', 'picture-book', 'wedding-vows', 'annotated-bibliography'];

async function load(mutate) {
  const r = await build({
    stdin: { contents: "export { newList, newSearch } from './reorg/newWindow/newList'; export { presetFinds, kindAsked, saidWhole, toolWordsOf } from './reorg/find/findPresets'; export { FIND_TOOLS } from './reorg/find/findTools'; export { ASKED_PRESETS } from './reorg/find/askedNames'; export { PRESETS } from './reorg/docKinds'; export { SECTION_ASKS } from './reorg/sectionAsks'; export { PRESET_NOTES } from './reorg/presetNotes'; export { PRESET_TYPE } from './reorg/pageTypes'; export { CANONICAL_CHROME } from './store/lexicon/canonical/chrome'; export { CANONICAL_DECKS } from './store/lexicon/canonical/decks';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', jsx: 'automatic', nodePaths: [join(DESKTOP, 'node_modules')], loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty' },
    plugins: mutate ? [{ name: 'mutate', setup(b) { b.onLoad({ filter: /findPresets\.ts$/ }, (a) => ({ contents: mutate(lf(fs.readFileSync(a.path, 'utf8'))), loader: 'ts' })); } }] : [],
  });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text + `\n//${Math.random()}`).toString('base64'));
}

function laws(T) {
  const words = { ...T.CANONICAL_CHROME, ...T.CANONICAL_DECKS };
  const items = T.newList((k) => words[k] ?? k);
  const toolWords = T.toolWordsOf(T.FIND_TOOLS.map((x) => ({ name: String(words[x.word] ?? x.word), everyday: x.everyday })));
  const a1 = PAIRS.filter(([ask, id]) => !(T.presetFinds(items, ask)[0]?.id === id && T.kindAsked(items, ask, toolWords))).map(([ask, id]) => `${ask} -> ${id}, not ${T.presetFinds(items, ask)[0]?.id ?? 'nothing'}`);
  const a2 = PAIRS.filter(([ask, id]) => T.newSearch(items, ask.replace(/^(how to write |help me write |i need |write )(a |an )?/, ''))[0]?.id !== id).map(([ask, id]) => `${ask} -> ${id}`);
  const seen = new Map(), twice = [], names = new Map(T.PRESETS.map((p) => [p.label.toLowerCase(), p.id]));
  for (const [id, list] of Object.entries(T.ASKED_PRESETS)) {
    for (const w of list) {
      if (seen.has(w)) twice.push(`${w}: ${seen.get(w)} and ${id}`);
      seen.set(w, id);
      if (names.has(w) && names.get(w) !== id) twice.push(`${w} is the name of ${names.get(w)}`);
      if (toolWords.has(w)) twice.push(`${w} is a tool's own word`);   // the tool was there first (New Script's "screenplay", Plan's "checklist")
    }
    if (!T.PRESETS.some((p) => p.id === id)) twice.push(`no preset ${id}`);
  }
  const taken = ['sources', 'timeline', 'title page', 'find', 'export', 'script', 'screenplay'].filter((w) => T.kindAsked(items, w, toolWords));
  const pieces = T.saidWhole(['Typeface', 'lettering', 'letters'], 'letter') === true && T.saidWhole(['Typeface', 'lettering'], 'letter') === false && T.saidWhole(['Margins', 'paper size'], 'term paper') === false;
  const made = SEVEN.filter((id) => {
    const p = T.PRESETS.find((x) => x.id === id), asks = T.SECTION_ASKS[id], note = T.PRESET_NOTES?.[id];
    const asked = p && asks && p.parts.every((n) => asks[n] || asks[n.replace(/ \d+$/, '')]);
    return !(asked && note && words[note.line] && words[note.does] && words[note.eg] && T.PRESET_TYPE[id]);
  });
  return {
    A1: [a1.length === 0, a1.slice(0, 12)], A2: [a2.length === 0, a2.slice(0, 12)], A3: [twice.length === 0, twice.slice(0, 8)],
    A4: [taken.length === 0 && pieces, { taken, pieces }], A5: [made.length === 0, made],
    n: PAIRS.length,
  };
}

try {
  const real = laws(await load(null));
  ok(`A1 each of ${real.n} asks finds its preset first in Find or Do, as a kind of writing`, real.n >= 200 && real.A1[0], real.A1[1]);
  ok('A2 and first in Every Preset\'s field and the New window\'s', real.A2[0], real.A2[1]);
  ok('A3 a name people use has one answer, and is no other preset\'s name', real.A3[0], real.A3[1]);
  ok('A4 a tool\'s own word is not taken for a kind, and a whole word is not a piece of one', real.A4[0], real.A4[1]);
  ok('A5 the seven we lacked are made: Sections, a question in each, a note, a type', real.A5[0], real.A5[1]);
  const MUTANTS = [
    ['a name people use decides nothing', 'A1', 'if ((x.asked ?? []).some((w) => looks.includes(flat(w)))) return 0.5;', ''],
    ['a tool\'s word is taken for a kind', 'A4', '(r === 1 && !toolWords.has(flat(word)))', '(r === 1)'],
    ['a piece of a word counts', 'A4', "[` ${q} `, ` ${q}s `].some((w) => ` ${flat(s)} `.includes(w))", 'flat(s).includes(q)'],
  ];
  for (const [name, key, a, b] of MUTANTS) {
    let landed = false;
    const red = laws(await load((t) => { landed = t.includes(a); return t.replace(a, () => b); }))[key][0] === false;
    ok(`MUT ${name}: it LANDED and ${key} goes red`, landed && red, { landed, red });
  }
} catch (e) { ok('the app\'s own list and ranking load', false, String(e?.stack || e).slice(0, 700)); }

let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : `  -- ${J(x.detail).slice(0, 1500)}`}`); }
console.log(`ASKED-NAMES-UNIT-DEC27 VERIFY: ${failed || results.length < 8 ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed || results.length < 8 ? 1 : 0);
