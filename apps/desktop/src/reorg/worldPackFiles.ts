// THE WORLD PACK, ITS FILE (EXPORT; next-wave-brief-dec24.md section 4): the parts store/worldPack.ts reads, laid as the Publish writers take them (reorg/publishing.ts), with the drawings only a browser can
// make: her Map's picture (MAPS's Page Ink, studio/map/looks/pageMap.ts) and the family chart. The writers are called and not changed. Nothing is written and nothing saved; nothing here loads until she asks.

import { deskTerm } from '../store/deskLexicon';
import { getDrawer, getJournalEntry, getPageLinksOf } from '../store/persistence';
import { isDefaultRoot } from '../store/place';
import { liveBoxes } from '../store/boxTombstones';
import { landRatio, landRecord } from '../store/boardLand';
import { wholeMap } from '../store/worldMap';
import { placeSign, heldLand } from '../store/placeSigns';
import { boardName } from '../store/entryText';
import { wordCount } from '../store/wordCount';
import { worldBoardsOf } from '../store/worldRoomStore';
import { cardKey, familySvg, mapTitle, packBoards, packSource, type PackBoard, type PackWords } from '../store/worldPack';
import type { DocxPart } from '../store/proseDoc';
import { putFigures, type Art, type OutFigure } from '../store/figureOut';
import { faceOf } from '../store/keptPerson';
import { castHandOf } from '../store/castHand';
import { keptFaces, keptWorld, picturesNeeded, PICTURES, SIDECAR, worldNotes, type FolderInput } from '../store/worldFolder';
import { fileUrl } from '../store/files';
import type { CardValue } from '../types';
import { safeFileName, zipStore } from '../store/zipStore';
import { triggerDownload } from '../store/download';
import { stripLine } from '../store/markRuns';
import { inlineHtml, markdownToHtml } from './publishingHtml';
import type { PubDoc, PubViewPart } from './publishing';

export const packWords = (): PackWords => ({ event: deskTerm('eventKind'), when: deskTerm('eventFieldWhen'), timeline: deskTerm('guideProjBoardTimeline'), field: deskTerm('cardFieldPlain'), connected: deskTerm('exportPackConnected'), chart: deskTerm('exportPackChart') });

/** A Page's name, as a link to it reads. */
const pageName = (id: string): string | null => {
  const e = getJournalEntry(id);
  return e ? e.pageSettings?.name?.trim() || boardName(e.text, '') || null : null;
};

export interface PackRead { title: string; boards: PackBoard[] }

/** The Project's name as her list shows it. */
function projectWord(drawerId: string): string {
  const d = getDrawer(drawerId);
  return (d && isDefaultRoot(d) ? deskTerm('placeRootName') : d?.name.trim()) || deskTerm('reorgUntitled');
}

/** Her world as it stands now: the Boards of her Project (a Drawer) that may go in, with their Cards, and the lines she drew between Cards on two of them. */
export function readPack(drawerId: string): PackRead {
  const words = packWords();
  const boards = worldBoardsOf(drawerId, deskTerm('reorgUntitled'));
  return { title: projectWord(drawerId), boards: packBoards({ boards, words, pageName, links: linksBetween(boards.map((b) => b.id)) }) };
}

/** Her lines between Cards of two of these Boards; they are kept beside the first Card's Board (store/persistence/links.ts). */
export function linksBetween(boardIds: readonly string[]): [string, string][] {
  const here = new Set(boardIds);
  return boardIds.flatMap((id) => getPageLinksOf(id).flatMap((l): [string, string][] => (l.aBoxId && l.bBoxId && here.has(l.bEntryId) ? [[cardKey(id, l.aBoxId), cardKey(l.bEntryId, l.bBoxId)]] : [])));
}

const figureWords = () => ({ picture: deskTerm('figOutPicture'), missing: deskTerm('figOutMissing') });
const drawn = (kind: OutFigure['kind'], alt: string, more: Partial<OutFigure>): OutFigure => ({ kind, above: [], below: [], head: [], rows: [], right: [], part: 1, alt, words: figureWords(), ...more });

/** A PNG as the files take a picture: a JPEG on white. */
async function asArt(png: Blob): Promise<Art | null> {
  const image = await createImageBitmap(png);
  const canvas = document.createElement('canvas');
  canvas.width = image.width; canvas.height = image.height;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(image, 0, 0);
  image.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.92));
  return blob ? { jpeg: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height } : null;
}

