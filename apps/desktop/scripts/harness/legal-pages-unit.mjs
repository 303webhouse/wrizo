// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   116: account_deleted_at: 'Delete my account', reset_token_hash: 'Reset your password', reset_expires_at: 'Reset your password', reset_requested_at: 'Reset your password',
//   145: const want = { privacy: ['DeepSeek', 'a company in China', 'Resend', 'Railway', 'cookie', 'scrambled', 'Download everything', 'Delete my account', 'how soon you started typing', 'do not say whether it trains', '18'], terms: ['Alpha', 'You own', 'Download everything', 'as it is', '18'] };
// TRUST T4 - THE PRIVACY NOTICE AND THE TERMS, IN PLAIN WORDS (Fable, Dec 1, 9:31 and 10:34 pm: "saying only what the app really does"; the AI maker is Anthropic, which does not train on what is sent and keeps it up to 30 days). BROWSERLESS.
// The real store/legalFacts.ts, legalText.ts and contact.ts are transpiled and run; the server, Arrival, Settings, App and the words are read as text. No address is used or printed; the examples are on a name that can never be real.
//   L1  both notices exist, each with an opening and sections, and between them they name what the app really does: the account, the writing, the scrambled password, the sign-in cookie, no tracking, the device copy, Railway, Resend, Anthropic, 18+, the downloading and deleting
//   L2  every number in the text is tied to the code: the days an account is kept, the minutes a reset link lasts, the shortest password, the days of the sign-in cookie all equal the server's own constants; the AI's 30 days is the one number that is someone else's, and is written down as such
//   L3  plain words: no sentence over 38 words, an average under 20, and none of the legal words ordinary people do not use (hereinafter, notwithstanding, indemnify, pursuant, shall ...)
//   L4  no email address, no web address and no key-like string anywhere in the text (the contact address is a setting and is shown only from the server)
//   L5  the buttons the text names ("Download everything", "Delete my account") are the exact words the Settings buttons carry
//   L6  the contact: GET /auth/contact; a plain address comes back, and everything else (a refusal, no network, a missing field, a non-address, an object) comes back as nothing; the contact line says nothing when there is none
//   L7  the wiring: /privacy and /terms are plain routes (no sign-in needed); the create-account face carries the consent line with both links; Settings carries both links; the delete box says who to write to, only when there is an address
//   L8  every new word is declared in the term list, the words and the declared-new file, and names no Write noun
//   L11 the notice says sign-out asks the browser to forget its kept copies (it asks; not every browser obeys), and both sign-out routes of the server really send the header that asks it
//   L12 every table that holds her rows (accountTables.ts) has words in the notice: a new table fails until someone has read the notice and named it here
//   L13 the file store's words (Fable accepted the five, Dec 3, 7:08 am), tied to the code: what is kept of a file, that the three kinds of picture are redrawn before they are sent, that an unsent one waits, and that the download holds the files
//   L14 the sweep sentence (Fable, Dec 3, 12:06 pm), tied to the code: a file nothing of hers points to is removed after a week (SWEEP_AFTER_DAYS is 7, the sweep deletes only what has been unnamed that long and still is, and the daily job runs it)
//   L15 the phone photo sentence (Fable, Dec 3, 5:15 pm): a photo added on a phone is redrawn whatever its kind; and, where mobile/photo.ts is in the tree (it lands with MOBILE-B's photos), only a JPEG it drew itself comes out of it
// TRUST (Nick ruled A, Dec 4, 12:10 am; Fable, Dec 4, 12:13 am): the maker is DeepSeek, a company in China. L1 and L2 carry successors (old lines parked verbatim below) and L16 is new:
//   L16 the four sentences that name the maker are exactly the ruled ones: "do not say whether", never "does"; no number of days for the maker; nothing in either notice still names Anthropic or Claude
// TRUST (Fable, Dec 4, 4:36 am: "while no address is set, the notice must not say 'the address below'"): the page itself is drawn, with no address and with one:
//   L17 with no address, neither notice points at one and neither shows a mail link; with one, "write to us at the address below" is there and the address is below it
// TRUST piece D (Nick's yes, Dec 6; Fable, 2:52 am): the two sentences about words written before signing in, as written at 12:10 am:
//   L18 the notice says them, under "What stays on your device", and the code does them: another account signing in gets the owner's words set aside FOR the owner (decideClaim), and the one question is asked only of words nobody owns (deviceWords.unasked)
// Mutants (each asserted to have LANDED and to turn its own check red): ML1 a legal word in the text; ML2 an address in the text; ML3 a contact reader that returns whatever it is given; ML4 the kept-days fact changed to 7; ML14 a notice that says the maker does not train; ML15 a number of days for the maker; ML16 the maker's country left out; ML17 a page that shows every line whether or not there is an address.
// Run: node scripts/harness/legal-pages-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const doorValue = (f, k) => new RegExp(`export const ${k}(?:: boolean)? = true`).test(fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8'));
const DOORS = { '../reorg/backMenu/notesDoor': { NOTES_DOOR_ON: doorValue('reorg/backMenu/notesDoor.ts', 'NOTES_DOOR_ON') }, './fileItDoor': { FILE_IT_ON: doorValue('store/fileItDoor.ts', 'FILE_IT_ON') }, './questionsDoor': { QUESTIONS_ON: doorValue('store/questionsDoor.ts', 'QUESTIONS_ON') } };   // TRUST, Dec 24: the notice reads its two doors
const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (url) => (fs.existsSync(url) ? lf(fs.readFileSync(url, 'utf8')) : null);
const srcD = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
const srcR = (rel) => rd(new URL(`../../../../${rel}`, import.meta.url));
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const num = (text, re) => { const m = re.exec(text || ''); return m ? Number(m[1]) : null; };

