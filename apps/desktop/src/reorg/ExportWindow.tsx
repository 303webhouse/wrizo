// THE EXPORT WINDOW (Fable, Dec 23; the Wrizors' export-01 to 10 and the rulings of Dec 21): a window over the app with her ways out, what goes out and how, the file's own first page, and one button.
// Nothing under it moves or unmounts: it closes to the same page, mode, caret and scroll. Its settings are the Text tab's own Page Settings (components/cascade/PagePanel.tsx PageSetupZone, the same writes), so the
// page and the file cannot disagree. The files are written by the writers the Publish sheet already uses (reorg/publishing.ts); the ticks of what goes out are that sheet's (publishPick.ts). Machina first.
// Its parts: ExportSettings.tsx (the middle column), ExportBefore.tsx, ExportMakes.tsx (It Makes), exportArt.tsx (the pictures), exportDoor.ts (the ways in).
import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type KeyboardEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe } from '../store/persistence';
import { getPageBreaks, subscribePageBreaks } from '../store/pageBreaks';
import { getWriteQuiet } from '../flux3/jackIn';
import { fillPictures } from '../store/figureArt';
import { chosenParts, paperGuide, publicationText, sheetful } from './publishingText';
import { homeOf, readPublication, publicationSignature, publicationPlan, publicationAttach, publicationPages, publicationPrint, publicationFacts, unattachedPlanRows, planAgainstParts, downloadWord, wordWillAsk, downloadProsePdf, downloadEpub, downloadPublication, copyPublication, commentsOf, type PubDoc } from './publishing';
import { attachedOf, includePlanOf, menuTypeOf } from './docSettings';
import type { PageType } from './pageTypes';
import { presetOfNames } from './sectionAsks';
import { askForTitle, titleKind } from './titleFacts';
import { attachedNow, closePick, includePlanNow, openPick, picking, pickOff, setPickOff, useAttached, useIncludePlan, usePickOff } from './publishPick';
import { exportMemoryOf, keepExport, keptOf, rememberExport, fileNameBase, type WayOut } from './exportMemory';
import { beforeExport, stayHome } from './beforeExportRules';
import { ExportSettings, type Panel } from './ExportSettings';
import { dresses, formatted, formattedRun, headName, isFormatted, isLone, sheetAs, sheetHtml, sheetStyle, withByline, withHeads, type DocFormat } from './docFormat';
import { isBook } from '../store/proseDoc';
import { paperOf } from '../store/pageGeometry';
import { countDoc } from './countDoc';
import { downloadSubmission, frontMatter, staysBehind, submissionFacts, submissionParts, submissionPrint, submissionSheets } from './submissionOut';
import { PrintWith } from './printPages';
import { changesFacts, changesPreview, keptDoc } from './changesOut';
import type { SubmissionFace } from '../store/submissionFacts';
import { ExportBefore, useLeftOut } from './ExportBefore';
import { heldOf } from './leftOut';
import { projectWithPages } from './publishProject';
import { fromWorld } from './exportWorld';
import { toWorldSection } from './worldDoor';
import { ExportMakes } from './ExportMakes';
import { CopyIcon, DownIcon, type ProseKind } from './exportArt';
import { BookPages, CoverSheet, ExportCard, ExportHead, MAKES_ID, PdfSheet, ScopeSwitch, WordSpread, bookViews, pagesSaid, stays, wearPicked, hasWorldFor, renameToTyped, tabRound, useHeldFocus, useRestPlate, heldUpright } from './exportShell';
import type { PdfPage } from '../store/prosePdf';
import type { DeskTermId } from '../store/lexicon/terms';
import { ExportDrawingNote } from './ExportDrawingNote';
import { authorOf, type BookPicks, type Cover } from './bookCover';
import { keepCover, keptCover } from './keptCover';
import { jpegUrl } from '../store/figureOut';
import { withInk } from './publishInk';

const ExportWorldPack = lazy(() => import('./ExportWorldPack'));   // her world's side of the window: loaded when she asks for it
const ExportProject = lazy(() => import('./ExportProject'));   // every Page of her Project as one file: loaded when she asks for it
type Way = ProseKind;
export const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'docx', ext: '.docx', name: 'exportWord', for: 'exportWordFor', go: 'exportGoDocx' },
  { id: 'pdf', ext: '.pdf', name: 'exportPdf', for: 'exportPdfFor', go: 'exportGoPdf' },
  { id: 'html', ext: '.html', name: 'exportWeb', for: 'exportWebFor', go: 'exportGoHtml' },
  { id: 'epub', ext: '.epub', name: 'exportEpub', for: 'exportEpubFor', go: 'exportGoEpub' },
  { id: 'md', ext: '.md', name: 'exportMd', for: 'exportMdFor', go: 'exportGoMd' },
  { id: 'txt', ext: '.txt', name: 'exportTxt', for: 'exportTxtFor', go: 'exportGoTxt' },
];
const isWay = (v: WayOut | undefined): v is Way => WAYS.some((w) => w.id === v);
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const stop = (e: SyntheticEvent) => e.stopPropagation();
const SHEETFUL = 6000;   // characters: more than one drawn sheet ever shows