/** Her Map as her Board shows it, drawn in Page Ink: the land, her drawing and labels, her places' rings and names, the Board's name in the strap. Null: the Board keeps no land, or it could not be drawn. */
async function mapFigure(id: string, name: string, world: string): Promise<OutFigure | null> {
  const entry = getJournalEntry(id);
  if (!entry) return null;
  const boxes = liveBoxes(entry.boxes);
  const held = heldLand(boxes);
  if (!held) return null;
  const land = landRecord(boxes.find((b) => b.kind === 'board-meta')?.land) as { cover?: string } | null;
  const places: { x: number; y: number; name: string }[] = [], labels: { x: number; y: number; text: string }[] = [];
  for (const c of boxes) {
    if (c.kind !== 'text' || c.talk) continue;
    const sign = placeSign(boxes, c);
    if (!sign) continue;
    if (sign.kind === 'words') labels.push({ x: c.x, y: c.y, text: sign.name });
    else places.push({ x: c.x, y: c.y, name: sign.name });
  }
  // her lettering on the drawing is words she typed: it goes as her labels do
  for (const s of entry.strokes ?? []) if (s.letter) labels.push({ x: (s.letter.a.x + s.letter.b.x) / 2, y: (s.letter.a.y + s.letter.b.y) / 2, text: s.letter.text });
  const { pageMap, pageMapInches } = await import('../studio/map/looks/pageMap');
  const title = mapTitle(name, [deskTerm('boardKindMap'), deskTerm('reorgUntitled')], world);
  const record = landRecord(boxes.find((b) => b.kind === 'board-meta')?.land), ratio = landRatio(record);
  const picture = await pageMap({ held, cover: land?.cover, drawing: entry.strokes, places, labels, title, inches: pageMapInches(6.5, 9, false, ratio), ...(record?.more?.length ? { whole: wholeMap(boxes, entry.strokes ?? [], () => true) } : {}) });
  const art = picture ? await asArt(picture.png) : null;
  return art ? drawn('picture', title, { art }) : null;
}

export interface Drawings { [boardId: string]: OutFigure | null }

/** The drawings that lead a Board's part, made once: the Map's picture, the family chart. */
export async function drawingsFor(boards: readonly PackBoard[], drawerId: string, have: Drawings): Promise<Drawings> {
  const all = worldBoardsOf(drawerId, deskTerm('reorgUntitled'));
  const out: Drawings = { ...have };
  for (const b of boards) {
    if (b.id in out) continue;
    if (b.sort === 'map') out[b.id] = await mapFigure(b.id, b.name, projectWord(drawerId)).catch(() => null);
    else if (b.sort === 'people') {
      const board = all.find((x) => x.id === b.id);
      const svg = board ? familySvg(board) : null;
      out[b.id] = svg ? drawn('chart', deskTerm('exportPackChart'), { svg }) : null;
    } else out[b.id] = null;
  }
  return out;
}

const bareLine = (line: string): string => stripLine(line, { lists: true });

/** The Doc the writers take: her world's name over a part for each Board that has anything in it. In Word and PDF each Board after the first begins a page, a Card's name stands with its lines, and
 *  a Board's name stands over a Card's (store/proseDoc.ts). */
export function packDoc(title: string, boards: readonly PackBoard[], drawings: Drawings): PubDoc {
  const parts: (PubViewPart & Pick<DocxPart, 'fresh' | 'lead' | 'headSize'>)[] = [];
  for (const b of boards) {
    const { src, figures } = packSource(b, drawings[b.id] ?? null, figureWords(), bareLine);
    if (!src) continue;
    const web = markdownToHtml(src, { scenes: true });
    const txt = putFigures(src.split('\n').map(bareLine).join('\n'), figures, 'txt', inlineHtml);
    parts.push({
      id: b.id, name: b.name, level: 0, md: putFigures(src, figures, 'md', inlineHtml), txt, src, html: putFigures(web, figures, 'html', inlineHtml), webHeld: web,
      ...(figures.length ? { figures } : {}), n: parts.length + 1, heading: b.name, words: wordCount(bareLine(txt)), view: '', empty: false,
      ...(parts.length ? { fresh: true } : {}), lead: true, headSize: 15,
    });
  }
  return { docId: null, title, name: deskTerm('exportWorldName').replace('{name}', () => title), parts };
}

// ----- HER WORLD AS A FOLDER OF NOTES (store/worldFolder.ts makes the notes; here they are read, zipped and handed to her) -----

/** The ticked Boards as the folder takes them: with their drawings, and her lines between them. */
export function folderInput(drawerId: string, ticked: ReadonlySet<string>): FolderInput {
  const boards = worldBoardsOf(drawerId, deskTerm('reorgUntitled')).filter((b) => ticked.has(b.id)).map((b) => ({ ...b, strokes: getJournalEntry(b.id)?.strokes }));
  return { boards, words: packWords(), pageName, links: linksBetween(boards.map((b) => b.id)), title: projectWord(drawerId), alsoWord: deskTerm('peopleFieldAlsoCalled') };
}

