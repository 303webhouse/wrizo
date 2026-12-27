import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { later } from '../../components/later';
import { askImport, closeImport, useImportAsk } from './importAsk';

const ImportWindow = later(16, () => import('./ImportWindow').then((m) => m.ImportWindow), closeImport);
const IMPORT_ADDRESS = /^\/(import|import-notes|project\/[^/]+\/import)\/?$/;
// whether she has been anywhere in the app this run: an old address reached from inside it goes back there
let stoodSomewhere = false;

/** The one Import window (ImportWindow.tsx), over whatever she is on. */
export function ImportWindowHost() {
  const ask = useImportAsk();
  const { pathname } = useLocation();
  useEffect(() => { if (!IMPORT_ADDRESS.test(pathname)) stoodSomewhere = true; }, [pathname]);
  return ask ? <ImportWindow key={ask.n} ask={ask} /> : null;
}

/** The old addresses (#/import, #/project/<id>/import, #/import-notes) open the window over the place she came from. */
export function ImportRoute({ start }: { start?: 'notes' }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const done = useRef(false);   // once, also where React runs an effect twice (StrictMode): a second step back would leave the place she came from
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    askImport({ ...(id ? { doc: id } : {}), ...(start ? { start } : {}) });
    // an address typed or kept, with nothing of the app behind it, goes Home with the window over it
    if (stoodSomewhere) navigate(-1); else navigate('/', { replace: true });
  }, []);
  return null;
}