export function ExportWindow({ entryId, onClose, thisProject, openId, fromPublish }: { entryId: string; onClose: () => void; thisProject?: boolean; openId?: string; fromPublish?: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const sig = useSyncExternalStore(subscribe, () => publicationSignature(entryId));
  const [wrote, bump] = useReducer((n: number) => n + 1, 0);   // a setting or the name changed here
  const read = useMemo(() => readPublication(entryId), [entryId, sig, wrote]);   // eslint-disable-line react-hooks/exhaustive-deps
  // THE WHOLE DOCUMENT AS SHE SETS IT (reorg/docFormat.ts), laid over the Page as it was read. Her picks stay with the Page (Nick, Dec 26, 2:41 am; exportMemory.ts) and stand here again the next time
  const [format, setFormat] = useState<DocFormat>(() => keptOf(entryId).picks);
  const off = usePickOff(entryId);
  const plan = useIncludePlan(entryId);
  const breaks = useSyncExternalStore(subscribePageBreaks, getPageBreaks);   // the count at the page's foot, which is the Word file's
  const attached = useAttached(entryId);
  const unattached = useSyncExternalStore(subscribe, () => unattachedPlanRows(entryId));
  const [way, setWay] = useState<Way>(() => { const last = exportMemoryOf(entryId).last; return isWay(last) ? last : 'docx'; });
  const [name, setName] = useState(() => exportMemoryOf(entryId).name ?? '');
  // (her name and address for a submission, and her book's author, stand up here: a printed book's running heads are filled from them)
  const [mine, setMine] = useState<{ face: SubmissionFace; name: string; contact: string }>({ face: 'times', name: '', contact: '' });
  const [authorSaid, setAuthorSaid] = useState<string | null>(() => keptOf(entryId).author);
  const author = authorSaid ?? authorOf(read ? read.parts.filter((p) => !off.has(p.id)) : [], mine.name), bookName = read ? headName(read) : '';
  // what she picked, as the writers take it: a printed book's running heads laid in (reorg/docFormat.ts)
  const headed = useMemo(() => withByline(withHeads(format, author, bookName), author), [format, author, bookName]);
  // (To Read Aloud is Word's, the PDF's and Print's: a web page and an e-book are read on a screen)
  const setFor = (w: Way): PubDoc | null => (read && dresses(w) ? formatted(read, w === 'docx' || w === 'pdf' ? headed : { ...headed, aloud: undefined }) : read);
  const doc = useMemo(() => setFor(way), [read, way, headed]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [applyAll, setApplyAll] = useState(false);
  const [withHers, setWithHers] = useState(() => exportMemoryOf(entryId).comments === true);   // her Comments go with a Word file: off until she turns it on
  const [choosing, setChoosing] = useState(false);
  const [closed, setClosed] = useState<ReadonlySet<string>>(() => new Set(heldUpright() ? ['whole', 'page', 'way'] : []));   // folds she shut: this window's alone
  const [panel, setPanel] = useState<Panel>(null);
  const [planList, setPlanList] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const gate = useLeftOut();   // (a file held back for a Section that gave it no words: ExportBefore.tsx)
  const [copied, setCopied] = useState<'text' | 'formatted' | null>(null);
  const [pages, setPages] = useState<PdfPage[] | null>(null);
  const [book, setBook] = useState('');   // the e-book's own first chapter, as the file lays it (reorg/publishEpub.ts)
  const [laid, setLaid] = useState(0);
  const [at, setAt] = useState(0);
  // As a Submission: off each time the window opens, and her name and address are for this file alone, never kept
  const [submit, setSubmit] = useState(false);
  const [sheets, setSheets] = useState<PdfPage[] | null>(null);
  // HER BOOK'S COVER AND AUTHOR (Fable, Dec 26; reorg/bookCover.ts): This Page's and This Project's alike, and kept with the document: the author she types, and the picture as her Pages' own are (reorg/keptCover.ts)
  const [cover, setCover] = useState<Cover | null>(null);
  const coverTurn = useRef(0);   // her picks of a cover: the kept one, read back late, never stands over a newer pick
  const coverComing = useRef<Promise<Cover | null> | null>(null);
  useEffect(() => { void (coverComing.current = keptCover(entryId)).then((c) => { if (c && coverTurn.current === 0) setCover(c); }); }, [entryId]);
  const coverNow = async () => cover ?? (coverTurn.current === 0 ? coverComing.current : null);   // a file asked for before the kept one is back waits for it
  const takeCover = (c: Cover | null) => { const turn = ++coverTurn.current; setCover(c); void keepCover(entryId, c, () => coverTurn.current === turn); };
  const asCover = (c: Cover | null): Cover | null => c && { ...c, first: format.coverFirst };   // her tick "Cover First" goes to the PDF's writer with the picture
  // This Project shows This Page's cover until she picks there; what she picks or takes off there goes with the window and is never kept with the Page (Fable, Dec 26, 4:03 am)
  const [projectCover, setProjectCover] = useState<Cover | null | undefined>(undefined);
  // both are written a moment after the last pick, and as the window shuts or the app is left
  const picks = useRef({ format, authorSaid }); picks.current = { format, authorSaid };
  const keepPicks = useRef(() => { keepExport(entryId, { picks: picks.current.format, author: picks.current.authorSaid }); });
  useEffect(() => { const later = window.setTimeout(keepPicks.current, 500); return () => window.clearTimeout(later); }, [format, authorSaid]);
  useEffect(() => { const keep = keepPicks.current; window.addEventListener('pagehide', keep, true); return () => { window.removeEventListener('pagehide', keep, true); keep(); }; }, []);
  const coverUrl = useMemo(() => (cover ? jpegUrl(cover.jpeg) : ''), [cover]);
  // With Changes Shown (the Wrizors' picture 4): off each time the window opens, off again when she leaves Word, never remembered
  const [showing, setShowing] = useState(false);
  const drawn = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  // her world, where this Page's Project has one (next-wave brief, section 4)
  const [inWorld, setInWorld] = useState(false);
  const worldProject = useMemo(() => hasWorldFor(entryId, { timeline: t('guideProjBoardTimeline'), untitled: t('reorgUntitled'), event: t('eventKind') }), [entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const worldKeys = useRef<((key: string, tag: string) => boolean) | null>(null);
  // THIS PROJECT (Fable, Dec 25): offered where her Project holds another Page besides this one
  const [inProject, setInProject] = useState(!!thisProject);
  const project = useMemo(() => projectWithPages(entryId), [entryId]);
  const projectKeys = useRef<((key: string, tag: string) => boolean) | null>(null);
  const tick = useRef<HTMLButtonElement>(null);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const mine = !picking(entryId);   // opened over the Publish sheet, her ticks there are these ticks
    if (mine) openPick(entryId, includePlanOf(entryId), attachedOf(entryId), homeOf(entryId));
    return () => { window.clearTimeout(copiedTimer.current); if (mine) closePick(entryId); };
  }, [entryId]);
  useHeldFocus(ref, entryId);
  const { rest, plate, restOn, unrest } = useRestPlate(ref, way);

  const many = !!doc && doc.parts.length > 1;
  const chosen = doc ? doc.parts.filter((p) => !off.has(p.id)) : [];
  const none = many && chosen.length === 0;
  const ids = many ? chosen.map((p) => p.id) : null;
  const short = !!doc && chosen.length < doc.parts.length;   // one stays home, by her tick or because it has nothing in it
  const offKey = [...off].join(' '), attachKey = [...attached].join(' ');
  const hers = useMemo(() => (doc ? commentsOf(entryId, doc, off, attached) : { any: false, going: 0 }), [entryId, doc, offKey, attachKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  // what Before You Export reads, worked out once for what is drawn: a list that builds itself and her world are a real search of her words
  const facts = useMemo(() => publicationFacts(entryId), [entryId, doc]);   // eslint-disable-line react-hooks/exhaustive-deps
  const home = useMemo(() => new Set(stayHome(facts)), [facts]);   // the Sections with nothing in them: unticked as the window opens, and said so
  const thinned = short || home.size > 0;   // the count at the page's foot leaves out what stays home (reorg/footHome.ts): with any such Section the file's pages are laid here
  const world = useMemo(() => (doc ? fromWorld(chosen.map((p) => p.id)) : null), [doc, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  const asks = useMemo(() => way === 'docx' && !!doc && wordWillAsk(doc, ids), [way, doc, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  const manu = useMemo(() => (read ? submissionFacts(entryId, read, ids) : null), [entryId, read, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  const submitting = submit && !!manu?.offered && (way === 'docx' || way === 'pdf');
  // NOTHING GIVES THE FILE A TITLE (reorg/titleFacts.ts): said once, where a file would be headed by one, and the press goes to the field that names the Page
  const kindsSaid = useMemo(() => (read ? { preset: presetOfNames(read.parts.map((p) => p.name), menuTypeOf(entryId) as PageType | null), type: menuTypeOf(entryId), guide: !!paperGuide(chosenParts(read.parts, ids)) } : null), [entryId, read, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  const nameless = !!manu && !manu.title && !name.trim();   // (a manuscript with no title of hers is headed "Untitled")
  const noTitle = !!read && !none && !!kindsSaid && (submitting ? nameless && askForTitle('unnamed', kindsSaid) : dresses(way) && format.titleAt !== 'none' && askForTitle(titleKind(read, ids), kindsSaid));
  const changes = useMemo(() => (doc ? changesFacts(doc, off) : { any: false, going: 0 }), [doc, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  const shows = showing && changes.any && way === 'docx' && !submitting;
  const planNow = () => (includePlanNow(entryId) ? publicationPlan(entryId, t('reorgBackPlan'), t('reorgUntitled')) : null);
  const attachNow = () => publicationAttach(entryId, t('drawerLinks'), t('reorgUntitled'), attachedNow(entryId));
  // below planNow: this runs while the window is being drawn, and a name read before its line throws then
  const marked = useMemo(() => {
    const was = shows && doc ? keptDoc(entryId, doc) : null, kept = was && formatted(was, headed);   // her words as kept are set as hers are, or a paragraph's own line shows as a change
    return kept && doc ? changesPreview(doc, kept, off, planNow(), SHEETFUL) : '';
  }, [shows, doc, offKey, plan]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the PDF's own pages, her cover first where she chose one, laid again when what goes out or how changes (never on a key on her page: the window covers it)
  useEffect(() => {
    let live = true;
    if (way !== 'pdf' || !doc || none) { setPages(null); return undefined; }
    const off2 = pickOff(entryId);
    void publicationPages(doc, doc.parts.length > 1 ? doc.parts.filter((p) => !off2.has(p.id)).map((p) => p.id) : null, planNow(), attachNow(), asCover(cover))
      .then((p) => { if (live) { const next = Array.isArray(p) ? p : null; setPages(next); setAt((n) => stays(n, next, isBook(format.setup?.stock))); } });   // (she stays on her page: a new way starts at the first, in choose)
    return () => { live = false; };
  }, [way, doc, offKey, plan, attachKey, none, cover, format.coverFirst]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Word's pages once she has set the file otherwise than her Pages, or where not every Section goes: the count at the page's foot no longer says them, so they are laid (reorg/countDoc.ts).
  // Laid too where no count stands at the foot (no writing surface is up: her Title Page, an Index), so the window says as many pages there as the file has
  const footCounts = breaks.version > 0 && breaks.id === entryId;
  useEffect(() => {
    let live = true;
    if (way !== 'docx' || !read || none || (!format.aloud && !isFormatted(format) && !thinned && footCounts)) { setLaid(0); return undefined; }
    const later = window.setTimeout(() => { void countDoc(entryId, ids ?? read.parts.map((p) => p.id), () => !live, (parts) => formattedRun(parts, headed, read.book ?? 0, isLone(read))).then((c) => { if (live && c) setLaid(c.paged.total); }); }, 120);
    return () => { live = false; window.clearTimeout(later); };
  }, [way, read, headed, offKey, none, footCounts]);   // eslint-disable-line react-hooks/exhaustive-deps

  // HER DRAWING IN THE PICTURES OF WORD, THE WEB PAGE AND THE E-BOOK (Fable, Dec 25, 11:45): her work with each mark as a picture after its paragraph, measured and drawn once the way is chosen
  const [drawnOn, setDrawnOn] = useState<{ from: PubDoc; made: PubDoc } | null>(null);
  useEffect(() => {
    let live = true;
    if (!doc || none || submitting || (way !== 'docx' && way !== 'html' && way !== 'epub')) return undefined;
    void withInk(doc, ids, true).then((made) => { if (live && made !== doc) setDrawnOn({ from: doc, made }); }, () => {});
    return () => { live = false; };
  }, [way, doc, offKey, submitting, none]);   // eslint-disable-line react-hooks/exhaustive-deps
  const seen = drawnOn && drawnOn.from === doc && !submitting ? drawnOn.made : doc;

  // the e-book's beginning is its own first chapter, laid by the writer of the file (loaded when she chooses it)
  useEffect(() => {
    let live = true;
    if (way !== 'epub' || !doc || none) { setBook(''); return undefined; }
    const off2 = pickOff(entryId);
    const shown_ = seen ?? doc;
    void import('./publishEpub').then((m) => m.epubOpening(shown_, shown_.parts.length > 1 ? shown_.parts.filter((p) => !off2.has(p.id)).map((p) => p.id) : null, planNow()))
      .then((html) => { if (live) setBook(html); }, () => { if (live) setBook(''); });
    return () => { live = false; };
  }, [way, seen, offKey, plan, none]);   // eslint-disable-line react-hooks/exhaustive-deps

  // the other four ways show the file's own beginning, by the writer the file is made by (Word takes the web page's words, laid the same): its title, the Plan if it goes, her ticked Sections from the first until the sheet is full (publishingText.ts sheetful). Cut after a sheetful, so a long Section draws no more than that.
  const opens = useMemo(() => {
    if (!doc || way === 'pdf' || way === 'epub') return '';
    const off2 = pickOff(entryId);
    // as the whole file makes them: a list that builds itself lists what goes out with it, so it is built here from all of that, never from the few on the sheet (which lists nothing of the rest)
    const web = way === 'docx' || way === 'html';
    const all = chosenParts((seen ?? doc).parts, (seen ?? doc).parts.filter((p) => !off2.has(p.id)).map((p) => p.id));
    // (her Map and her Family Tree write nothing where words alone go: the beginning shown there is of the Sections that do)
    const few = sheetful(web ? all : all.filter((p) => !p.pictured && !(p.bare && !p[way === 'txt' ? 'txt' : 'md'].trim())), web ? 'html' : way, SHEETFUL);
    const text = publicationText(doc.title, few, web ? 'html' : way, null, planNow()).content;
    if (!web) return text.slice(0, SHEETFUL);
    // a picture's own letters are not words on the sheet: the cut is measured without them, or one drawing ends the sheetful
    const held: string[] = [], light = text.replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, (u) => `wz-held:${held.push(u) - 1};`);
    const end = light.indexOf('</p>', SHEETFUL);
    return (end < 0 ? light : light.slice(0, end + 4)).replace(/wz-held:(\d+);/g, (_m, i: string) => held[Number(i)]);
  }, [way, doc, seen, offKey, plan]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fillPictures(ref.current); wearPicked(opens); }, [opens]);   // the pictures in the beginning shown
  useEffect(() => { wearPicked(book); }, [book]);

  // the manuscript's pages, set again when what goes out or what she told the window changes: at once the first time, then when her typing in the window pauses
  useEffect(() => {
    let live = true;
    if (!submitting || !doc || !manu || none) { setSheets(null); drawn.current = false; return undefined; }
    const later = window.setTimeout(() => {
      void submissionSheets(read!, ids, manu, { ...mine, typed: name.trim() }).then((p) => { if (live) { drawn.current = true; setSheets(p); setAt((n) => Math.min(n, Math.max(0, (p?.length ?? 1) - 1))); } });
    }, drawn.current ? 200 : 0);
    return () => { live = false; window.clearTimeout(later); };
  }, [submitting, read, offKey, mine, name, none]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!doc) return null;
  // nothing of hers is ticked that a manuscript can hold (her Title Page alone, say)
  const hollow = submitting && !none && submissionParts(doc, ids).length === 0;
  const shown = submitting ? sheets : way === 'pdf' ? pages : null;
  // a printed book's size (Fable, Dec 26): its pages are shown as the book opens, two side by side
  const asBook = !submitting && (way === 'pdf' || way === 'docx') && isBook(format.setup?.stock);
  const views = asBook && shown?.length ? bookViews(shown) : null, view = views?.[Math.min(at, views.length - 1)], steps = views?.length ?? shown?.length ?? 0;
  const before = beforeExport(facts, off, attached.size, unattached);
  const words = chosen.reduce((n, p) => n + (submitting && staysBehind(p) ? 0 : p.words), 0);   // (As a Submission: what goes)
  // NO FILE WITHOUT HER WORDS (reorg/leftOut.ts): the ticked Sections with words are held against what a way out is about to write. Anything that changes the file asks again
  // (a submission's own rule is no loss: what it leaves behind is said quietly, and only what it takes is held to account)
  const heldNow = () => heldOf(submitting ? chosen.filter((p) => !staysBehind(p)) : chosen, t('reorgUntitled'));
  const behind = submitting ? heldOf(chosen.filter(staysBehind), t('reorgUntitled')) : [];
  const behindFront = behind.every((h) => chosen.some((p) => p.id === h.id && frontMatter(p)));   // (its own title page is the reason for front matter alone)
  const writing = (w: Way) => [w, offKey, attachKey, submit, withHers, showing, !!plan, JSON.stringify(format)].join('|');
  const held = gate.told(writing(way));
  const own = doc.name.trim();
  const typed = name.trim();
  const picked = WAYS.find((w) => w.id === way)!;
  // the head's page count: the PDF's own pages; for Word the count at the page's foot, or the laid one where her file differs from her Pages or no count stands there; nothing where the Plan or an asset is added
  const front = shown?.[0]?.cover ? 1 : 0;   // her cover is no page of the writing: neither the head nor the arrows count it
  const count = submitting || way === 'pdf' ? Math.max(0, (shown?.length ?? 0) - front) : way === 'docx' && !shows && !plan && !attached.size ? (format.aloud || isFormatted(format) || thinned || !footCounts ? laid : breaks.total) : 0;

  const choose = (w: Way) => {
    unrest();
    setWay(w);
    setSaid(null);
    setAt(0);
    if (w !== 'docx') setShowing(false);
    if (panel && w !== 'pdf' && w !== 'docx') setPanel(null);
  };
  const run = async (w: Way) => {
    if (before.blocked) return;
    const named = typed ? fileNameBase(typed, own, typed) : undefined, out = setFor(w)!;   // (a quick press chooses and exports in one: the file is set for the way pressed)
    const g = gate.gate(writing(w), w, heldNow);
    let done: boolean | { missing: string[] };
    if (submit && manu?.offered && (w === 'docx' || w === 'pdf')) {
      const r = await downloadSubmission(read!, ids, manu, { ...mine, typed }, w, named, g.leaves);
      done = typeof r === 'string' ? r === 'ok' : r;
    } else if (w === 'docx') {
      // with her Comments the Parts are read once more, their ends written into a copy of the words (store/commentAnchors.ts)
      const said: string[] = [], read2 = withHers ? readPublication(entryId, said) : null, hersIn = read2 && formatted(read2, headed);
      const read3 = showing && changes.any ? keptDoc(entryId, hersIn ?? out) : null, was = read3 && formatted(read3, headed);
      done = await downloadWord(hersIn ?? out, ids, planNow(), hersIn ? publicationAttach(entryId, t('drawerLinks'), t('reorgUntitled'), attachedNow(entryId), said) : attachNow(), named, was, (parts) => formattedRun(parts, headed, read?.book ?? 0, !!read && isLone(read)), g.leaves);
    }
    else if (w === 'pdf') { const r = await downloadProsePdf(out, ids, planNow(), attachNow(), named, asCover(await coverNow()), g.leaves); done = typeof r === 'string' ? r === 'ok' : r; }
    else if (w === 'epub') done = await downloadEpub(out, ids, planNow(), attachNow(), named, typed || own || t('reorgUntitled'), { cover: await coverNow(), author: authorSaid ?? authorOf(chosen, mine.name) }, g.leaves);   // the book's title is the file's Name
    else done = await downloadPublication(out, w, ids, planNow(), attachNow(), named, g.leaves);
    if (g.stopped) { setSaid(null); return; }
    if (typeof done === 'object') { setSaid(t('publishPdfMissing').replace('{letters}', () => (done as { missing: string[] }).missing.slice(0, 12).join(' '))); return; }
    if (done) rememberExport(entryId, { last: w }, own);
    setSaid(t(done ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
  };
  // Print: the PDF way's own pages (the manuscript's, where it is on), built as the download builds them
  const printed = async (): Promise<PdfPage[] | null> => {
    setSaid(null);
    const r = submit && manu?.offered ? await submissionPrint(read!, ids, manu, { ...mine, typed }) : await publicationPrint(doc, ids, planNow(), attachNow(), asCover(await coverNow()));
    if (r && 'pages' in r) return gate.gate(writing(way), 'print', heldNow).leaves({ sheets: r.pages }) ? r.pages : null;
    const missing = r && 'missing' in r ? r.missing : null;
    setSaid(missing ? t('publishPdfMissing').replace('{letters}', () => missing.slice(0, 12).join(' ')) : t('exportPrintFailed'));
    return null;
  };
  // nothing ticked: a press that would export goes to the fix instead
  const toFix = () => { requestAnimationFrame(() => tick.current?.focus()); };
  const quick = (w: Way) => { choose(w); if (before.blocked) { toFix(); return; } void run(w); };
  const copy = async (kind: 'text' | 'formatted') => {
    if (before.blocked) { toFix(); return; }
    const had = document.activeElement as HTMLElement | null;
    const g = gate.gate(writing(way), `copy-${kind}`, heldNow), ok = await copyPublication(doc, kind, ids, planNow(), attachNow(), g.leaves);
    // the clipboard's old way takes the focus out to a box of its own: it comes back to what she pressed, so the window's keys still work
    if (had && had.isConnected && document.activeElement !== had) had.focus({ preventScroll: true });
    if (g.stopped) { setSaid(null); setCopied(null); return; }
    setSaid(t(ok ? 'exportCopied' : 'exportCopyFailed'));
    window.clearTimeout(copiedTimer.current);
    setCopied(ok ? kind : null);
    if (ok) copiedTimer.current = window.setTimeout(() => setCopied(null), 1600);
  };
  const keepName = () => { rememberExport(entryId, { name }, own); };
  // "Rename the Page to This": the one place the typed name becomes the Page's (a made Doc's set title; a lone Page's own name)
  const rename = () => {
    if (!typed || !renameToTyped(entryId, typed)) return;
    rememberExport(entryId, { name: null }, typed);
    setName('');
    bump();
    ref.current?.focus({ preventScroll: true });
  };
  const toggleFold = (id: string) => setClosed((c) => { const next = new Set(c); if (!next.delete(id)) next.add(id); return next; });
  const openFold = (id: string) => setClosed((c) => { const next = new Set(c); next.delete(id); return next; });
  const focusSoon = (sel: string) => requestAnimationFrame(() => requestAnimationFrame(() => { const el = ref.current?.querySelector<HTMLElement>(sel); if (!el) return; el.scrollIntoView({ block: 'nearest' }); el.focus({ preventScroll: true }); }));
  // a line of Before You Export goes to the thing it counts
  const onPlan = () => {
    // Free Write and Sprint keep the drawer shut (components/Tutor.tsx): there the rows are named here instead
    if (getWriteQuiet()) { setPlanList((v) => !v); return; }
    onClose();
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('wz-show-plan')), 0);
  };
  const onPart = (id: string) => { setPanel(null); openFold('out'); focusSoon(`[data-export-part="${id}"] input`); };
  // her world's line goes to the Section, its own tools up (worldDoor.ts); the window closes behind her
  const onWorld = (id: string) => { toWorldSection(id, openId ?? entryId, navigate); onClose(); };
  const onSources = () => { setPanel(null); openFold('out'); setChoosing(true); focusSoon('.reorg-attach input'); };
  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const typing = tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text' || tag === 'TEXTAREA';
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (panel) { setPanel(null); ref.current?.focus({ preventScroll: true }); } else onClose(); return; }
    e.stopPropagation();
    if (e.key === 'Tab') { tabRound(e, ref.current); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (inProject) { if (projectKeys.current?.(e.key, tag)) e.preventDefault(); return; }
    if (inWorld) { if (worldKeys.current?.(e.key, tag)) e.preventDefault(); return; }
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= WAYS.length) { e.preventDefault(); choose(WAYS[Number(e.key) - 1].id); }
    else if (e.key === 'Enter' && tag !== 'BUTTON') { e.preventDefault(); void run(way); }
  };
  const first = chosen[0] ?? doc.parts[0];
  const bookPicks: BookPicks = { cover, now: coverNow, pickCover: (c) => { takeCover(c); setAt(0); setSaid(null); }, said: authorSaid, say: (v) => { setAuthorSaid(v); setSaid(null); }, submitted: mine.name };
  const projectPicks: BookPicks = { ...bookPicks, pickCover: setProjectCover, ...(projectCover === undefined ? {} : { cover: projectCover, now: undefined }) };
  const coverShows = way === 'epub' && !!cover && !none && !hollow;   // the e-book's first screen, and its beginning behind it
  const scope = worldProject || project ? (
    <ScopeSwitch world={inWorld} noWorld={!worldProject} onPick={(w) => { setInWorld(w); setInProject(false); setPanel(null); unrest(); }}
      project={project ? { on: inProject, pick: () => { setInProject(true); setInWorld(false); setPanel(null); unrest(); } } : undefined} />
  ) : undefined;

  if (inProject && project) {
    return createPortal(
      <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
        <div ref={ref} className="wz-export" data-export-window="" data-scope="project" role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
          <Suspense fallback={null}><ExportProject drawerId={project} way0={way} keysRef={projectKeys} winRef={ref} scope={scope} onClose={onClose} book={projectPicks} /></Suspense>
        </div>
      </div>,
      document.body,
    );
  }

  if (inWorld && worldProject) {
    return createPortal(
      <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
        <div ref={ref} className="wz-export" data-export-window="" data-scope="world" role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
          <Suspense fallback={null}><ExportWorldPack drawerId={worldProject} keysRef={worldKeys} winRef={ref} scope={scope} onClose={onClose} /></Suspense>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div ref={ref} className="wz-export" data-export-window="" data-way={way} role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
        <ExportHead name={own || t('reorgUntitled')} sum={fill(t(count === 1 ? 'exportPageWords' : count ? 'exportPagesWords' : 'exportWords'), { p: count, w: words.toLocaleString('en-US') })} keys={fill(t('exportKeysN'), { n: WAYS.length })} onClose={onClose} scope={scope} />
        {fromPublish && <p className="wz-export-first" data-export-first="">{t('publishNothingPosted')}</p>}
        <div className="wz-export-cols">
          <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
            <h3>{t('exportWaysOut')}</h3>
            <div className="wz-export-cards wz-export-cards--page">
              {WAYS.map((w, i) => (
                <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={rest?.way === w.id} name={<>{t(w.name)} <i>{w.ext}</i></>} line={t(w.for)}
                  quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => quick(w.id)} restOn={(card, delay) => restOn(w.id, card, delay)} unrest={unrest} />
              ))}
              <div className="wz-export-copies">
                <button type="button" className="wz-export-btn" data-export-copy="text" onClick={() => { void copy('text'); }}><CopyIcon />{t(copied === 'text' ? 'exportCopied' : 'exportCopyText')}</button>
                <button type="button" className="wz-export-btn" data-export-copy="formatted" onClick={() => { void copy('formatted'); }}><CopyIcon />{t(copied === 'formatted' ? 'exportCopied' : 'exportCopyFormatted')}</button>
              </div>
            </div>
          </section>
          <section className="wz-export-how" data-drawn="">
            <ExportSettings entryId={entryId} doc={doc} way={way} off={off} home={home} plan={plan} attached={attached.size} comments={{ ...hers, on: withHers, pick: (v) => { setWithHers(v); rememberExport(entryId, { comments: v }); setSaid(null); } }} changes={{ ...changes, on: showing, pick: (v) => { setShowing(v); setSaid(null); } }} choosing={choosing} setChoosing={setChoosing}
              read={read!} format={format} onFormat={(next) => { setFormat(next); setSaid(null); if (next.coverFirst !== format.coverFirst) setAt(0); }} book={bookPicks} applyAll={applyAll} setApplyAll={setApplyAll} closed={closed} toggleFold={toggleFold} panel={panel} setPanel={setPanel} onWrote={() => { setSaid(null); bump(); }}
              sub={{
                offered: !!manu?.offered, on: submit, pick: (on) => { setSubmit(on); setSaid(null); setAt(0); },
                face: mine.face, pickFace: (face) => { setMine((m) => ({ ...m, face })); setSaid(null); },
                asks: manu?.asks ?? { name: false, contact: false },
                name: mine.name, setName: (v) => { setMine((m) => ({ ...m, name: v })); setSaid(null); },
                contact: mine.contact, setContact: (v) => { setMine((m) => ({ ...m, contact: v })); setSaid(null); },
                scenes: !!manu && !manu.book && submissionParts(doc, ids).length > 1,
                untitled: nameless,
              }} />
          </section>
          <section className="wz-export-see">
            {/* a link in the file's own words shows where it goes in the file; pressed here it must not take the window's page anywhere */}
            <div className="wz-export-preview" data-export-preview="" data-submission={submitting ? '' : undefined} onClickCapture={(e) => { if ((e.target as HTMLElement).closest('a')) e.preventDefault(); }}>
              {none || hollow ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{t('exportNothingPreview')}</p></div> : (
                <>
                  {view ? <BookPages sides={view} /> : shown?.[at] && <PdfSheet page={shown[at]} />}
                  {asBook && way === 'docx' && first && <WordSpread box={paperOf({ stock: format.setup?.stock })} data-export-marked={marked ? '' : undefined} {...sheetAs(format)} style={{ ...sheetStyle(first, laid), fontFamily: first.face ? `'${first.face}', serif` : "'Times New Roman', Times, serif" }} html={sheetHtml(marked || opens, 1)} />}
                  {!submitting && !asBook && (way === 'docx' || way === 'html') && first && (
                    <div className="wz-export-sheet wz-export-word" data-export-sheet={way} data-export-marked={marked ? '' : undefined} data-paper={way === 'docx' && paperGuide(chosen) ? '' : undefined} {...(way === 'docx' ? sheetAs(format) : {})} style={{ ...(way === 'docx' ? sheetStyle(first) : {}), fontFamily: way === 'html' ? "Georgia, 'Times New Roman', serif" : first.face ? `'${first.face}', serif` : "'Times New Roman', Times, serif" }}
                      dangerouslySetInnerHTML={{ __html: sheetHtml(marked || opens) }} />
                  )}
                  {coverShows && at === 0 && <CoverSheet url={coverUrl} />}
                  {way === 'epub' && !(coverShows && at === 0) && <div className="wz-export-sheet wz-export-word wz-export-book" data-export-sheet="epub" dangerouslySetInnerHTML={{ __html: sheetHtml(book) }} />}
                  {(way === 'md' || way === 'txt') && <pre className="wz-export-sheet wz-export-word wz-export-plain" data-export-sheet={way}>{opens}</pre>}
                </>
              )}
            </div>
            {coverShows && (
              <div className="wz-export-pager" data-export-pager="">
                <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt(0)}>‹</button>
                <span>{at === 0 ? t('exportCover') : fill(t('exportComicPage'), { n: 1 })}</span>
                <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt(1)}>›</button>
              </div>
            )}
            {/* Word's picture is its first page: said so, or a hurried writer thinks the rest is lost (Fable, Dec 26). With the Plan or an asset added no count is known: "Page 1" alone */}
            {way === 'docx' && !submitting && !none && !!first && count !== 1 && (
              <div className="wz-export-pager" data-export-first-page=""><span>{count > 1 ? fill(t('exportPageOf'), { n: 1, m: count }) : fill(t('exportComicPage'), { n: 1 })}</span></div>
            )}
            {shown && !none && !hollow && (
              <div className="wz-export-pager" data-export-pager="">
                <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
                <span>{view ? pagesSaid(t, view, shown) : shown[at]?.cover ? t('exportCover') : fill(t('exportPageOf'), { n: at + 1 - front, m: shown.length - front })}</span>
                <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(steps - 1, n + 1))}>›</button>
              </div>
            )}
            {asks && !submitting && !none && !before.blocked && <p className="wz-export-note" data-export-asks="">{t('exportIndexAsks')}</p>}
            {!none && !before.blocked && (way === 'md' || way === 'txt' || submitting) && <ExportDrawingNote ids={chosen.map((p) => p.id)} />}
            <ExportBefore r={before} many={many} rows={planList ? planAgainstParts(entryId).bare.map((r) => r.title || t('reorgUntitled')) : null} world={world} left={held} behind={behind} behindFront={behindFront} noTitle={noTitle ? () => { setPanel(null); openFold(submitting ? 'out' : 'whole'); focusSoon('[data-export-title-name]'); } : undefined} onLeft={many ? onPart : undefined} onPlan={onPlan} onPart={onPart} onSources={onSources} onWorld={onWorld} />
            {!before.blocked && (
              <label className="wz-export-file">
                <span>{t('exportName')}</span>
                <span className="wz-export-filename">
                  <input type="text" data-export-name="" value={name} placeholder={own || t('reorgUntitled')} size={Math.max(4, (name || own || t('reorgUntitled')).length)} onChange={(e) => setName(e.target.value)} onBlur={keepName} />
                  <i>{picked.ext}</i>
                </span>
              </label>
            )}
            {!before.blocked && typed && typed !== own && (
              <button type="button" className="wz-export-btn wz-export-rename" data-export-rename="" onClick={rename}>{t('exportRename')}</button>
            )}
            {before.blocked
              ? <button ref={tick} type="button" className="wz-export-go" data-export-tickall="" onClick={() => setPickOff(entryId, new Set())}>{t('exportTickAll')}</button>
              : <PrintWith pages={way === 'pdf' ? printed : null} disabled={hollow}><button type="button" className="wz-export-go" data-export-go="" disabled={hollow} onClick={() => { void run(way); }}><DownIcon />{t(held && !held.written && held.kind === way ? 'exportAnyway' : picked.go)}</button></PrintWith>}
            <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
          </section>
        </div>
        {rest && <div ref={plate} className="wz-export-rest"><ExportMakes kind={rest.way} id={MAKES_ID} /></div>}
      </div>
    </div>,
    document.body,
  );
}
