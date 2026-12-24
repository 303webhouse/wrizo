// A FIGURE'S IMAGE, FOR A FILE (Figures tip 7; the browser's part, kept from store/figureOut.ts which is pure). A picture is fetched from the file store and re-made as a JPEG the
// files can hold; a chart's own drawing is painted to one. Either that cannot be had is null, and the file says so (a picture) or keeps the chart's numbers as a table.
import { fileUrl } from './files';
import type { Art, OutFigure } from './figureOut';

const SIDE = 1600;   // the longest side a picture keeps in a file: a printed page's width at 250 dots an inch

async function jpegOf(source: CanvasImageSource, w: number, h: number): Promise<Art | null> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w)); canvas.height = Math.max(1, Math.round(h));
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, canvas.width, canvas.height);   // a see-through picture goes on white paper
  g.drawImage(source, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.92));
  return blob ? { jpeg: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height } : null;
}

async function pictureArt(id: string): Promise<Art | null> {
  const url = await fileUrl(`file:${id}`);
  if (!url) return null;
  const answer = await fetch(url);
  if (!answer.ok) return null;
  const image = await createImageBitmap(await answer.blob());
  const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
  const art = await jpegOf(image, image.width * scale, image.height * scale);
  image.close();
  return art;
}

async function chartArt(svg: string): Promise<Art | null> {
  const sized = svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    await new Promise<void>((done, fail) => { image.onload = () => done(); image.onerror = () => fail(new Error('chart')); image.src = url; });
    return await jpegOf(image, image.naturalWidth * 2, image.naturalHeight * 2);
  } finally { URL.revokeObjectURL(url); }
}

/** Every picture and chart among these has its image, or null, when this returns. Asked once: a figure that has an answer keeps it. */
export async function readyArt(figures: readonly OutFigure[]): Promise<void> {
  await Promise.all(figures.map(async (f) => {
    if (f.art !== undefined || f.kind === 'table') return;
    try { f.art = f.kind === 'picture' ? (f.id ? await pictureArt(f.id) : null) : f.svg ? await chartArt(f.svg) : null; } catch { f.art = null; }
  }));
}

/** On a screen (Publish's reading page, the Export window's preview): each empty frame gets its picture, or the line that says it is not here. */
export function fillPictures(root: HTMLElement | null): void {
  root?.querySelectorAll<HTMLImageElement>('img[data-fig-file]:not([src])').forEach((img) => {
    const gone = () => { const line = document.createElement('p'); line.className = 'fignote'; line.textContent = img.dataset.figMissing ?? ''; img.replaceWith(line); };
    img.onerror = gone;
    void fileUrl(`file:${img.dataset.figFile}`).then((url) => { if (url) img.src = url; else gone(); }, gone);
  });
}
