// HER FACES' FILES FOR THE PDF (store/pdfFaces.ts): each face's eight - regular, bold, italic, both; each Latin then Latin Extended - from the app's own open-licensed packages (OFL). Only their addresses are
// here: a face's files are fetched when a PDF of hers asks for it, never before. Courier Prime's and Tinos' are the PDF's own (store/prosePdfFonts.ts).
import crR from '@fontsource/crimson-pro/files/crimson-pro-latin-400-normal.woff?url';
import crRx from '@fontsource/crimson-pro/files/crimson-pro-latin-ext-400-normal.woff?url';
import crB from '@fontsource/crimson-pro/files/crimson-pro-latin-700-normal.woff?url';
import crBx from '@fontsource/crimson-pro/files/crimson-pro-latin-ext-700-normal.woff?url';
import crI from '@fontsource/crimson-pro/files/crimson-pro-latin-400-italic.woff?url';
import crIx from '@fontsource/crimson-pro/files/crimson-pro-latin-ext-400-italic.woff?url';
import crZ from '@fontsource/crimson-pro/files/crimson-pro-latin-700-italic.woff?url';
import crZx from '@fontsource/crimson-pro/files/crimson-pro-latin-ext-700-italic.woff?url';
import loR from '@fontsource/lora/files/lora-latin-400-normal.woff?url';
import loRx from '@fontsource/lora/files/lora-latin-ext-400-normal.woff?url';
import loB from '@fontsource/lora/files/lora-latin-700-normal.woff?url';
import loBx from '@fontsource/lora/files/lora-latin-ext-700-normal.woff?url';
import loI from '@fontsource/lora/files/lora-latin-400-italic.woff?url';
import loIx from '@fontsource/lora/files/lora-latin-ext-400-italic.woff?url';
import loZ from '@fontsource/lora/files/lora-latin-700-italic.woff?url';
import loZx from '@fontsource/lora/files/lora-latin-ext-700-italic.woff?url';
import ebR from '@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff?url';
import ebRx from '@fontsource/eb-garamond/files/eb-garamond-latin-ext-400-normal.woff?url';
import ebB from '@fontsource/eb-garamond/files/eb-garamond-latin-700-normal.woff?url';
import ebBx from '@fontsource/eb-garamond/files/eb-garamond-latin-ext-700-normal.woff?url';
import ebI from '@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff?url';
import ebIx from '@fontsource/eb-garamond/files/eb-garamond-latin-ext-400-italic.woff?url';
import ebZ from '@fontsource/eb-garamond/files/eb-garamond-latin-700-italic.woff?url';
import ebZx from '@fontsource/eb-garamond/files/eb-garamond-latin-ext-700-italic.woff?url';
import ssR from '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff?url';
import ssRx from '@fontsource/source-serif-4/files/source-serif-4-latin-ext-400-normal.woff?url';
import ssB from '@fontsource/source-serif-4/files/source-serif-4-latin-700-normal.woff?url';
import ssBx from '@fontsource/source-serif-4/files/source-serif-4-latin-ext-700-normal.woff?url';
import ssI from '@fontsource/source-serif-4/files/source-serif-4-latin-400-italic.woff?url';
import ssIx from '@fontsource/source-serif-4/files/source-serif-4-latin-ext-400-italic.woff?url';
import ssZ from '@fontsource/source-serif-4/files/source-serif-4-latin-700-italic.woff?url';
import ssZx from '@fontsource/source-serif-4/files/source-serif-4-latin-ext-700-italic.woff?url';
import fgR from '@fontsource/figtree/files/figtree-latin-400-normal.woff?url';
import fgRx from '@fontsource/figtree/files/figtree-latin-ext-400-normal.woff?url';
import fgB from '@fontsource/figtree/files/figtree-latin-700-normal.woff?url';
import fgBx from '@fontsource/figtree/files/figtree-latin-ext-700-normal.woff?url';
import fgI from '@fontsource/figtree/files/figtree-latin-400-italic.woff?url';
import fgIx from '@fontsource/figtree/files/figtree-latin-ext-400-italic.woff?url';
import fgZ from '@fontsource/figtree/files/figtree-latin-700-italic.woff?url';
import fgZx from '@fontsource/figtree/files/figtree-latin-ext-700-italic.woff?url';
import snR from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff?url';
import snRx from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-400-normal.woff?url';
import snB from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff?url';
import snBx from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-700-normal.woff?url';
import snI from '@fontsource/source-sans-3/files/source-sans-3-latin-400-italic.woff?url';
import snIx from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-400-italic.woff?url';
import snZ from '@fontsource/source-sans-3/files/source-sans-3-latin-700-italic.woff?url';
import snZx from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-700-italic.woff?url';
import ttR from '@fontsource/titillium-web/files/titillium-web-latin-400-normal.woff?url';
import ttRx from '@fontsource/titillium-web/files/titillium-web-latin-ext-400-normal.woff?url';
import ttB from '@fontsource/titillium-web/files/titillium-web-latin-700-normal.woff?url';
import ttBx from '@fontsource/titillium-web/files/titillium-web-latin-ext-700-normal.woff?url';
import ttI from '@fontsource/titillium-web/files/titillium-web-latin-400-italic.woff?url';
import ttIx from '@fontsource/titillium-web/files/titillium-web-latin-ext-400-italic.woff?url';
import ttZ from '@fontsource/titillium-web/files/titillium-web-latin-700-italic.woff?url';
import ttZx from '@fontsource/titillium-web/files/titillium-web-latin-ext-700-italic.woff?url';
import atR from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff?url';
import atRx from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-ext-400-normal.woff?url';
import atB from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff?url';
import atBx from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-ext-700-normal.woff?url';
import atI from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-italic.woff?url';
import atIx from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-ext-400-italic.woff?url';
import atZ from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-italic.woff?url';
import atZx from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-ext-700-italic.woff?url';
import ckR from '@fontsource/chakra-petch/files/chakra-petch-latin-400-normal.woff?url';
import ckRx from '@fontsource/chakra-petch/files/chakra-petch-latin-ext-400-normal.woff?url';
import ckB from '@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff?url';
import ckBx from '@fontsource/chakra-petch/files/chakra-petch-latin-ext-700-normal.woff?url';
import ckI from '@fontsource/chakra-petch/files/chakra-petch-latin-400-italic.woff?url';
import ckIx from '@fontsource/chakra-petch/files/chakra-petch-latin-ext-400-italic.woff?url';
import ckZ from '@fontsource/chakra-petch/files/chakra-petch-latin-700-italic.woff?url';
import ckZx from '@fontsource/chakra-petch/files/chakra-petch-latin-ext-700-italic.woff?url';
import arR from '@fontsource/arimo/files/arimo-latin-400-normal.woff?url';
import arRx from '@fontsource/arimo/files/arimo-latin-ext-400-normal.woff?url';
import arB from '@fontsource/arimo/files/arimo-latin-700-normal.woff?url';
import arBx from '@fontsource/arimo/files/arimo-latin-ext-700-normal.woff?url';
import arI from '@fontsource/arimo/files/arimo-latin-400-italic.woff?url';
import arIx from '@fontsource/arimo/files/arimo-latin-ext-400-italic.woff?url';
import arZ from '@fontsource/arimo/files/arimo-latin-700-italic.woff?url';
import arZx from '@fontsource/arimo/files/arimo-latin-ext-700-italic.woff?url';

