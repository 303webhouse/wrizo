// KEYBOARD SHORTCUTS, Settings' page (wave four, section 7): the four groups, read from store/shortcuts.ts and nowhere else. A closed fold, like Settings' other two; the "?" in the More menu opens it.
// It is chrome: it stands inside the Settings pop-out and moves nothing of hers.

import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useLexicon } from '../../store/themeLexicon';
import { keyCaps, onMac, OPEN_SHORTCUTS, SHORTCUT_GROUPS, SHORTCUTS, shortcutsAsked, takeShortcutsAsk, waysOf, type ShortcutGroup } from '../../store/shortcuts';

const HEAD: Record<ShortcutGroup, DeskTermId> = { writing: 'keysGroupWriting', moving: 'keysGroupMoving', boards: 'keysGroupBoards', windows: 'keysGroupWindows' };

export function ShortcutsFold() {
  const { t } = useDeskLexicon();
  const lex = useLexicon();
  const [open, setOpen] = useState(shortcutsAsked);
  const box = useRef<HTMLElement>(null);
  // Asked for from the More menu, whether this fold was already drawn or not: open, with its head at the top of the pop-out (the pop-out's own scroll, never the window's).
  const wanted = useRef(open);
  useEffect(() => {
    takeShortcutsAsk();
    const show = () => { takeShortcutsAsk(); wanted.current = true; setOpen(true); };
    window.addEventListener(OPEN_SHORTCUTS, show);
    return () => window.removeEventListener(OPEN_SHORTCUTS, show);
  }, []);
  useEffect(() => {
    const el = box.current;
    if (!open || !wanted.current || !el) return;
    wanted.current = false;
    let roll = el.parentElement;
    while (roll && !/auto|scroll/.test(getComputedStyle(roll).overflowY)) roll = roll.parentElement;
    if (roll) roll.scrollTop += el.getBoundingClientRect().top - roll.getBoundingClientRect().top;
  }, [open]);
  const mac = onMac();
  const word = (s: string) => s.replace('{board}', () => lex.t('board')).replace('{script}', () => lex.t('script')).replace('{freewrite}', () => lex.t('freewrite'));
  return (
    <section ref={box} className="wz-reorg-group wz-keys" data-shortcuts="">
      <button type="button" className="wz-reorg-group-head wz-reorg-session-fold" data-shortcuts-fold aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{t('keysTitle')}</span>
      </button>
      {open && SHORTCUT_GROUPS.map((group) => (
        <div key={group} className="wz-keys-group" data-keys-group={group}>
          <h3 className="wz-keys-head">{t(HEAD[group])}</h3>
          <ul className="wz-keys-list">
            {SHORTCUTS.filter((s) => s.group === group).map((s) => (
              <li key={s.id} className="wz-keys-row" data-keys-row={s.id}>
                <span className="wz-keys-name">{word(t(s.name))}</span>
                <span className="wz-keys-ways">
                  {waysOf(s, mac).map((way) => <span key={way} className="wz-keys-way">{keyCaps(way, mac).map((cap, i) => <kbd key={i}>{cap}</kbd>)}</span>)}
                </span>
                <span className="wz-keys-where">{word(t(s.where))}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
