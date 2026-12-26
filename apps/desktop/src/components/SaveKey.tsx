import { useEffect } from 'react';
import { deskTerm } from '../store/deskLexicon';
import { saveHerWords } from '../store/saveHerWords';
import { useActionToast } from './ActionToast';

// CTRL + S (Fable, Dec 25). Every writer's hand knows it, and it brought the browser's own window ("Save page as", a file of the app's screen). Her words are saved as she writes; pressed, whatever is still waiting is saved at once, and one quiet line says so, only when it is so
// (where it is not, the notice that says why is up already: components/ChromeControls.tsx).
export function SaveKey() {
  const said = useActionToast();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key.toLowerCase() !== 's' && !(e.code === 'KeyS' && !/^[a-z]$/i.test(e.key)))) return;
      e.preventDefault();
      if (!e.repeat && saveHerWords()) said.show(deskTerm('syncSaved'), 1500);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return said.node;
}
