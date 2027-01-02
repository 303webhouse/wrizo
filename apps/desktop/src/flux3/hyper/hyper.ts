// The corridor's side of it: a canvas in the corridor's box, handed to the worker, and three things to tell it. Loaded when it is first earned (stamina.ts, FluxCorridor.tsx), so a page that never flies so never fetches it.
import type { FromHyper, Line, ToHyper } from './hyper.worker';

export interface Hyper { /** her line, if it has moved */ line: () => void; rate: (r: number) => void; milestone: (goal: boolean) => void; end: () => void }

let never = false;   // too slow here, or no such picture in this browser: not asked again before the next load

/** Puts it in its room in the corridor's box (after the tunnel's lines, under the quiet lane). null: this browser, or this machine, has none. */
export function hyperIn(box: HTMLElement, room: HTMLElement, gone: () => void): Hyper | null {
  if (never || typeof Worker === 'undefined' || typeof HTMLCanvasElement === 'undefined' || !HTMLCanvasElement.prototype.transferControlToOffscreen) return null;
  const canvas = document.createElement('canvas');
  canvas.className = 'flux3-hyper';
  canvas.setAttribute('data-flux3-hyper', '');
  room.appendChild(canvas);
  let worker: Worker;
  const tell = (m: ToHyper, with_: Transferable[] = []): void => worker.postMessage(m, with_);
  const said = (k: string): number => parseFloat(box.style.getPropertyValue(k)) || 0;
  const line = (): Line => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight); return { y: said('--cor-line-y') / h || 0.55, half: said('--cor-line-w') / 2 / w || 0.28, high: said('--cor-line-h') / h || 0.046 }; };
  try {
    worker = new Worker(new URL('./hyper.worker.ts', import.meta.url), { type: 'module' });
    const held = canvas.transferControlToOffscreen();
    tell({ canvas: held, w: window.innerWidth, h: window.innerHeight, line: line(), keep: (window as unknown as { __wrizoHyperKeep?: number }).__wrizoHyperKeep ?? 0, soon: (window as unknown as { __wrizoHyperNeed?: number }).__wrizoHyperNeed !== undefined }, [held]);
  } catch { canvas.remove(); never = true; return null; }
  let was = line();
  const sized = (): void => { was = line(); tell({ w: window.innerWidth, h: window.innerHeight, line: was }); };
  window.addEventListener('resize', sized);
  const end = (): void => { window.removeEventListener('resize', sized); worker.terminate(); canvas.remove(); box.removeAttribute('data-hyper'); box.removeAttribute('data-nebula'); box.style.removeProperty('--wire'); };
  worker.onmessage = (e: MessageEvent<FromHyper>) => {
    if ('off' in e.data) { never = true; end(); gone(); return; }
    if (e.data.shows) box.setAttribute('data-hyper', ''); else box.removeAttribute('data-hyper');
    box.style.setProperty('--wire', (1 - 0.96 * e.data.gone).toFixed(3));
    if (e.data.nebula) box.setAttribute('data-nebula', ''); else box.removeAttribute('data-nebula');
  };
  worker.onerror = () => { never = true; end(); gone(); };
  return { line: () => { const l = line(); if (l.y !== was.y || l.half !== was.half || l.high !== was.high) { was = l; tell({ line: l }); } }, rate: (r) => tell({ rate: r }), milestone: (goal) => tell({ milestone: goal ? 'goal' : 'unit' }), end };
}
