import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { later } from '../../components/later';
import { askImport, closeImport, useImportAsk } from './importAsk';

const ImportWindow = later(16, () => import('./ImportWindow').then((m) => m.ImportWindow), closeImport);

/** The one Import window (ImportWindow.tsx), over whatever she is on. */
export function ImportWindowHost() {
  const ask = useImportAsk();
  return ask ? <ImportWindow ask={ask} /> : null;
}

/** The old addresses (#/import, #/project/<id>/import) open the window over the place she came from. */
export function ImportRoute() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    askImport(id ? { doc: id } : {});
    // an address typed or kept, with nothing of the app behind it, goes Home with the window over it
    if (location.key === 'default') navigate('/', { replace: true }); else navigate(-1);
  }, []);
  return null;
}