const NAMES = {
  L1: 'L1 both notices exist and name what the app really does',
  // PARKED (Dec 4, Nick ruled A), the old name verbatim:   L2: 'L2 every number in the text is tied to the code (the AI maker\'s 30 days is written down as someone else\'s)',
  L2: 'L2 every number in the text is tied to the code (what is said of the AI maker\'s terms is written down as someone else\'s)',
  L16: 'L16 the four sentences that name the maker are the ruled ones: DeepSeek, a company in China, "do not say whether", no days, no other maker',
  L3: 'L3 plain words: short sentences, no legal words',
  L4: 'L4 no email address, web address or key-like string in the text',
  L5: 'L5 the buttons the text names are the exact words on the Settings buttons',
  L9: 'L9 the notice names drawings and handwriting, and says what a stroke keeps (types/board.ts)',
  L10: 'L10 the notice covers everything the server adds to an account (migrate.ts), the words-written total and themes opened among it',
  L11: 'L11 the notice says sign-out asks the browser to forget its kept copies, and both of the server\'s sign-outs ask it',
  L12: 'L12 every table that holds her rows has words in the notice (accountTables.ts)',
  // PARKED (Dec 15, 6:48 pm: sentence 7 mended on Fable's ruling, so "as Nick read them" alone says too much), the old line verbatim:
  //   L19: 'L19 sentences 4, 6 and 7 are in the notice word for word as Nick read them (Dec 15, 2:03 pm), each in its section, and the 30 days is the server\'s own',
  // SUCCESSOR:
  L19: 'L19 sentences 4, 6 and 7 are in the notice word for word as Nick read them (Dec 15, 2:03 pm), 7 without its pointer to sentences that are not up (Fable, Dec 15, 6:45 pm), each in its section, and the 30 days is the server\'s own',
  L20: 'L20 sentence 12, Studio, is in the notice word for word as Nick read it (Dec 15, 2:03 pm), before the line that says nothing is sent to DeepSeek if she uses none of these',
  L21: 'L21 what Wrizo Read is given and what it hears of a deletion are in the notice word for word (Nick, Jan 1, 2027, 12:24 and 12:35 pm), and the code gives her address at the one door where Read makes her account and at the sign-in, and nowhere else',
  L13: 'L13 the notice says what is kept of a file, how a picture is redrawn, that an unsent one waits, and that the download holds her files',
  L14: 'L14 the notice says a file nothing of hers points to is removed after about a week, and the sweep does just that',
  L15: 'L15 the notice says a photo added on a phone is redrawn whatever its kind, and the phone does just that',
  L18: 'L18 the notice says words written before signing in stay on the device in no account, and wait for their writer if another signs in; the code does just that',
};
// TRUST (Nick ruled A, Dec 4, 12:10 am): the four sentences that name the maker, as ruled. The first is read around the page-length number, which is tied to the code.
const MAKER_WORDS = [
  'The Tutor. When you send the Tutor a message, it goes to DeepSeek, a company in China, which writes the reply.',
  "The Guide's walk. When you ask for help with a step, DeepSeek gets your note for that step and what you type there.",
  'Writing prompts. When you ask the Tutor for one, DeepSeek gets the last three prompts it gave you, so it does not repeat itself.',
  "With these go our own instructions to the Tutor, which change a little with your theme. DeepSeek's terms for apps built on it do not say whether it trains its models on what we send, or how long it keeps it. Its privacy policy does not cover what apps like Wrizo send. Its terms are under Chinese law. If you use none of these, nothing is sent to DeepSeek.",
];
// PARKED: THE ANTHROPIC WORDING, verbatim, for the day Nick switches to Haiku (Fable, Dec 4, 12:13 am: "the four sentences change back in a tip of their own. Keep the Anthropic wording parked verbatim in the check").
// In store/legalText.ts, under 'Who else gets to see it', the four lines stood as:
//   `The Tutor. When you send the Tutor a message, it goes to Anthropic, the company that makes Claude, which writes the reply. With it go the conversation so far and the writing on that page that the Tutor has not read yet. The first time, that is the whole page, up to about ${F.tutorFirstReadChars.toLocaleString('en-US')} characters. Your saved story facts for that Project and any notes you let the Tutor keep go too. If you point at a passage, that goes as well.`,
//   "The Guide's walk. When you ask for help with a step, Anthropic gets your note for that step and what you type there. It also gets the name of the structure and of the step, the kind of work, the step's question and explanation, and the names of the steps around it.",
//   'Writing prompts. When you ask the Tutor for one, Anthropic gets the last three prompts it gave you, so it does not repeat itself. None of your writing goes with that.',
//   `With these go our own instructions to the Tutor, which change a little with your theme. Anthropic's terms for apps built on it say it does not train its models on what we send, and that it deletes what we send from its own systems within ${F.aiDeletesWithinDays} days. It may keep something longer only where it has to, to enforce its safety rules or to follow the law. If you use none of these, nothing is sent to Anthropic.`,
// and in store/legalFacts.ts, in LEGAL_FACTS:
//   aiDeletesWithinDays: 30,
//   aiDeletesWithinDaysSource: "Anthropic's privacy center (privacy.claude.com), 'How do you handle data from the API': API inputs and outputs are deleted from its backend within 30 days, longer only to enforce its usage policy or the law; its commercial terms (anthropic.com/legal/commercial-terms): it may not train models on customer content. Checked Dec 2, 2026.",

