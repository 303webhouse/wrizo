// A BOARD PLAYS, TAKEN AWAY AS A VIDEO (PRESETS-B; Fable, Dec 24, animatic-brief-dec24.md, section 7). 1920 by 1080 at 30 frames a second, drawn on a canvas of its own and recorded by the browser itself
// (MediaRecorder on the canvas's stream): MP4 where the browser can, WebM where it cannot. No package, nothing sent anywhere. It is drawn by the clock, so a slow moment drops a picture and never
// stretches the time.
import { paintAt, type Show } from './paint';

export const VIDEO = { w: 1920, h: 1080, fps: 30 } as const;
const KINDS: ReadonlyArray<readonly [string, string]> = [
  ['video/mp4;codecs=avc1.640028', '.mp4'], ['video/mp4;codecs=avc1.42E01E', '.mp4'], ['video/mp4', '.mp4'],
  ['video/webm;codecs=vp9', '.webm'], ['video/webm;codecs=vp8', '.webm'], ['video/webm', '.webm'],
];

/** The kind of video this browser can write, or null where it can write none. */
export function videoKind(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  const hit = KINDS.find(([mime]) => MediaRecorder.isTypeSupported(mime));
  return hit ? { mime: hit[0], ext: hit[1] } : null;
}

export interface Recording { stop(): void; done: Promise<Blob | null> }

/** Play it through once into a file. `at` is told the time as it goes. A stopped one makes no file. */
export function record(show: Show, mime: string, at: (t: number) => void): Recording {
  const canvas = document.createElement('canvas');
  canvas.width = VIDEO.w; canvas.height = VIDEO.h;
  const ctx = canvas.getContext('2d')!;
  const total = show.plan.total;
  paintAt(ctx, VIDEO.w, VIDEO.h, show, 0);
  const stream = canvas.captureStream(VIDEO.fps);
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
  const parts: Blob[] = [];
  let stopped = false, raf = 0, end = 0, t0 = 0;
  const finish = (): void => {
    cancelAnimationFrame(raf); window.clearTimeout(end);
    if (recorder.state !== 'inactive') recorder.stop();
  };
  const step = (): void => {
    const t = (performance.now() - t0) / 1000;
    paintAt(ctx, VIDEO.w, VIDEO.h, show, Math.min(t, total));
    at(Math.min(t, total));
    if (t >= total) { finish(); return; }
    raf = requestAnimationFrame(step);
  };
  const done = new Promise<Blob | null>((resolve) => {
    recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    recorder.onstop = () => { stream.getTracks().forEach((track) => track.stop()); resolve(stopped || !parts.length ? null : new Blob(parts, { type: mime.split(';')[0] })); };
    recorder.onerror = () => { stopped = true; finish(); };
  });
  recorder.onstart = () => {
    t0 = performance.now();
    // a window in the background draws rarely or not at all: the end is kept by the clock all the same
    end = window.setTimeout(finish, total * 1000 + 100);
    raf = requestAnimationFrame(step);
  };
  recorder.start(1000);
  return { stop: () => { stopped = true; finish(); }, done };
}
