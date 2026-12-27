// FACES, TAKING A KEEP BACK (INK; Fable's cast\brief.md, section 3: "Keep puts the face into the Portrait and shuts the window; one Ctrl + Z takes it back"). The next thing she does, if it is Ctrl + Z, takes back that
// one press; anything else (a key, a press, another screen) lets it stand, and Ctrl + Z means what it always means.
let off: (() => void) | null = null;

export function holdUndo(undo: () => void): void {
  off?.();
  const done = () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', done, true); window.removeEventListener('hashchange', done); off = null; };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Shift' || e.key === 'Alt') return;
    done();
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopPropagation(); undo(); }
  };
  off = done;
  window.addEventListener('keydown', key, true);
  window.addEventListener('pointerdown', done, true);
  window.addEventListener('hashchange', done);
}