/** By the face's name on her Page, the files in the order the PDF holds them. */
const FACE_FILES: Readonly<Record<string, readonly string[]>> = {
  'Crimson Pro': [crR, crRx, crB, crBx, crI, crIx, crZ, crZx],
  'Lora': [loR, loRx, loB, loBx, loI, loIx, loZ, loZx],
  'EB Garamond': [ebR, ebRx, ebB, ebBx, ebI, ebIx, ebZ, ebZx],
  'Source Serif 4': [ssR, ssRx, ssB, ssBx, ssI, ssIx, ssZ, ssZx],
  'Figtree': [fgR, fgRx, fgB, fgBx, fgI, fgIx, fgZ, fgZx],
  'Source Sans 3': [snR, snRx, snB, snBx, snI, snIx, snZ, snZx],
  'Titillium Web': [ttR, ttRx, ttB, ttBx, ttI, ttIx, ttZ, ttZx],
  'Atkinson Hyperlegible': [atR, atRx, atB, atBx, atI, atIx, atZ, atZx],
  'Chakra Petch': [ckR, ckRx, ckB, ckBx, ckI, ckIx, ckZ, ckZx],
  'Arial': [arR, arRx, arB, arBx, arI, arIx, arZ, arZx],
};
export default FACE_FILES;