/** What the folder will hold: each Board's folder with its notes' names. */
export function folderTree(input: FolderInput): { folder: string; notes: string[] }[] {
  const world = keptWorld(input);
  const out = new Map<string, string[]>();
  for (const n of worldNotes(input, world, new Map()).notes) {
    const at = n.path.lastIndexOf('/');
    const list = out.get(n.path.slice(0, at)) ?? [];
    list.push(n.path.slice(at + 1));
    out.set(n.path.slice(0, at), list);
  }
  return [...out].map(([folder, notes]) => ({ folder, notes }));
}

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

/** One picture's bytes, from this device or the server, or null where it cannot be had. */
async function pictureBytes(ref: string): Promise<{ data: Uint8Array; ext: string } | null> {
  try {
    const url = await fileUrl(ref);
    if (!url) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return { data: new Uint8Array(await blob.arrayBuffer()), ext: EXT[blob.type] ?? (blob.type.split('/')[1] || 'png') };
  } catch { return null; }
}

/** A kept Silhouette, or a kept Face, as a picture on white, or null where this copy cannot draw it. The drawing's own code loads only now. */
async function facePicture(value: CardValue, of: string): Promise<Uint8Array | null> {
  try {
    let url: string;
    const face = faceOf(value);
    if (face) {
      const drawn = await (await import('../studio/faces/faceBitmap')).faceUrl(face, 'large', castHandOf(of));
      if (!drawn) return null;
      url = URL.createObjectURL(await (await fetch(drawn)).blob());   // its own address: this one is let go below, the drawn one is kept for the screen
    } else {
      const [{ lineSvg }, { personOfKept }] = await Promise.all([import('../studio/people/draw'), import('../studio/people/kept')]);
      const person = personOfKept(value);
      if (!person) return null;
      url = URL.createObjectURL(new Blob([lineSvg([person])], { type: 'image/svg+xml' }));
    }
    try {
      const image = new Image();
      await new Promise<void>((done, fail) => { image.onload = () => done(); image.onerror = () => fail(new Error('silhouette')); image.src = url; });
      const canvas = document.createElement('canvas');
      const by = face ? 1 : 2;
      canvas.width = image.naturalWidth * by; canvas.height = image.naturalHeight * by;
      const g = canvas.getContext('2d');
      if (!g) return null;
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, canvas.width, canvas.height);
      g.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
      return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
    } finally { URL.revokeObjectURL(url); }
  } catch { return null; }
}

/** The folder, zipped, at her fingers: the notes, the pictures beside them and _wrizo.json. False: the browser would not take it, or a picture could not be had. */
export async function downloadFolder(input: FolderInput, named: string): Promise<'ok' | 'failed' | 'pictures'> {
  const world = keptWorld(input);
  const paths = new Map<string, string>(), pictures: { name: string; data: Uint8Array }[] = [];
  let lost = false;
  for (const p of picturesNeeded(world)) {
    const got = await pictureBytes(p.ref);
    if (!got) { lost = true; continue; }
    const path = `${PICTURES}/${p.stem}.${got.ext}`;
    paths.set(p.ref, path);
    pictures.push({ name: path, data: got.data });
  }
  if (lost) return 'pictures';
  // a Silhouette she kept stands beside her pictures too, so another notes app shows it; her note's properties carry it either way
  const figures = new Map<string, string>();
  for (const f of keptFaces(input, world)) {
    const data = await facePicture(f.value, f.board);
    if (!data) continue;
    const what = faceOf(f.value) ? 'Face' : 'Silhouette';
    let path = `${PICTURES}/${f.name} (${what}).png`;
    for (let n = 2; pictures.some((p) => p.name.toLowerCase() === path.toLowerCase()); n++) path = `${PICTURES}/${f.name} (${what} ${n}).png`;
    figures.set(f.card, path);
    pictures.push({ name: path, data });
  }
  const { notes, sidecar } = worldNotes(input, world, paths, figures);
  const enc = new TextEncoder();
  const zip = zipStore([...notes.map((n) => ({ name: n.path, data: enc.encode(n.text) })), { name: SIDECAR, data: enc.encode(JSON.stringify(sidecar)) }, ...pictures]);
  return triggerDownload(`${safeFileName(named)}.zip`, new Uint8Array(zip), 'application/zip') ? 'ok' : 'failed';
}