// TRUST (Fable, Dec 3, 5:15 pm): the phone photo sentence, his words.
const PHOTO_WORDS = 'A photo you add on a phone is redrawn too, whatever kind it is.';
const phonePhotoSrc = srcD('mobile/photo.ts') || '';
const deviceClaimSrc = srcD('store/deviceClaim.ts') || '';
const deviceWordsSrc = srcD('store/deviceWords.ts') || '';
// TRUST piece D (Dec 6): the two sentences, exactly as written at 12:10 am (Fable, 2:52 am)
const BEFORE_SIGN_IN_WORDS = 'Words you write before you sign in stay on the device, in no account, until you choose to add them to one. If someone else signs in here, anything you had not yet sent waits on the device for you; it is never added to their account.';
const redrawsPhotos = (src) => src === '' || (src.includes("canvas.toBlob(resolve, 'image/jpeg', quality)") && src.includes("if (blob && blob.type === 'image/jpeg' && blob.size <= IMAGE_MAX_BYTES) return") && /if \(!picture\) return null;/.test(src));
// TRUST (Fable, Dec 3, 12:06 pm): the sweep sentence, his words.
const SWEEP_WORDS = 'A file that nothing of yours points to any more is removed after about a week.';
const filesServerSrc = srcR('apps/server/src/files.ts') || '';
const fileRoutesSrc = srcR('apps/server/src/fileRoutes.ts') || '';
const purgeJobSrc = srcR('apps/server/src/accountPurgeJob.ts') || '';
// TRUST (Fable, Dec 3, 7:08 am): the words for the file store. A new table, a new column on stored_files, or a picture kind that is not redrawn fails here until the notice is read again.
const ACCOUNT_TABLE_WORDS = {
  users: 'Your account:', projects: 'your drafts, boards and plans', story_plans: 'your drafts, boards and plans', drafts: 'your drafts, boards and plans',
  drawers: 'Your writing, and what goes with it', journal_entries: 'Your writing, and what goes with it', sessions_log: 'A short record of your writing sessions',
  box_pictures: 'the pictures you add', tutor_notes: 'Notes the Tutor keeps for you', stored_files: 'A picture or file you add is kept in your account', alpha_events: 'The Alpha record',
  // TRUST S7c (Q14; Fable, Dec 14, 3:39 pm): the list of what staff did on her account. Sentence 6 must be in the notice before this rides a train; it is Nick's to read, so this stays red until it is
  staff_actions: 'When someone at Wrizo does something on your account',
  // TRUST S7d (Q15; notice sentence 7): a Page or Board she chose to send. Nick's to read before it goes up; red until the notice says it
  support_copies: 'If you send us a Page or Board',
};
// TRUST (Nick's yes, Dec 15, 2:03 pm; Fable, 2:05 pm): sentences 4, 6 and 7 of notice-sentences-dec13.md, word for word
const SENTENCE_4 = 'In Settings, "Leave me out of the totals" takes your account out of every count that is made from accounts, from the next week counted. Weeks already counted stay as they were. The two daily counts hold no account, and the storage total measures our own disk, so those are kept whole.';
const SENTENCE_6 = 'When someone at Wrizo does something on your account, such as restoring your account or setting a password at your request, we record the date, what was done and why. You can see that list in Settings.';
// PARKED (Fable, Dec 15, 6:45 pm: drop ", as described above"; with sentences 9 to 11 out it points at nothing), the old line verbatim:
//   const SENTENCE_7 = 'If you send us a Page or Board because something is wrong, we keep that one copy to look into it and delete it after 30 days at most. Copies of our database can hold it a while longer, as described above.';
// SUCCESSOR:
const SENTENCE_7 = 'If you send us a Page or Board because something is wrong, we keep that one copy to look into it and delete it after 30 days at most. Copies of our database can hold it a while longer.';
// and sentence 12 (the same yes), with DeepSeek named. The Anthropic words are parked beside the paragraph in store/legalText.ts, for the day the maker changes
// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const SENTENCE_12 = "Studio. When you press Find Places or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. What's Missing? sends the Cards on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Cards you add.";
const SENTENCE_12 = "Studio. When you press Find Places or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. What's Missing? sends the Notes on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Notes you add.";
// TRUST, Dec 24 (Nick's yes, 1:54 pm): when File It's door is open its paragraph stands there instead, word for word
// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const SENTENCE_12_NOW = DOORS['./fileItDoor'].FILE_IT_ON ? "Studio. When you press File It or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. File It picks out the places, people and dates your words name. What's Missing? sends the Cards on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Cards you add." : SENTENCE_12;
const SENTENCE_12_NOW = DOORS['./fileItDoor'].FILE_IT_ON ? "Studio. When you press File It or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them and answers with AI. File It picks out the places, people and dates your words name. What's Missing? sends the Notes on that Board too. This happens only at that press, only after you have agreed, and never with No AI on. Nothing is kept from it but the Notes you add." : SENTENCE_12;
const FILE_COLUMNS = ['user_id', 'id', 'name', 'mime', 'size', 'sha', 'bytes', 'created_at', 'unnamed_since'];
const FILE_WORDS = [
  'A picture or file you add is kept in your account, with its name, its kind, its size and when you added it.',
  'A JPEG, PNG or WebP picture is redrawn on your device before it is sent. This leaves out what your camera noted in it, such as where it was taken.',
  'Any other file is kept just as it is, with whatever is inside it.',
  'A picture or file that cannot be sent yet waits there too, and goes when it can.',
  'You get your writing, the pictures and files you added, and a copy of your account. A very large download comes in parts.',
];
const tablesSrc = srcR('apps/server/src/accountTables.ts') || '';
const filesCoreSrc = srcD('store/filesCore.ts') || '';
// TRUST (Fable, Dec 3, 7:51 am): his wording: sign-out "asks your browser to forget its kept copies", never that it always does.
const authSrc = srcR('apps/server/src/auth.ts') || '';
const accountSrc = srcR('apps/server/src/accountRoutes.ts') || '';

// TRUST T4 mend 6 (Fable, Dec 3, 3:18 am): every column the migrations add to `users`, and the words in the notice that cover it. A new column fails L10 until someone has read the notice and named it here.
// The three alpha_ columns are Q5's, whose own section covers them; a column is only asked about when migrate.ts really adds it.
const ACCOUNT_COLUMN_WORDS = {
  name: 'your name if you gave one', page_defaults: 'your settings', proofing: 'your settings', rail: 'your settings', prefs: 'your settings',
  account_deleted_at: 'Delete My Account', reset_token_hash: 'Reset your password', reset_expires_at: 'Reset your password', reset_requested_at: 'Reset your password',
  words_written: 'A running total of the words you have written', themes_opened: 'which themes you have opened',
  alpha_invited_at: 'The Alpha record', alpha_consent_at: 'The Alpha record', alpha_asked_at: 'The Alpha record',
  // TRUST S7a (Q12; Fable, Dec 14, 3:39 pm): the switch's column. The notice must say it (sentence 4: "Leave me out of the totals") before this rides a train; the words are Nick's to read, so this stays red until they are in the notice
  totals_out_at: 'Leave me out of the totals',
  // TRUST, the account lookup (Nick, Dec 15, 2:10 pm): the day last signed in. Notice sentence 13 is his to read, so L10 stays red on this branch until it is in the notice
  last_signed_in_on: 'the day you last signed in',
};
const migrateSrc = srcR('apps/server/src/migrate.ts') || '';

// TRUST T4 mend 5 (Fable, Dec 3, 2:13 am): what a stroke keeps, field by field. A new field fails L9 until someone has read the notice again and named it here. `press` is VISUAL-B's (1b.1): the line's width follows her pen's pressure,
// which is part of its look; it is allowed here before it lands, and nothing requires it.
// TRUST (Dec 3): `shape` (a line's two ends: its path and look; Fable accepted no new words) and `letter` (her words in a balloon; the sentence says them) are VISUAL's, allowed before they land. PARKED, the old line verbatim:
//   const STROKE_LOOK = ['eraser', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press'];
// SUCCESSOR:
// SUPERSEDED (Fable, Dec 24, L114: a line on her map may be a river, a road or a border, Nick's yes of Dec 23; it says how the line is drawn, so it is part of "each line's path and look"). The former line, verbatim:
//   const STROKE_LOOK = ['eraser', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press', 'shape', 'letter'];
// SUPERSEDED (Fable, Dec 24, L118; Nick's yeses of Dec 24): `along`, whether a name's letters lie along the line she drew (the look of the words she letters), and `group`, which lines belong together (the notice says
// it now). The former line, verbatim:
//   const STROKE_LOOK = ['eraser', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press', 'shape', 'letter', 'line'];
const STROKE_LOOK = ['eraser', 'tip', 'nib', 'ink', 'size', 'hex', 'alpha', 'press', 'shape', 'letter', 'line', 'along', 'group'];
const boardSrc = srcD('types/board.ts') || '';
const fieldsOf = (src, name) => { const m = new RegExp(`export interface ${name} \\{([\\s\\S]*?)\\n\\}`).exec(src); return m ? [...m[1].replace(/\/\/[^\n]*/g, '').matchAll(/^\s*(\w+)\??:/gm)].map((x) => x[1]) : []; };

