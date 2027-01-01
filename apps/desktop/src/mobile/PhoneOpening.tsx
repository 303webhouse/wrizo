// THE OPENINGS (VISUAL-B; Fable, Dec 26, 11:21 pm; phone brief 7): the mark stands small on her first line, the letters go, the O becomes the place she writes. Arbor 0.76 s, Machina 0.56, Flux 0.62, Nomad 0.82
// (shapes and times from the mock-up, try2.src.html). It plays as the app opens on a blank Note and after a theme is picked; the first touch or key ends it; never with reduced motion. It stands over the Note's
// own field, which is already there under it, so nothing waits on it.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { NOMAD_MARK_PATH } from '../nomad/NomadMark';
import { dressNow } from './dress';
import './phone-mine.css';

let due = true;   // the app has just opened
/** A theme was picked: the next blank Note plays its opening. */
export const openingDue = (): void => { due = true; };

const still = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PhoneOpening(): ReactNode {
  const host = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const at = host.current;
    const field = at?.parentElement?.querySelector<HTMLTextAreaElement>('textarea[data-note-text]');
    if (!at || !field || !due) return undefined;
    due = false;
    if (field.value || still() || typeof at.animate !== 'function') return undefined;
    const look = dressNow(), r = field.getBoundingClientRect(), s = getComputedStyle(field);
    at.style.left = `${Math.round(r.left + parseFloat(s.paddingLeft))}px`;
    at.style.top = `${Math.round(r.top + parseFloat(s.paddingTop))}px`;
    at.dataset.look = look;
    field.style.caretColor = 'transparent';
    let done = false;
    const end = () => { if (done) return; done = true; at.getAnimations({ subtree: true }).forEach((a) => a.cancel()); at.removeAttribute('data-look'); field.style.caretColor = ''; window.removeEventListener('pointerdown', end, true); window.removeEventListener('keydown', end, true); };
    window.addEventListener('pointerdown', end, true);
    window.addEventListener('keydown', end, true);
    const part = (sel: string) => at.querySelector<HTMLElement>(`[data-op-look="${look}"] ${sel}`);
    const word = part('[data-op-word]'), o = part('[data-op-o]');
    if (!word || !o) { end(); return undefined; }
    const run = (e: Element, frames: Keyframe[], ms: number) => e.animate(frames, { duration: ms, fill: 'both', easing: 'ease-in-out' });
    let last: Animation;
    if (look === 'machina') {
      run(word, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.75 }, { opacity: 0 }], 560);
      last = run(o, [{ left: '104px', clipPath: 'inset(0 0 0 0)' }, { left: '104px', clipPath: 'inset(0 0 0 0)', offset: 0.28 }, { left: '104px', clipPath: 'inset(0 17.5px 0 0)', offset: 0.5 }, { left: '0px', clipPath: 'inset(0 17.5px 0 0)', offset: 0.92 }, { left: '0px', clipPath: 'inset(0 17.5px 0 0)' }], 560);
    } else if (look === 'flux') {
      const xs = [98, 98, 98, 73, 62, 32, 0];
      word.animate(xs.map((x) => ({ clipPath: `inset(0 calc(100% - ${x + (x === 98 ? 8 : 0)}px) 0 0)`, easing: 'steps(1)' })), { duration: 620, fill: 'both' });
      last = o.animate(xs.map((x) => ({ left: `${x}px`, easing: 'steps(1)' })), { duration: 620, fill: 'both' });
    } else if (look === 'volant') {
      // the slash goes along the word from its end, the letters go behind it, and it stands up where she writes
      const at2 = (x: number, lean: number): Keyframe => ({ transform: `translateX(${x}px) skewX(${lean}deg)` }), cut = (x: number): Keyframe => ({ clipPath: `polygon(-20px 0, ${x + 9}px 0, ${x - 9}px 100%, -20px 100%)` });
      run(word, [cut(128), { ...cut(128), offset: 0.3 }, { ...cut(0), offset: 0.84 }, cut(-20)], 640);
      last = run(o, [at2(128, -26.565), { ...at2(128, -26.565), offset: 0.3 }, { ...at2(2, -26.565), offset: 0.84 }, at2(0, 0)], 640);
    } else if (look === 'nomad') {
      run(word, [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], 820);
      last = run(o, [{ transform: 'none' }, { transform: 'scale(1.5)', offset: 0.28 }, { transform: 'translate(-50px,-16px)', offset: 0.55 }, { transform: 'translate(-122px,12px)', offset: 0.84 }, { transform: 'translate(-123px,10px) scale(0.5,4.6)', offset: 1 }], 820);
    } else {
      run(word, [{ opacity: 1, clipPath: 'inset(0 0 0 0)' }, { opacity: 0.9, clipPath: 'inset(0 0 0 0)', offset: 0.3 }, { opacity: 0, clipPath: 'inset(0 0 0 100%)' }], 520);
      last = run(o, [{ transform: 'none' }, { transform: 'none', offset: 0.42 }, { transform: 'translateX(-50px) rotate(-190deg) scale(.8)', offset: 0.72 }, { transform: 'translateX(-98px) rotate(-360deg) scale(.6)', offset: 0.9 }, { transform: 'translateX(-99px) rotate(-360deg) scale(.1,1)', offset: 1 }], 760);
    }
    last.onfinish = end;
    return end;
  }, []);
  return (
    <div ref={host} className="ph-open" aria-hidden="true">
      <div data-op-look="plateau"><span data-op-word>wriz</span><i data-op-o /></div>
      <div data-op-look="machina"><span data-op-word>WRIZ</span><i data-op-o /></div>
      <div data-op-look="flux"><span data-op-word>WRIZ</span><i data-op-o /></div>
      <div data-op-look="volant"><span data-op-word>WRIZO</span><i data-op-o /></div>
      <div data-op-look="nomad"><svg data-op-word viewBox="0 0 1079 545"><path fill="currentColor" fillRule="evenodd" d={NOMAD_MARK_PATH} /></svg><i data-op-o /></div>
    </div>
  );
}
