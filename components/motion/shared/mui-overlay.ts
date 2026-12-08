import { createContext } from 'react';

/**
 * Where dialogs, drawers and snackbars should open. Leave it unset (the
 * default) and they cover the page as usual. Set it to a positioned element,
 * such as a preview stage, and they open inside that element instead.
 *
 * Kept apart from the theme so a page can provide it without loading MUI.
 */
export const MuiOverlayContainer = createContext<HTMLElement | null>(null);