function suite(factsSrc, textSrc, typesSrc = boardSrc, schemaSrc = migrateSrc, logoutSrc = authSrc, listSrc = tablesSrc, coreSrc = filesCoreSrc, daysSrc = filesServerSrc, photoSrc = phonePhotoSrc) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const F = load(factsSrc);
  const T = load(textSrc, { './legalFacts': F, ...DOORS });
  const all = (d) => [...d.intro, ...d.sections.flatMap((s) => [s.heading, ...s.body])];
  const texts = [T.PRIVACY, T.TERMS];
  const joined = (d) => all(d).join('\n');
  run('L1', () => {
    const shape = texts.every((d) => d.title && d.updated && d.intro.length > 0 && d.sections.length >= 4 && d.sections.every((s) => s.heading && s.body.length > 0));
    const p = joined(T.PRIVACY); const t = joined(T.TERMS);
    // PARKED (Dec 4, Nick ruled A), the old line verbatim:
    //   const want = { privacy: ['Anthropic', 'Resend', 'Railway', 'cookie', 'scrambled', 'Download everything', 'Delete my account', 'how soon you started typing', 'does not train', '18'], terms: ['Alpha', 'You own', 'Download everything', 'as it is', '18'] };
    // SUCCESSOR:
    const want = { privacy: ['DeepSeek', 'a company in China', 'Resend', 'Railway', 'cookie', 'scrambled', 'Download Everything', 'Delete My Account', 'how soon you started typing', 'do not say whether it trains', '18'], terms: ['Alpha', 'You own', 'Download Everything', 'as it is', '18'] };
    const miss = [...want.privacy.filter((w) => !p.includes(w)).map((w) => 'privacy:' + w), ...want.terms.filter((w) => !t.includes(w)).map((w) => 'terms:' + w)];
    return { pass: shape && miss.length === 0, detail: J({ shape, miss }) };
  });
  run('L2', () => {
    const srv = { grace: num(srcR('apps/server/src/accountTables.ts'), /DELETE_GRACE_DAYS = (\d+)/), reset: num(srcR('apps/server/src/passwordReset.ts'), /RESET_MINUTES = (\d+)/), minpw: num(srcR('apps/server/src/passwordHash.ts'), /MIN_PASSWORD_LENGTH = (\d+)/), cookie: num(srcR('apps/server/src/session.ts'), /THIRTY_DAYS_MS = (\d+) \* 24/) };
    const same = F.LEGAL_FACTS.graceDays === srv.grace && F.LEGAL_FACTS.resetMinutes === srv.reset && F.LEGAL_FACTS.minPassword === srv.minpw && F.LEGAL_FACTS.cookieDays === srv.cookie;
    const p = joined(T.PRIVACY); const t = joined(T.TERMS);
    // PARKED (Dec 4, Nick ruled A), the two old clauses verbatim (the maker's own number of days):
    //   p.includes(`${F.LEGAL_FACTS.aiDeletesWithinDays} days`) &&
    //   const external = typeof F.LEGAL_FACTS.aiDeletesWithinDaysSource === 'string' && /anthropic\.com|privacy\.claude\.com/.test(F.LEGAL_FACTS.aiDeletesWithinDaysSource);
    // SUCCESSOR: DeepSeek gives no number of days, so the notice states none, and where its two pages were read is written down (below).
    const used = p.includes(`${F.LEGAL_FACTS.graceDays} days`) && p.includes(`${F.LEGAL_FACTS.cookieDays} days`) && (p.includes('hour') || p.includes(`${F.LEGAL_FACTS.resetMinutes} minutes`)) && p.includes(`${F.LEGAL_FACTS.adultAge}`) && t.includes(`${F.LEGAL_FACTS.adultAge}`);
    const source = F.LEGAL_FACTS.aiTermsSource;
    const external = typeof source === 'string' && source.includes('deepseek-open-platform-terms-of-service') && source.includes('deepseek-privacy-policy') && F.LEGAL_FACTS.aiDeletesWithinDays === undefined;
    return { pass: same && used && external, detail: J({ srv, facts: F.LEGAL_FACTS, used, external }) };
  });
  run('L16', () => {
    const p = joined(T.PRIVACY); const both = p + '\n' + joined(T.TERMS);
    const miss = MAKER_WORDS.map((words, i) => [i + 1, p.includes(words)]).filter(([, has]) => !has).map(([n]) => n);
    const other = both.match(/Anthropic|Claude/g) ?? [];
    const claims = both.match(/does not train|does train|trains on|does not say whether/g) ?? [];
    // no number of days stands beside the maker's name (the cookie's and a deleted account's days are ours, in other paragraphs)
    const days = T.PRIVACY.sections.flatMap((s) => s.body).filter((para) => para.includes('DeepSeek') && /\b\d+ days?\b/.test(para)).length;
    return { pass: miss.length === 0 && other.length === 0 && claims.length === 0 && days === 0, detail: J({ miss, other, claims, days }) };
  });
  run('L3', () => {
    const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
    const sentences = texts.flatMap((d) => all(d).flatMap((para) => para.split(/(?<=[.!?])\s+/))).filter((s) => s.trim());
    const counts = sentences.map(words); const longest = Math.max(...counts); const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    const legalese = /\b(hereinafter|notwithstanding|indemnif\w*|whereas|pursuant|herein|aforementioned|thereof|hereby|heretofore|shall|sub-?licen[cs]\w*|perpetual|irrevocable|royalty|jurisdiction)\b/i;
    const hit = sentences.filter((s) => legalese.test(s)).map((s) => s.slice(0, 40));
    return { pass: longest <= 38 && avg < 20 && hit.length === 0, detail: J({ longest, avg: Math.round(avg * 10) / 10, hit }) };
  });
  run('L4', () => {
    const body = texts.map(joined).join('\n');
    const addr = body.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9.-]+/g) ?? []; const urls = body.match(/https?:\/\/\S+|www\.\S+/gi) ?? []; const keyish = body.match(/\b[A-Za-z0-9_-]{32,}\b/g) ?? [];
    return { pass: addr.length === 0 && urls.length === 0 && keyish.length === 0, detail: J({ addr, urls, keyish }) };
  });
  run('L5', () => {
    const chrome = srcD('store/lexicon/canonical/chrome.ts') || '';
    const dl = /settingsDownloadAll:\s*'([^']+)'/.exec(chrome)?.[1]; const del = /settingsDeleteAccount:\s*'([^']+)'/.exec(chrome)?.[1];
    const p = joined(T.PRIVACY);
    return { pass: !!dl && !!del && p.includes(`"${dl}"`) && p.includes(`"${del}"`), detail: J({ dl, del }) };
  });
  run('L9', () => {
    const p = joined(T.PRIVACY);
    // PARKED (Dec 3: VISUAL's lettering saves her words inside a drawing, so the sentence now says so), the old line verbatim:
    //   const named = p.includes('your drawings and handwriting') && p.includes("For drawings and handwriting we keep each line's path and look, and how hard you pressed where your pen or device reports it.");
    // SUCCESSOR:
    // SUPERSEDED (Fable, Dec 24, L118: the notice says which lines she grouped, and Track Changes' copy), the old line verbatim:
    //   const named = p.includes('your drawings and handwriting') && p.includes("For drawings and handwriting we keep each line's path and look, the words you letter on them, and how hard you pressed where your pen or device reports it.");
    const named = p.includes('your drawings and handwriting') && p.includes("While Track Changes is on for a page, we also keep that page's words as they stood before.") && p.includes("For drawings and handwriting we keep each line's path and look, which lines you grouped, the words you letter on them, and how hard you pressed where your pen or device reports it.");
    const point = fieldsOf(typesSrc, 'StrokePoint'); const stroke = fieldsOf(typesSrc, 'Stroke');
    const pointOk = J([...point].sort()) === J(['p', 'x', 'y']);
    const unnamed = stroke.filter((f) => f !== 'points' && !STROKE_LOOK.includes(f));
    return { pass: named && pointOk && stroke.includes('points') && unnamed.length === 0, detail: J({ named, point, unnamed, strokeFields: stroke.length }) };
  });
  run('L10', () => {
    const p = joined(T.PRIVACY);
    const said = p.includes('A running total of the words you have written, and which themes you have opened.');
    const columns = [...schemaSrc.matchAll(/alter table users add column if not exists (\w+)/g)].map((m) => m[1]);
    const unknown = columns.filter((c) => !(c in ACCOUNT_COLUMN_WORDS));
    // PARKED (Dec 30: the dashboard goes live, and the day-last-signed-in column comes with its door, never written while its switch is off), the old line verbatim:
    //   const unsaid = columns.filter((c) => c in ACCOUNT_COLUMN_WORDS && !p.includes(ACCOUNT_COLUMN_WORDS[c]));
    // SUCCESSOR: a column nothing writes holds nothing of hers; its sentence (13) is asked for the moment its switch goes on
    const writes = (c) => c !== 'last_signed_in_on' || /export const SIGNED_IN_DAY_ON = true\b/.test(srcR('apps/server/src/signedInDay.ts') || '');
    const unsaid = columns.filter((c) => c in ACCOUNT_COLUMN_WORDS && writes(c) && !p.includes(ACCOUNT_COLUMN_WORDS[c]));
    return { pass: said && columns.includes('words_written') && columns.includes('themes_opened') && unknown.length === 0 && unsaid.length === 0, detail: J({ said, columns: columns.length, unknown, unsaid }) };
  });
  run('L11', () => {
    const said = joined(T.PRIVACY).includes('When you sign out, Wrizo removes that copy from the device. It also asks your browser to forget its kept copies.');
    const asks = (src) => (src.match(/res\.setHeader\('Clear-Site-Data', '"cache"'\)/g) ?? []).length;
    const server = { logout: asks(logoutSrc), delete: asks(accountSrc) };
    return { pass: said && server.logout === 1 && server.delete === 1, detail: J({ said, server }) };
  });
  run('L12', () => {
    const p = joined(T.PRIVACY);
    const tables = [...listSrc.matchAll(/\{ table: '(\w+)', key: '\w+' \}/g)].map((m) => m[1]);
    const unknown = tables.filter((x) => !(x in ACCOUNT_TABLE_WORDS));
    const unsaid = tables.filter((x) => x in ACCOUNT_TABLE_WORDS && !p.includes(ACCOUNT_TABLE_WORDS[x]));
    return { pass: tables.length >= 9 && unknown.length === 0 && unsaid.length === 0, detail: J({ tables: tables.length, unknown, unsaid }) };
  });
  run('L19', () => {
    const lineIn = (heading, words) => !!T.PRIVACY.sections.find((x) => x.heading === heading)?.body.includes(words);
    const found = { four: lineIn('What you can do', SENTENCE_4), six: lineIn('Who else gets to see it', SENTENCE_6), seven: lineIn('What we keep', SENTENCE_7) };
    const days = num(srcR('apps/server/src/supportCopies.ts'), /SUPPORT_KEEP_DAYS = (\d+)/);
    return { pass: Object.values(found).every(Boolean) && SENTENCE_7.includes(`${days} days`), detail: J({ ...found, days }) };
  });
  run('L20', () => {
    const body = T.PRIVACY.sections.find((x) => x.heading === 'Who else gets to see it')?.body ?? [];
// SUPERSEDED (TRUST, Dec 24: the paragraph follows File It's door). The old, verbatim:
//     const at = body.indexOf(SENTENCE_12); const none = body.findIndex((x) => x.includes('If you use none of these, nothing is sent to DeepSeek.'));
    const at = body.indexOf(SENTENCE_12_NOW); const none = body.findIndex((x) => x.includes('If you use none of these, nothing is sent to DeepSeek.'));
    return { pass: at >= 0 && none > at, detail: J({ at, none }) };
  });
  run('L21', () => {
    const lineIn = (heading, words) => !!T.PRIVACY.sections.find((x) => x.heading === heading)?.body.includes(words);
    const found = { given: lineIn('Who else gets to see it', READ_GIVEN), hears: lineIn('What you can do', READ_HEARS), before: (() => { const b = T.PRIVACY.sections.find((x) => x.heading === 'Who else gets to see it')?.body ?? [], none = b.findIndex((x) => x.startsWith('Nobody else.')); return none > b.indexOf(READ_GIVEN); })() };
    const doors = srcR('apps/server/src/readDoors.ts') || '', signIn = srcR('apps/server/src/signerSignIn.ts') || '', events = srcR('apps/server/src/signerEvents.ts') || '';
    const arrive = [...doors.matchAll(/\{ method: '(\w+)', ours: '([^']+)'[^}]*arrives: true \}/g)].map((m) => `${m[1]} ${m[2]}`);
    const code = { one: J(arrive) === J(['POST /me/display-name']), only: /const email = door\.arrives && /.test(doors), asked: /scope\.split\(' '\)\.includes\('email'\)/.test(signIn), adult: /adult: true/.test(doors) && /adult: true/.test(signIn), moments: ['closing', 'reopened', 'deleted'].every((k) => events.includes(`account.${k}`)), noEmail: !/email:/.test(events), days: READ_HEARS.includes(`within ${F.LEGAL_FACTS.graceDays} days`) };
    return { pass: Object.values(found).every(Boolean) && Object.values(code).every(Boolean), detail: J({ ...found, arrive, code }) };
  });
  run('L13', () => {
    const p = joined(T.PRIVACY);
    const unsaid = FILE_WORDS.filter((w) => !p.includes(w)).map((w) => w.slice(0, 40));
    const made = /create table if not exists stored_files \(([\s\S]*?)primary key/.exec(schemaSrc)?.[1] ?? '';
    const columns = [...made.matchAll(/^\s*(\w+)\s+\w+/gm)].map((m) => m[1]);
    const code = {
      columns: J([...columns].sort()) === J([...FILE_COLUMNS].sort()),
      kinds: coreSrc.includes("export type PictureKind = 'image/png' | 'image/jpeg' | 'image/webp';"),
      redrawn: /if \(kind\) \{\s*const shrunk = await deps\.shrink\(file, kind\)/.test(coreSrc),
      waits: coreSrc.includes("if (verdict === 'wait') return { sent: false };"),
      download: /server\?\.tables\.stored_files/.test(srcD('store/accountExport.ts') || '') && /ARCHIVE_LIMIT/.test(srcD('store/fileArchives.ts') || ''),
    };
    return { pass: unsaid.length === 0 && Object.values(code).every(Boolean), detail: J({ unsaid: unsaid.length, code }) };
  });
  run('L14', () => {
    const said = joined(T.PRIVACY).includes(SWEEP_WORDS);
    const code = {
      days: /export const SWEEP_AFTER_DAYS = 7;/.test(daysSrc),
      sweeps: fileRoutesSrc.includes('where f.unnamed_since < now() - make_interval(days => $1) and not ${isNamed}`, [SWEEP_AFTER_DAYS]'),
      daily: /sweepUnnamedFiles\(\)/.test(purgeJobSrc) && /setInterval\(run, DAY_MS\)/.test(purgeJobSrc),
    };
    return { pass: said && Object.values(code).every(Boolean), detail: J({ said, code }) };
  });
  run('L15', () => {
    const said = joined(T.PRIVACY).includes(PHOTO_WORDS);
    const redrawn = redrawsPhotos(photoSrc);
    return { pass: said && redrawn, detail: J({ said, redrawn, photoCode: photoSrc === '' ? 'not in this tree yet' : 'read' }) };
  });
  run('L18', () => {
    const sec = T.PRIVACY.sections.find((x) => x.heading === 'What stays on your device');
    const said = !!sec && sec.body.includes(BEFORE_SIGN_IN_WORDS);
    const D = load(deviceClaimSrc);
    const facts = { owner: 'a', user: 'b', road: 'signin', syncedBefore: true, writing: true, writingAllFromThisPage: false };
    const forOwner = D.decideClaim(facts);
    const unowned = D.decideClaim({ ...facts, owner: null, syncedBefore: false });
    const code = {
      forOwner: forOwner.move === true && forOwner.owner === 'a',
      unowned: unowned.move === true && unowned.owner === null,
      onlyUnownedAsked: /const unasked = \(user: string\): Aside\[\] => readAside\(\)\.filter\(\(a\) => a\.owner === null/.test(deviceWordsSrc),
    };
    return { pass: said && Object.values(code).every(Boolean), detail: J({ said, ...code }) };
  });
  return R;
}

const READ_GIVEN = 'When you join or start a circle, or open Wrizo Read from inside Wrizo, Wrizo gives it your email address, that you are 18 or over, your theme, and an id made just for Read. Read uses the address only for notices about your account. It shows it to no one, and deletes it with your account.';
const READ_HEARS = 'If you press Delete my account, Wrizo tells Wrizo Read straight away that the account is closing, and tells it again if you come back within 14 days. On the fourteenth day, when the account is removed here, Wrizo tells Wrizo Read to delete it too.';
const NEW_KEYS = ['authConsentLead', 'authConsentTerms', 'authConsentAnd', 'authConsentPrivacy', 'settingsPrivacy', 'settingsTerms', 'settingsDeleteWriteTo'];
const factsSrc = srcD('store/legalFacts.ts'); const textSrc = srcD('store/legalText.ts'); const contactSrc = srcD('store/contact.ts');
if (!factsSrc || !textSrc || !contactSrc) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'store/legalFacts.ts, legalText.ts or contact.ts missing');
  for (const n of ['L6 the contact: a plain address in, everything else is nothing', 'L7 the wiring: routes, consent line, Settings links, the delete box', 'L8 every new word is declared in three places and names no Write noun', 'ML1 (mutant) a legal word is flagged (LANDED)', 'ML2 (mutant) an address in the text is flagged (LANDED)', 'ML3 (mutant) a contact reader that returns whatever it is given is flagged (LANDED)', 'ML4 (mutant) the kept-days fact changed to 7 is flagged (LANDED)', 'ML5 (mutant) a stroke that starts keeping a new thing is flagged (LANDED)', 'ML6 (mutant) an account that starts keeping a new thing is flagged (LANDED)', 'ML7 (mutant) a sign-out that stops asking is flagged (LANDED)', 'ML8 (mutant) a new table of hers is flagged (LANDED)', 'ML9 (mutant) a picture sent without being redrawn is flagged (LANDED)', 'ML10 (mutant) a file that starts keeping a new thing is flagged (LANDED)', 'ML14 (mutant) a notice that says the maker does not train is flagged (LANDED)', 'ML15 (mutant) a number of days for the maker is flagged (LANDED)', 'ML16 (mutant) the maker named without its country is flagged (LANDED)', 'L17 with no address the notice points at none', 'ML17 (mutant) a page that shows every line with no address is flagged (LANDED)']) ok(n, false, 'files missing');
} else {
  const R = suite(factsSrc, textSrc);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);

  const C = load(contactSrc);
  const contactSuite = async (C2) => {
    const mk = (res) => async (url) => { if (res === 'throw') throw new Error('offline'); return { ...res, url }; };
    let seen = ''; const f = (body, okv = true) => async (url) => { seen = url; return { ok: okv, status: okv ? 200 : 500, json: async () => body }; };
    const good = await C2.fetchContact(f({ contact: 'hello@example.invalid' }));
    const bads = [await C2.fetchContact(f({ contact: null })), await C2.fetchContact(f({})), await C2.fetchContact(f({ contact: 'not an address' })), await C2.fetchContact(f({ contact: { x: 1 } })), await C2.fetchContact(f({ contact: 'a@b' })), await C2.fetchContact(f({ contact: 'hello@example.invalid' }, false)), await C2.fetchContact(mk('throw')), await C2.fetchContact(async () => ({ ok: true, status: 200, json: async () => { throw new Error('bad json'); } }))];
    const line = C2.contactLine('Write to {address}.', 'hello@example.invalid'); const none = C2.contactLine('Write to {address}.', null);
    return { pass: good === 'hello@example.invalid' && bads.every((b) => b === null) && seen === '/auth/contact' && line === 'Write to hello@example.invalid.' && none === null, detail: J({ good, bads, seen, line, none }) };
  };
  let r6; try { r6 = await contactSuite(C); } catch (e) { r6 = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; }
  ok('L6 the contact: a plain address in, everything else is nothing', r6.pass, r6.detail);

  const app = srcD('App.tsx') || ''; const arrival = srcD('components/Arrival.tsx') || ''; const panel = srcD('components/cascade/SettingsPanel.tsx') || '';
  const routes = /<Route path="\/privacy" element=\{<LegalPage kind="privacy" \/>\} \/>/.test(app) && /<Route path="\/terms" element=\{<LegalPage kind="terms" \/>\} \/>/.test(app);
  const consent = /t\('authConsentLead'\)/.test(arrival) && /href="#\/terms"/.test(arrival) && /href="#\/privacy"/.test(arrival);
  const settingsLinks = /href="#\/privacy"/.test(panel) && /href="#\/terms"/.test(panel) && /t\('settingsPrivacy'\)/.test(panel) && /t\('settingsTerms'\)/.test(panel);
  const deleteBox = /fetchContact\(/.test(panel) && /contactLine\(t\('settingsDeleteWriteTo'\), contact\)/.test(panel);
  ok('L7 the wiring: routes, consent line, Settings links, the delete box', routes && consent && settingsLinks && deleteBox, J({ routes, consent, settingsLinks, deleteBox }));

  const terms = srcD('store/lexicon/terms.ts') || ''; const wsettings = srcD('store/lexicon/canonical/settings.ts') || ''; const wchrome = srcD('store/lexicon/canonical/chrome.ts') || ''; const declared = srcR('docs/cleanup/c13-10c-new.txt') || '';
  const missing = NEW_KEYS.filter((k) => !new RegExp(`'${k}'`).test(terms) || !(new RegExp(`^\\s*${k}:`, 'm').test(wsettings) || new RegExp(`^\\s*${k}:`, 'm').test(wchrome)) || !new RegExp(`^${k}=`, 'm').test(declared));
  const nouns = NEW_KEYS.filter((k) => { const m = new RegExp(`^\\s*${k}:\\s*(['"\`])(.*)\\1,?\\s*$`, 'm').exec(wsettings + '\n' + wchrome); return m && /\b(page|pages|file|files|doc|docs|document|board|boards|card|cards|box|boxes|project|projects)\b/i.test(m[2]); });
  ok('L8 every new word is declared in three places and names no Write noun', missing.length === 0 && nouns.length === 0, J({ missing, nouns }));

  // L17 (Fable, Dec 4, 4:36 am): the page is DRAWN (react-dom/server on LegalPage.tsx itself); only the server's answer is stood in for
  const React = require('react'); const { renderToStaticMarkup } = require('react-dom/server');
  const pageSrc = srcD('pages/LegalPage.tsx') || '';
  const drawPage = (page, kind, contact) => {
    const out = ts.transpileModule(page, { compilerOptions: { ...TS_OPTS.compilerOptions, jsx: ts.JsxEmit.ReactJSX }, fileName: 'LegalPage.tsx' }).outputText;
    const stubs = {
      react: { ...React, useState: () => [contact, () => {}], useEffect: () => {} },
      'react/jsx-runtime': require('react/jsx-runtime'),
      '../store/deskLexicon': { useDeskLexicon: () => ({ t: (k) => k }) },
      '../store/legalText': load(textSrc, { './legalFacts': load(factsSrc), ...DOORS }),
      '../store/contact': C,
    };
    const m = { exports: {} };
    new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
    return renderToStaticMarkup(React.createElement(m.exports.LegalPage, { kind }));
  };
  const addressSuite = (page) => {
    // (Fable, Jan 1, 2027: sentence 13 says "If you write to us for help", which points at no address) the old line, verbatim:
    //> const POINTS = /address below|write to us|write to:/i;
    const POINTS = /address below|write to us at|write to:/i;
    const EXAMPLE = 'hello@example.invalid';
    const none = { privacy: drawPage(page, 'privacy', null), terms: drawPage(page, 'terms', null) };
    const withOne = drawPage(page, 'privacy', EXAMPLE);
    const pointing = Object.keys(none).filter((k) => POINTS.test(none[k]) || none[k].includes('mailto:'));
    const drawn = none.privacy.includes('Reset your password.') && none.privacy.includes('Delete your account.') && none.terms.includes('Your writing is yours');
    const said = withOne.indexOf('For anything else, write to us at the address below.');
    const link = withOne.indexOf(`href="mailto:${EXAMPLE}"`);
    return { pass: drawn && pointing.length === 0 && said > 0 && link > said, detail: J({ drawn, pointing, said: said > 0, addressBelowIt: link > said }) };
  };
  const L17 = 'L17 with no address the notice points at none; with one, "the address below" is said and the address is below it';
  let r17; try { r17 = addressSuite(pageSrc); } catch (e) { r17 = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; }
  ok(L17, r17.pass, r17.detail);
  const FILTERED = 'shownLines(s.body, contact)';
  if (!pageSrc.includes(FILTERED)) ok('ML17 (mutant) a page that shows every line whether or not there is an address: L17 turns red (LANDED)', false, 'mutation point not found');
  else { let rm; try { rm = addressSuite(pageSrc.replace(FILTERED, 's.body')); } catch (e) { rm = { pass: true }; } ok('ML17 (mutant) a page that shows every line whether or not there is an address: L17 turns red (LANDED)', rm.pass === false, J({ turnedRed: 'L17' })); }

  const mut = async (name, which, from, to, key) => {
    const base = which === 'facts' ? factsSrc : textSrc;
    if (!base.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const RM = which === 'facts' ? suite(base.replace(from, to), textSrc) : suite(factsSrc, base.replace(from, to));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  await mut('ML1 (mutant) a legal word in the text: L3 turns red (LANDED)', 'text', "'Wrizo is a place to write. This notice says", "'Wrizo is a place to write, hereinafter. This notice says", 'L3');
  await mut('ML2 (mutant) an address in the text: L4 turns red (LANDED)', 'text', "'Wrizo is a place to write. This notice says", "'Wrizo is a place to write. Write to someone@real-person.org. This notice says", 'L4');
  await mut('ML21 (mutant) the line about Read without the address: L21 turns red (LANDED)', 'text', 'Wrizo gives it your email address, that you are 18 or over', 'Wrizo gives it that you are 18 or over', 'L21');
  await mut('ML4 (mutant) the kept-days fact changed to 7: L2 turns red (LANDED)', 'facts', 'graceDays: 14', 'graceDays: 7', 'L2');
  const grown = boardSrc.replace('points: StrokePoint[];', 'points: StrokePoint[];\n  at?: number;');
  ok('ML5 (mutant) a stroke that starts keeping a new thing: L9 turns red (LANDED)', grown !== boardSrc && suite(factsSrc, textSrc, grown).L9.pass === false, J({ turnedRed: 'L9' }));
  const wider = `${migrateSrc}\nawait pool.query(\`alter table users add column if not exists favourite_pen text\`);`;
  ok('ML6 (mutant) an account that starts keeping a new thing: L10 turns red (LANDED)', suite(factsSrc, textSrc, boardSrc, wider).L10.detail.includes('favourite_pen'), J({ turnedRed: 'L10' }));
  const quiet = authSrc.replace(`res.setHeader('Clear-Site-Data', '"cache"');`, '');
  ok('ML7 (mutant) a sign-out that stops asking: L11 turns red (LANDED)', quiet !== authSrc && suite(factsSrc, textSrc, boardSrc, migrateSrc, quiet).L11.pass === false, J({ turnedRed: 'L11' }));
  const more = tablesSrc.replace("{ table: 'users', key: 'id' },", "{ table: 'users', key: 'id' },\n  { table: 'pen_pals', key: 'user_id' },");
  ok('ML8 (mutant) a new table of hers: L12 turns red (LANDED)', more !== tablesSrc && suite(factsSrc, textSrc, boardSrc, migrateSrc, authSrc, more).L12.detail.includes('pen_pals'), J({ turnedRed: 'L12' }));
  const raw = filesCoreSrc.replace('await deps.shrink(file, kind)', 'Promise.resolve({ blob: file })');
  ok('ML9 (mutant) a picture sent without being redrawn: L13 turns red (LANDED)', raw !== filesCoreSrc && suite(factsSrc, textSrc, boardSrc, migrateSrc, authSrc, tablesSrc, raw).L13.detail.includes('"redrawn":false'), J({ turnedRed: 'L13' }));
  const wide = migrateSrc.replace('unnamed_since timestamptz,', 'unnamed_since timestamptz,\n       taken_at text,');
  ok('ML10 (mutant) a file that starts keeping a new thing: L13 turns red (LANDED)', wide !== migrateSrc && suite(factsSrc, textSrc, boardSrc, wide).L13.detail.includes('"columns":false'), J({ turnedRed: 'L13' }));
  const slow = filesServerSrc.replace('export const SWEEP_AFTER_DAYS = 7;', 'export const SWEEP_AFTER_DAYS = 30;');
  ok('ML11 (mutant) a sweep that waits a month: L14 turns red (LANDED)', slow !== filesServerSrc && suite(factsSrc, textSrc, boardSrc, migrateSrc, authSrc, tablesSrc, filesCoreSrc, slow).L14.detail.includes('"days":false'), J({ turnedRed: 'L14' }));
  await mut('ML12 (mutant) a notice that leaves out the lettered words: L9 turns red (LANDED)', 'text', 'which lines you grouped, the words you letter on them, ', 'which lines you grouped, ', 'L9');
  const asIs = 'export async function redrawPhoto(file) { return { blob: file }; }';
  ok('ML13 (mutant) a phone photo handed over as it is: L15 turns red (LANDED)', suite(factsSrc, textSrc, boardSrc, migrateSrc, authSrc, tablesSrc, filesCoreSrc, filesServerSrc, asIs).L15.detail.includes('"redrawn":false'), J({ turnedRed: 'L15' }));
  await mut('ML14 (mutant) a notice that says the maker does not train: L16 turns red (LANDED)', 'text', 'do not say whether it trains its models on what we send', 'say it does not train its models on what we send', 'L16');
  await mut('ML15 (mutant) a number of days for the maker: L16 turns red (LANDED)', 'text', 'or how long it keeps it.', 'and that it deletes it within 30 days.', 'L16');
  await mut('ML16 (mutant) the maker named without its country: L16 turns red (LANDED)', 'text', 'it goes to DeepSeek, a company in China, which writes the reply.', 'it goes to DeepSeek, which writes the reply.', 'L16');
  await mut('ML19 (mutant) sentence 4 without its clause about the storage total: L19 turns red (LANDED)', 'text', ', and the storage total measures our own disk, so those are kept whole', '', 'L19');
  // the words changed here must be found in the LIVE sentence first: the Anthropic words parked in a comment beside it share most of the sentence, and a mutant of the comment proves nothing
  // PARKED (PRESETS-B, Dec 24, on TRUST's notice tip: two Studio paragraphs stand in the source now, one per door, and the mutant's first match was the one not shown). The former line, verbatim:
  //>await mut('ML20 (mutant) Studio with its maker named without its country: L20 turns red (LANDED)', 'text', 'the Pages you tick go to DeepSeek, a company in China, which reads them', 'the Pages you tick go to DeepSeek, which reads them', 'L20');
  const STUDIO_BTN = DOORS['./fileItDoor'].FILE_IT_ON ? 'File It' : 'Find Places';
  await mut('ML20 (mutant) Studio with its maker named without its country: L20 turns red (LANDED)', 'text', `${STUDIO_BTN} or What's Missing? on a Board, the Pages you tick go to DeepSeek, a company in China, which reads them`, `${STUDIO_BTN} or What's Missing? on a Board, the Pages you tick go to DeepSeek, which reads them`, 'L20');
  // ML3 on the contact reader
  if (!contactSrc.includes('return isAddress(raw) ? raw : null;')) ok('ML3 (mutant) a contact reader that returns whatever it is given is flagged (LANDED)', false, 'mutation point not found');
  else { let rm; try { rm = await contactSuite(load(contactSrc.replace('return isAddress(raw) ? raw : null;', 'return (raw as string) ?? null;'))); } catch (e) { rm = { pass: false }; } ok('ML3 (mutant) a contact reader that returns whatever it is given is flagged: L6 turns red (LANDED)', rm.pass === false, ''); }
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nLEGAL-PAGES VERIFY: PASS (${checks.length} checks)` : `\nLEGAL-PAGES VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
