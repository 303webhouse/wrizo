// THE GUIDE (PRESETS-B, Nov 25: guide-brief-nov24.md), BROWSERLESS. No browser, no box turn: the real presetGuide.ts, docKinds.ts and planPresets.ts are transpiled and run, and the panel and the act are read as text.
// Each law is given a mutant (a text rewrite of the source) that must LAND and turn its own check red.
//   PURE      the module has no storage, fetch, document, window, React or store import (rule 1)
//   LIVE      WALKS EVERY PATH: every landing and every alternative is a preset that is in the app, or Blank; every structure is a structure in the app; the live lists are read from the SOURCE TEXT of docKinds.ts / planPresets.ts, independent of the module
//   NOWHERE   no shown answer leads nowhere; no question but the first has fewer than two answers (a one-answer question is skipped); every question has a prompt and every answer a word
//   ROWS      the rows that CHANGED or DROPPED against the table, as the report lists them (so a preset that ships later changes this list and nothing else)
//   ALT       an alternative is never its own pick; a row whose landing was replaced by its alternative has no alternative
//   BLANK     "Not sure yet" lands on Blank (no preset, no structure, no style) and writes nothing; Blank is `BLANK`
//   STYLE     only a school paper and research ask a style, and a style is MLA, APA or Chicago or none
//   PANEL     the panel imports no store write (persistence, docKindActs, presetGuideActs) and keeps no storage; Back and Close call nothing but its own state and `onClose`; Start is the host's `onStart`
//   LEX       every word the panel and the module use is a `guide*` lexicon key that is in the canonical words (no string of the Guide's own)
//   HIDDEN    "The stage" and "Audio or video" are not shown until Stage Play and Podcast are in the app (no stand-in); when they are, each answer is back with Treatment as its alternative
//   DOOR      the cascade's Docs panel shows New doc as Blank, Screenplay, Research, Guide, Board, More; the Guide opens only behind a press; its keys never reach the cascade (which shuts on any key from outside itself); a pick becomes a new Doc of its kind
//   DRESS     every Guide button rule that sets its padding or font outranks the shared `.help-panel button` reset (two classes or more), so Start is drawn with its room
//   WORDS     (Nick, Nov 28, 11:15; part 2 section C) the first question's tiles, the line under them, the heading, "Just Start Blank" and "{preset} with {structure}" read exactly so
//   TITLE     no question or answer has an article, and each is in Title Case (the one answer that is two sentences stays sentences)
//   FACE      (part 2 section B1) each theme's header, its three marks or its count, a picture on every first-question tile, number keys on Machina only, the landing's plate with its "with ... in the Plan" line and "Or"
//   MARKS     the shape marks are the Wrizors' own geometry (marks.js), 40 x 24
//   ACT       presetGuideActs.ts runs applyPreset, then applyStyleGuide, then the one live Plan loader (planPresetLoad.ts), and BackPlan.tsx uses that same loader
// Run: node scripts/harness/reorg-guide-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
function load(src, deps = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (deps[p]) return deps[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

const SRC = {
  guide: rd('reorg/presetGuide.ts'), kinds: rd('reorg/docKinds.ts'), plan: rd('reorg/backMenu/planPresets.ts'),
  panel: rd('reorg/GuidePanel.tsx'), acts: rd('reorg/presetGuideActs.ts'), loader: rd('reorg/backMenu/planPresetLoad.ts'), backplan: rd('reorg/backMenu/BackPlan.tsx'),
  chrome: rd('store/lexicon/canonical/chrome.ts'), terms: rd('store/lexicon/terms.ts'), docs: rd('reorg/panels/DocsPanel.tsx'), doorData: rd('reorg/doors/doorData.ts'), doors: rd('reorg/doors/NewDoors.tsx'), css: rd('styles/21-presets-guide.css'), marks: rd('reorg/doors/shapeMarks.tsx'), art: rd('reorg/doors/doorArt.tsx'), arbor: rd('store/lexicon/overrides/arborReorg.ts'), flux: rd('store/lexicon/overrides/fluxReorg.ts'),
};

// THE APP TODAY, read from the source text (not through the module under test): the preset ids in docKinds.ts, the structure ids in planPresets.ts
// PARKED (VISUAL-B, Dec 9, build step 3 S2: "Session Notes" is written in docKinds.ts but is in the app's list only behind ?plans=1, where storyGate.ts adds it; tabletop-type-unit law SESSION asks that). The original, verbatim:
//>const appPresets = (kinds) => [...kinds.matchAll(/\b(?:std|scr)\('([a-z0-9-]+)'/g)].map((m) => m[1]);
// PARKED (SCRIPT, Dec 24: the stage presets are written with play(), so the reading of the source takes it too). As it stood:
//>const appPresets = (kinds) => [...kinds.matchAll(/\b(?:std|scr)\('([a-z0-9-]+)'/g)].map((m) => m[1]).filter((id) => id !== 'session-notes');
const appPresets = (kinds) => [...kinds.matchAll(/\b(?:std|scr|play)\('([a-z0-9-]+)'/g)].map((m) => m[1]).filter((id) => id !== 'session-notes');
const appStructures = (plan) => [...plan.matchAll(/^\s*\{ id: '([a-z0-9-]+)', name: 'reorgPre/gm)].map((m) => m[1]);

function suite(src) {
  const R = {};
  const t = (name, fn) => { try { R[name] = fn(); } catch (e) { R[name] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 200) }; } };
  const kinds = load(src.kinds);
  const plan = load(src.plan);
  const g = () => load(src.guide, { './docKinds': kinds, './backMenu/planPresets': plan });
  const P = new Set(appPresets(SRC.kinds)), S = new Set(appStructures(SRC.plan));

  t('PURE', () => {
    const body = src.guide.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
    const bad = body.match(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|document\.|window\.|navigator\.|from 'react'|store\/persistence|Math\.random|Date\.now/g);
    const imports = [...src.guide.matchAll(/^import .* from '([^']+)'/gm)].map((m) => m[1]);
    const okImports = imports.every((i) => ['./docKinds', './backMenu/planPresets', '../store/lexicon/terms'].includes(i));
    return { pass: !bad && okImports, detail: J({ bad, imports }) };
  });
  t('LIVE', () => {
    const m = g(), paths = m.allPaths(m.LIVE);
    const sameLive = [...m.LIVE.presets].sort().join() === [...P].sort().join() && [...m.LIVE.structures].sort().join() === [...S].sort().join();
    const bad = [];
    const chk = (path, p, which) => {
      if (p.preset !== null && !P.has(p.preset)) bad.push([path.join('/'), which, 'preset', p.preset]);
      if (p.structure !== null && !S.has(p.structure)) bad.push([path.join('/'), which, 'structure', p.structure]);
      // SUPERSEDED (PRESETS-B, Dec 27: a paper is born with its guide, and a guide picked brings its first page; Fable, Dec 27, 5:30). As it stood:
      //> if (p.style !== null && !['mla', 'apa', 'chicago'].includes(p.style)) bad.push([path.join('/'), which, 'style', p.style]);
      if (p.style !== null && !['mla', 'apa', 'chicago', 'none'].includes(p.style)) bad.push([path.join('/'), which, 'style', p.style]);
    };
    for (const { path, landing } of paths) { chk(path, landing.pick, 'pick'); if (landing.alt) chk(path, landing.alt, 'alt'); }
    return { pass: sameLive && paths.length > 20 && bad.length === 0, detail: J({ sameLive, paths: paths.length, bad: bad.slice(0, 6) }) };
  });
  t('NOWHERE', () => {
    const m = g(), tree = m.guideTree(m.LIVE);
    const bad = [];
    const go = (q, top, trail) => {
      if (!top && q.answers.length < 2) bad.push([trail, 'one-answer question', q.id]);
      if (!q.word || !/^guide/.test(q.word)) bad.push([trail, 'prompt', q.id]);
      for (const a of [...q.answers, ...q.more]) {
        if (!a.word || !/^guide/.test(a.word)) bad.push([trail, 'word', a.id]);
        if (a.next.kind === 'question') go(a.next, false, trail + '/' + a.id);
      }
    };
    // PARKED (PRESETS-B, Dec 1, the second wave: the live Guide has no thin question now, Fable, Dec 1 8:52 pm). The original, verbatim:
    //>go(tree, true, '');
    go(tree, true, '');
    // [successor] the live tree has no one-answer question left (the app has the answers it held back), so the law is read on an app without Poetry Collection and Cover Letter too, where the Poem and Grant questions are thin
    go(m.guideTree({ presets: new Set([...m.LIVE.presets].filter((id) => id !== 'poetry-collection' && id !== 'cover-letter')), structures: m.LIVE.structures }), true, '');
    const leaves = m.allPaths(m.LIVE, tree);
    const everyShownLeads = [...tree.answers, ...tree.more].every((a) => leaves.some((l) => l.path[0] === a.id));
    return { pass: bad.length === 0 && everyShownLeads, detail: J({ bad: bad.slice(0, 6), everyShownLeads }) };
  });
  t('ROWS', () => {
    const m = g(), tree = m.guideTree(m.LIVE);
    const land = (...path) => { const s = m.walk(path, m.LIVE, tree); return s.kind === 'landing' ? { p: s.landing.pick, a: s.landing.alt } : null; };
    const show = (x) => (x ? [x.p.preset, x.p.structure, x.p.style, x.a ? [x.a.preset, x.a.structure] : null] : null);
    const want = {
      // kept whole
      'story/book/person': ['novel', 'three', null, ['novel', 'hero']],
      'story/few/nothing': ['short-story', null, null, ['short-story', 'circle']],
      'story/page/person': ['flash-fiction', 'three', null, ['flash-fiction', 'hero']],
      'script/film': ['screenplay-feature', null, null, ['treatment', null]],
      'script/tv-half': ['tv-half-hour', null, null, ['treatment', null]],
      'work/decide': ['decision-memo', null, null, ['memo', null]],
      'article/news': ['news-story', null, null, ['explainer', null]],
      'paper/argument/mla': ['argumentative-essay', null, 'mla', ['class-essay', null]],
      'paper/lab/not-sure': ['lab-report', null, null, ['class-essay', null]],
      'research/thesis/apa': ['thesis-or-dissertation', null, 'apa', null],
      'research/paper/chicago': ['academic-research', null, 'chicago', null],
      // PARKED (PRESETS-B, Dec 1, the second wave: Podcast Episode, Poetry Collection, Memoir in Essays and Cover Letter are in the app, so the Guide draws the answers it held back, Fable, Dec 1 8:52 pm). The original, verbatim:
      //>'essay/book': ['memoir', null, null, null],
      'essay/book': ['memoir', null, null, ['memoir-in-essays', null]],
      // CHANGED: the landing was not in the app, so its alternative is the landing (with no alternative)
      'story/book/puzzle': ['novel', 'seven', null, null],
      'story/book/two': ['novel', 'three', null, null],
      // SUPERSEDED (PRESETS-B, Dec 27: a paper is born with its guide, and a guide picked brings its first page; Fable, Dec 27, 5:30). As it stood:
      //> 'paper/analysis/no': ['class-essay', null, null, null],
      'paper/analysis/no': ['class-essay', null, 'none', null],
      'paper/comparison/chicago': ['class-essay', null, 'chicago', null],
      'paper/not-sure/apa': ['class-essay', null, 'apa', null],
      // DROPPED then SKIPPED: a question left with one answer is not asked
      // PARKED (PRESETS-B, Dec 1, the second wave: Podcast Episode, Poetry Collection, Memoir in Essays and Cover Letter are in the app, so the Guide draws the answers it held back, Fable, Dec 1 8:52 pm). The original, verbatim:
      //>'poem': ['poem', null, null, null],
      'poem/one': ['poem', null, null, null],
      'poem/group': ['poetry-collection', null, null, null],
      // PARKED (PRESETS-B, Dec 1, the second wave: Podcast Episode, Poetry Collection, Memoir in Essays and Cover Letter are in the app, so the Guide draws the answers it held back, Fable, Dec 1 8:52 pm). The original, verbatim:
      //>'grant': ['grant-application', null, null, null],
      'grant/foundation': ['grant-application', null, null, null],
      'grant/job': ['cover-letter', null, null, null],
      // PARKED (PRESETS-B, Dec 1, the second wave: Podcast Episode, Poetry Collection, Memoir in Essays and Cover Letter are in the app, so the Guide draws the answers it held back, Fable, Dec 1 8:52 pm). The original, verbatim:
      //>'essay/essay': ['personal-essay', null, null, null],
      'essay/essay/one-thread': ['personal-essay', null, null, ['memoir-in-essays', null]],
      'essay/essay/several-threads': ['memoir-in-essays', null, null, null],
    };
    const got = {}; const bad = [];
    for (const [k, v] of Object.entries(want)) {
      const r = show(land(...k.split('/')));
      got[k] = r;
      if (J(r) !== J(v)) bad.push([k, r, v]);
    }
    // DROPPED: answers that are not shown at all
    const hasAns = (q, id) => [...q.answers, ...q.more].some((a) => a.id === id);
    const droppedOk = !hasAns(tree, 'game') && !hasAns(tree.answers.find((a) => a.id === 'story').next, 'nope')
      && ['research', 'grant', 'article'].every((id) => hasAns(tree, id)) && ['story', 'script', 'poem', 'essay', 'paper', 'work'].every((id) => tree.answers.some((a) => a.id === id));
    const storyBook = tree.answers.find((a) => a.id === 'story').next.answers.find((a) => a.id === 'book').next;
    const soFar = storyBook.answers.map((a) => a.id).join();
    const soFarOk = soFar === 'person,puzzle,two,nothing';   // Kishotenketsu (image) and Braid (pieces) have neither landing nor alternative in the app: left out
    // PARKED (PRESETS-B, Dec 1, the second wave: Podcast Episode, Poetry Collection, Memoir in Essays and Cover Letter are in the app, so the Guide draws the answers it held back, Fable, Dec 1 8:52 pm). The original, verbatim:
    //>const poemSkipped = m.walk(['poem'], m.LIVE, tree).kind === 'landing' && m.walk(['grant'], m.LIVE, tree).kind === 'landing';
    // [successor] the app has both now, so the two questions are asked; a question left with one answer is still not asked: read it on an app without Poetry Collection and Cover Letter
    const thin = { presets: new Set([...m.LIVE.presets].filter((id) => id !== 'poetry-collection' && id !== 'cover-letter')), structures: m.LIVE.structures };
    const thinTree = m.guideTree(thin);
    const poemSkipped = m.walk(['poem'], m.LIVE, tree).kind === 'question' && m.walk(['poem', 'one'], m.LIVE, tree).kind === 'landing' && m.walk(['grant'], m.LIVE, tree).kind === 'question' && m.walk(['grant', 'foundation'], m.LIVE, tree).kind === 'landing'
      && m.walk(['poem'], thin, thinTree).kind === 'landing' && m.walk(['grant'], thin, thinTree).kind === 'landing';
    return { pass: bad.length === 0 && droppedOk && soFarOk && poemSkipped, detail: J({ bad: bad.slice(0, 5), droppedOk, soFar, poemSkipped }) };
  });
  t('HIDDEN', () => {
    const m = g();
    const ids = (live) => (m.guideTree(live).answers.find((a) => a.id === 'script')?.next.answers ?? []).map((a) => a.id);
    const now = ids(m.LIVE);
    const later = { presets: new Set([...m.LIVE.presets, 'stage-play', 'podcast-episode']), structures: m.LIVE.structures };
    const then = ids(later);
    const tree = m.guideTree(later);
    const back = ['stage', 'audio'].map((id) => { const s = m.walk(['script', id], later, tree); return s.kind === 'landing' ? [s.landing.pick.preset, s.landing.alt?.preset ?? null] : null; });
    // PARKED (PRESETS-B, Dec 1, the second wave: Podcast Episode, Poetry Collection, Memoir in Essays and Cover Letter are in the app, so the Guide draws the answers it held back, Fable, Dec 1 8:52 pm). The original, verbatim:
    //>return { pass: !now.includes('stage') && !now.includes('audio') && now.length >= 2 && then.includes('stage') && then.includes('audio') && J(back) === J([['stage-play', 'treatment'], ['podcast-episode', 'treatment']]), detail: J({ now, then, back }) };
    // PARKED (SCRIPT, Dec 24: Stage Play is in the app, so "The stage" is shown). As it stood:
    //>return { pass: !now.includes('stage') && now.includes('audio') && now.length >= 2 && then.includes('stage') && then.includes('audio') && J(back) === J([['stage-play', 'treatment'], ['podcast-episode', 'treatment']]), detail: J({ now, then, back }) };
    // and in an app without Stage Play the answer is still held back: the rule the last mutant below breaks
    const before = ids({ presets: new Set([...m.LIVE.presets].filter((id) => id !== 'stage-play')), structures: m.LIVE.structures });
    return { pass: !before.includes('stage') && now.includes('stage') && now.includes('audio') && now.length >= 2 && then.includes('stage') && then.includes('audio') && J(back) === J([['stage-play', 'treatment'], ['podcast-episode', 'treatment']]), detail: J({ now, then, back }) };
  });
  t('DOOR', () => {
    const d = src.docs.replace(/\/\/.*$/gm, '');
    // SUPERSEDED (PRESETS-B, Nov 28, build item 8: New doc is the door cards - Blank, Story, Script, Paper, Work, Guide, then More and New Board - so there is no list of kinds in DocsPanel). The originals, verbatim:
    // const list = d.slice(d.indexOf('const kinds'), d.indexOf('];', d.indexOf('const kinds')));
    // const order = [...list.matchAll(/\{ id: '([a-z-]+)'/g)].map((m) => m[1]).join();
    // return { pass: order === 'blank,screenplay,research-paper,guide,board,more' && behindPress && keysHeld && born && blank, detail: J({ order, behindPress, keysHeld, born, blank }) };
    const order = [...(/export const DOORS: readonly DoorId\[\] = \[([^\]]*)\]/.exec(src.doorData)?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map((m) => m[1]).join();   // [successor]
    const doorOpens = /<NewDoors\b[\s\S]{0,200}?onGuide=\{\(\) => setGuideOpen\(true\)\}/.test(d) && /if \(d === 'blank'\) onBlank\(\);\n\s*else if \(d === 'guide'\) onGuide\(\);/.test(src.doors);
    const behindPress = /useState\(false\)/.test(d) && /\{guideOpen && <GuidePanel\b/.test(d) && !/setGuideOpen\(true\)[^}]*useEffect/.test(d) && (d.match(/setGuideOpen\(true\)/g) ?? []).length === 1;
    const keysHeld = /className="help-backdrop guide-backdrop"[^>]*onKeyDown=\{hold\}/.test(src.panel) && /const hold = [\s\S]{0,80}?e\.stopPropagation\(\)/.test(src.panel) && /tabIndex=\{-1\}/.test(src.panel);
    const born = /newGuideDoc\(/.test(d) && /export function newGuideDoc\(/.test(src.acts) && /birth\(/.test(src.acts) && /startGuide\(/.test(src.acts.slice(src.acts.indexOf('function newGuideDoc')));
    const blank = /if \(!pick\.preset && !pick\.structure\) \{ go\(\{\}\); return; \}/.test(d);
    return { pass: order === 'blank,story,script,paper,work,guide' && doorOpens && behindPress && keysHeld && born && blank, detail: J({ order, doorOpens, behindPress, keysHeld, born, blank }) };   // [successor]
  });
  t('DRESS', () => {
    const rules = [...src.css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const lost = [];
    for (const [, sel, body] of rules) {
      if (!/(^|;)\s*(padding|font|font-size|font-weight)\s*:/.test(body)) continue;
      for (const one of sel.split(',').map((x) => x.trim())) {
        const last = one.split(/\s+/).pop();
        if (!/^\.guide-(start|start-small|else|close|back|ans)\b/.test(last)) continue;
        if ((one.match(/\.[a-z-]+/g) ?? []).length < 2) lost.push(one);
      }
    }
    return { pass: rules.length > 40 && lost.length === 0, detail: J({ rules: rules.length, lost }) };
  });
  t('ALT', () => {
    const m = g(), bad = [];
    for (const { path, landing } of m.allPaths(m.LIVE)) {
      if (landing.alt && J(landing.alt) === J(landing.pick)) bad.push(['same', path.join('/')]);
      if (landing.alt && landing.alt.preset === null && !landing.blank) bad.push(['alt is Blank', path.join('/')]);
    }
    // a row's landing replaced by its alternative keeps no alternative: with the app short of Treatment as well, the film row would lose both
    const only = { presets: new Set(['memo']), structures: new Set() };
    const row = m.resolveRow({ preset: 'x-not-in-app', alt: 'memo' }, only);
    const none = m.resolveRow({ preset: 'x-not-in-app', alt: 'y-not-in-app' }, only);
    return { pass: bad.length === 0 && row && row.preset === 'memo' && row.alt === null && none === null, detail: J({ bad: bad.slice(0, 4), row, none }) };
  });
  t('BLANK', () => {
    const m = g();
    const n = m.NOT_SURE;
    return { pass: n.blank === true && n.pick.preset === null && n.pick.structure === null && n.pick.style === null && n.alt === null && m.BLANK.preset === null && m.BLANK.structure === null && m.BLANK.style === null, detail: J(n) };
  });
  t('STYLE', () => {
    const m = g();
    const asks = new Set();
    for (const { path, landing } of m.allPaths(m.LIVE)) if (landing.pick.style) asks.add(path[0]);
    const onlyThose = [...asks].every((k) => k === 'paper' || k === 'research');
    return { pass: onlyThose && asks.size === 2, detail: J([...asks]) };
  });
  t('PANEL', () => {
    const p = src.panel;
    const imp = [...p.matchAll(/^import .* from '([^']+)'/gm)].map((m) => m[1]);
    const noWrite = !imp.some((i) => /persistence|docKindActs|presetGuideActs|planPresetLoad|parts$/.test(i));
    const noStore = !/localStorage|sessionStorage|indexedDB|fetch\(|saveJournal|flushNow|applyPreset|startGuide/.test(p.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''));
    const startOnlyHost = (p.match(/onStart\(/g) ?? []).length === 4 && !/onStart\(\)/.test(p);
    const esc = /e\.key === 'Escape'/.test(p) && /onClose\(\)/.test(p) && /aria-modal="true"/.test(p) && /role="status"/.test(p);
    return { pass: noWrite && noStore && startOnlyHost && esc, detail: J({ imp, noWrite, noStore, startOnlyHost, esc }) };
  });
  t('LEX', () => {
    const chrome = load(src.chrome).CANONICAL_CHROME;
    const termsText = src.terms;
    const used = new Set([...src.guide.matchAll(/'(guide[A-Za-z0-9]+)'/g)].map((m) => m[1]).concat([...src.panel.matchAll(/'(guide[A-Za-z0-9]+)'/g)].map((m) => m[1])));
    const missing = [...used].filter((k) => typeof chrome[k] !== 'string' || !new RegExp(`'${k}'`).test(termsText));
    const strings = [...src.panel.matchAll(/>([A-Za-z][^<>{}]{3,})</g)].map((m) => m[1].trim()).filter((s) => !/^[a-z]+$/.test(s));
    return { pass: used.size > 60 && missing.length === 0 && strings.length === 0, detail: J({ used: used.size, missing: missing.slice(0, 5), strings }) };
  });
  t('ACT', () => {
    const a = src.acts.replace(/\/\/.*$/gm, '');
    const order = a.indexOf('applyPreset(') > 0 && a.indexOf('applyStyleGuide(') > a.indexOf('applyPreset(') && a.indexOf('loadPlanPreset(') > a.indexOf('applyStyleGuide(');
    const once = (a.match(/loadPlanPreset\(/g) ?? []).length === 1;
    const same = /loadPlanPreset/.test(src.backplan) && !/presetBoxes/.test(src.backplan) && /presetBoxes\(/.test(src.loader);
    return { pass: order && once && same, detail: J({ order, once, same }) };
  });
  t('WORDS', () => {
    const W = load(src.chrome).CANONICAL_CHROME;
    const want = {
      guideQWhat: 'What Are You Writing?', guideAnsStory: 'Story', guideAnsScript: 'Script', guideAnsPoem: 'Poem', guideAnsEssay: 'Essay or Memoir', guideAnsPaper: 'Paper for School', guideAnsWork: 'Something for Work',
      guideAnsResearch: 'Research', guideAnsGrant: 'Grant or Application', guideAnsArticle: 'Article or Post', guideAnsGame: 'Game',
      guideSomethingElse: 'Something Else ›', guideNotSure: 'Not Sure Yet', guideClose: 'Close', guideBlank: 'Just Start Blank', guideWith: '{preset} with {structure}', guideNothingKept: 'Three questions at most. Nothing is kept.',
    };
    const bad = Object.entries(want).filter(([k, v]) => W[k] !== v).map(([k]) => [k, W[k] ?? null]);
    return { pass: bad.length === 0, detail: J(bad.slice(0, 6)) };
  });
  t('TITLE', () => {
    const W = load(src.chrome).CANONICAL_CHROME;
    const keys = Object.keys(W).filter((k) => /^guide(Q|Ans)[A-Z]/.test(k) && k !== 'guideAnsSoFarNothing');
    const minor = new Set(['or', 'and', 'for', 'of', 'to', 'in', 'at', 'with', 'so']);
    const articles = keys.filter((k) => /(^|[^A-Za-z])(a|an|the)([^A-Za-z]|$)/i.test(W[k])).map((k) => [k, W[k]]);
    const low = keys.filter((k) => W[k].split(/[^A-Za-z]+/).filter(Boolean).some((w, i) => /^[a-z]/.test(w) && (i === 0 || !minor.has(w)))).map((k) => [k, W[k]]);
    const sentence = W.guideAnsSoFarNothing === 'Nothing yet. I just want to start.';
    const themed = [src.arbor, src.flux].flatMap((x) => [...x.matchAll(/\b(guide(?:Q|Ans)[A-Za-z]+):/g)].map((m) => m[1]));
    return { pass: keys.length > 60 && !articles.length && !low.length && sentence && !themed.length, detail: J({ n: keys.length, articles: articles.slice(0, 5), low: low.slice(0, 5), sentence, themed }) };
  });
  t('FACE', () => {
    const p = src.panel;
    // SUCCESSOR (Fable, Dec 25, 11:09 am: the Guide is Not Sure? at its own head).
    //> const head = /data-guide-head=\{variant\}/.test(p) && /t\('guideHead'\)/.test(p) && /className="guide-marks"/.test(p) && /data-lit=/.test(p) && /guide-top-count/.test(p);
    const head = /data-guide-head=\{variant\}/.test(p) && /t\('nwNotSure'\)/.test(p) && /className="guide-marks"/.test(p) && /data-lit=/.test(p) && /guide-top-count/.test(p);
    const pictures = /<AnswerArt\b/.test(p) && /export function AnswerArt\(/.test(src.art) && /case 'poem'/.test(src.art) && /case 'essay'/.test(src.art);
    const keys = /variant === 'intake'[^\n]*\/\^\[1-9\]\$\//.test(p) && /aria-keyshortcuts/.test(p) && /guide-ans-code/.test(p);
    const plate = /t\('guideWithPlan'\)/.test(p) && /data-guide-plate-art/.test(p) && /<ShapeMark\b/.test(p) && /className="guide-or-head"/.test(p);
    return { pass: head && pictures && keys && plate, detail: J({ head, pictures, keys, plate }) };
  });
  t('MARKS', () => {
    const m = src.marks;
    const names = ['threeAct', 'hero', 'kisho', 'storyCircle', 'joHaKyu', 'braid', 'ring', 'shortStory', 'situation', 'poem', 'thenNow', 'collection', 'chapbook', 'sequence', 'haibun', 'spoken', 'mine', 'blank', 'guide'];
    const missing = names.filter((n) => !new RegExp('^  ' + n + ': ', 'm').test(m));
    const same = m.includes("'M2 20 L13 15 L27 5 L38 19'") && m.includes("'M4 16 L12 10 L20 14 L28 8 L36 12'") && m.includes("'M2 12 L8 12 L10 6 L12 18 L14 4 L16 20 L18 8 L20 16 L22 10 L24 14 L26 11 L28 13 L38 12'");
    const box = m.includes('viewBox="0 0 40 24"') && /aria-hidden="true"/.test(m);
    return { pass: !missing.length && same && box, detail: J({ missing: missing.slice(0, 5), same, box }) };
  });
  return R;
}

const green = suite(SRC);
const reds = (R) => Object.entries(R).filter(([, v]) => !v.pass).map(([k]) => k);

// MUTANTS: each rewrites the source; it must LAND (the text changed) and turn its own check red
const sub = (txt, from, to) => { const out = txt.split(from).join(to); return out === txt ? null : out; };
const MUTANTS = [
  ['an id not in the app lands (the live check off)', 'LIVE', (s) => ({ ...s, guide: sub(s.guide, "if (live.presets.has(r.preset)) return", "if (true) return") })],
  ['a one-answer question is asked (no skipping)', 'NOWHERE', (s) => ({ ...s, guide: sub(s.guide, 'if (q.answers.length === 1) return q.answers[0].next;', '') })],
  ['an answer that leads nowhere is shown', 'NOWHERE', (s) => ({ ...s, guide: sub(s.guide, 'if (q.answers.length === 0) return null;', 'if (q.answers.length === 0) return q;') })],
  ['a row keeps its alternative after it became the landing', 'ALT', (s) => ({ ...s, guide: sub(s.guide, 'return { preset: r.alt, alt: null };', 'return { preset: r.alt, alt: r.alt };') })],
  ['"Not sure yet" starts a preset', 'BLANK', (s) => ({ ...s, guide: sub(s.guide, 'export const NOT_SURE: GuideLanding = { pick: BLANK,', "export const NOT_SURE: GuideLanding = { pick: { preset: 'memo', structure: null, style: null },") })],
  ['the module reaches for storage', 'PURE', (s) => ({ ...s, guide: s.guide + "\nexport const leak = () => localStorage.setItem('guide', '1');\n" })],
  ['the game question is shown (a preset not in the app)', 'ROWS', (s) => ({ ...s, guide: sub(s.guide, "row('idea', 'guideAnsGameIdea', 'game-pitch', 'game-design-document')", "row('idea', 'guideAnsGameIdea', 'game-pitch', 'game-design-document'), row('idea2', 'guideAnsGameIdea', 'memo')") })],
  ['the style question is asked of a work memo', 'STYLE', (s) => ({ ...s, guide: sub(s.guide, "const work = settle(question('work-after', 'guideQWork', rowAnswers(WORK, live)));", "const work = settle(question('work-after', 'guideQWork', styled(WORK, STYLE_SCHOOL, 'work-style', 'guideQStyleSchool', live)));") })],
  ['the panel writes the store on Close', 'PANEL', (s) => ({ ...s, panel: sub(s.panel, "import { createPortal } from 'react-dom';", "import { createPortal } from 'react-dom';\nimport { flushNow } from '../store/persistence';") })],
  ['a word of the Guide is a string in the panel', 'LEX', (s) => ({ ...s, panel: sub(s.panel, "{t('guideStartWriting')}</button>", 'Start writing</button>') })],
  ['the stage lands on Treatment again', 'HIDDEN', (s) => ({ ...s, guide: sub(s.guide, 'if (!r.only && r.alt', 'if (r.alt') })],
  // SUPERSEDED (item 8): the list this mutant moved the Guide in is gone. The original, verbatim:
  // ['the Guide row comes after Board', 'DOOR', (s) => ({ ...s, docs: sub(s.docs, "{ id: 'guide',", "{ id: 'zz-guide',") })],
  ['the Guide card comes before Work', 'DOOR', (s) => ({ ...s, doorData: sub(s.doorData, "'work', 'guide'", "'guide', 'work'") })],   // [successor]
  ['the panel lets its keys through to the cascade', 'DOOR', (s) => ({ ...s, panel: sub(s.panel, 'onKeyDown={hold}', '') })],
  ['Blank from the Guide makes a Doc of its own', 'DOOR', (s) => ({ ...s, docs: sub(s.docs, 'if (!pick.preset && !pick.structure) { go({}); return; }', '') })],
  ['"A story" comes back', 'WORDS', (s) => ({ ...s, chrome: sub(s.chrome, "guideAnsStory: 'Story',", "guideAnsStory: 'A story',") })],
  ['an answer takes an article again', 'TITLE', (s) => ({ ...s, chrome: sub(s.chrome, "guideAnsStoryBook: 'Book',", "guideAnsStoryBook: 'A Book',") })],
  ['the number keys answer in every theme', 'FACE', (s) => ({ ...s, panel: sub(s.panel, "variant === 'intake' && q && /^[1-9]$/", "q && /^[1-9]$/") })],
  ['a mark is redrawn', 'MARKS', (s) => ({ ...s, marks: sub(s.marks, "'M2 20 L13 15 L27 5 L38 19'", "'M2 20 L38 19'") })],
  ['Start loses its padding to the shared button reset', 'DRESS', (s) => ({ ...s, css: sub(s.css, '.guide-panel .guide-start{', '.guide-start{') })],
  ['Start loads the Plan before the preset', 'ACT', (s) => ({ ...s, acts: sub(s.acts, '  if (p.preset) {', '  if (structure) loadPlanPreset(entryId, structure, t);\n  if (p.preset) {') })],
];

const results = [];
const R0 = green;
const check = (name, pass, detail) => results.push({ name, pass: !!pass, detail });
for (const [name, v] of Object.entries(R0)) check(name, v.pass, v.detail);
for (const [label, expect, mut] of MUTANTS) {
  const m = mut(SRC);
  const landed = Object.values(m).every((x) => x !== null);
  const R = landed ? suite(m) : {};
  const red = reds(R);
  check('MUTANT: ' + label, landed && red.includes(expect), J({ landed, red }));
}
let fail = 0;
for (const c of results) { if (!c.pass) fail++; console.log((c.pass ? 'PASS  ' : 'FAIL  ') + c.name + (c.pass ? '' : '   ' + c.detail)); }
console.log(fail ? `\nREORG-GUIDE-UNIT VERIFY: FAIL - ${fail}/${results.length} failed` : `\nREORG-GUIDE-UNIT VERIFY: PASS (${results.length} checks)`);
process.exit(fail ? 1 : 0);
