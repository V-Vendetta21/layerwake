'use client';

/**
 * Layerwake's Material UI theme, as a provider you can copy.
 *
 * - Palette, type, radii and focus rings follow Layerwake's design tokens:
 *   black, white and grays, with the highest-contrast ink as the accent.
 * - Light or dark follows `<html data-theme>` (dark when it is absent), so a
 *   page-wide theme switch restyles every example at once. Pass `mode` to
 *   control it yourself.
 * - With reduced motion, transitions and ripples are switched off.
 * - Inside a preview stage, dialogs, drawers and snackbars can be kept inside
 *   that stage (see `MuiOverlayContainer`) instead of covering the page.
 *
 * Built on Material UI (MIT, https://mui.com). Needs @mui/material and its
 * peers @emotion/react and @emotion/styled.
 */
import {
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import Box from '@mui/material/Box';
import GlobalStyles from '@mui/material/GlobalStyles';
import { createTheme, ThemeProvider, type Theme } from '@mui/material/styles';
import { MuiOverlayContainer } from './mui-overlay';

export { MuiOverlayContainer };

export type ColorMode = 'light' | 'dark';

/** The same values as Layerwake's CSS tokens, in both themes. */
export const LAYERWAKE_TOKENS = {
  dark: {
    canvas: '#080808',
    surface: '#121212',
    raised: '#1b1b1b',
    raised2: '#262626',
    line: '#303030',
    lineStrong: '#474747',
    text: '#ffffff',
    text2: '#b8b8b8',
    text3: '#8f8f8f',
    accent: '#eaf2fb',
    accentHover: '#ffffff',
    onAccent: '#080808',
    accentText: '#dce9f7',
    accentSoft: '#1e2329',
  },
  light: {
    canvas: '#f5f5f5',
    surface: '#ffffff',
    raised: '#f0f0f0',
    raised2: '#e6e6e6',
    line: '#e0e0e0',
    lineStrong: '#c2c2c2',
    text: '#0a0a0a',
    text2: '#404040',
    text3: '#666666',
    accent: '#111111',
    accentHover: '#333333',
    onAccent: '#ffffff',
    accentText: '#0a0a0a',
    accentSoft: '#ebebeb',
  },
} as const;

/** Layerwake's easing, shared with its motion components. */
export const LAYERWAKE_EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

export function createLayerwakeTheme(
  mode: ColorMode,
  { reducedMotion = false }: { reducedMotion?: boolean } = {}
): Theme {
  const t = LAYERWAKE_TOKENS[mode];
  // States are told apart by icons, borders and words, not a second hue.
  const ink = {
    main: t.text,
    light: t.text,
    dark: t.text,
    contrastText: t.canvas,
  };
  return createTheme({
    palette: {
      mode,
      primary: {
        main: t.accent,
        dark: t.accentHover,
        contrastText: t.onAccent,
      },
      secondary: { main: t.text2, contrastText: t.canvas },
      error: ink,
      warning: ink,
      info: ink,
      success: ink,
      background: { default: t.canvas, paper: t.surface },
      text: { primary: t.text, secondary: t.text2, disabled: t.text3 },
      divider: t.line,
      action: {
        // Icons and unselected toggles read as secondary text (4.5:1+).
        active: t.text2,
        hover: t.accentSoft,
        selected: t.raised2,
        focus: t.accentSoft,
        // Disabled controls stay legible, like the site's own buttons.
        disabled: t.text3,
        disabledBackground: t.raised,
      },
    },
    shape: { borderRadius: 8 },
    // The page's own font, so examples match whatever site they sit in.
    typography: {
      fontFamily: 'inherit',
      button: { textTransform: 'none', fontWeight: 600 },
    },
    transitions: reducedMotion
      ? {
          create: () => 'none',
          duration: {
            shortest: 0,
            shorter: 0,
            short: 0,
            standard: 0,
            complex: 0,
            enteringScreen: 0,
            leavingScreen: 0,
          },
        }
      : { easing: { easeInOut: LAYERWAKE_EASE, easeOut: LAYERWAKE_EASE } },
    components: {
      MuiButtonBase: {
        defaultProps: { disableRipple: reducedMotion },
        styleOverrides: {
          root: {
            '&.Mui-focusVisible': {
              outline: `2px solid ${t.accentText}`,
              outlineOffset: 2,
            },
          },
        },
      },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiAvatar: {
        styleOverrides: {
          colorDefault: { backgroundColor: t.raised2, color: t.text },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          notchedOutline: { borderColor: t.lineStrong },
          root: {
            [`&:hover:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline`]:
              { borderColor: t.text3 },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': {
              borderStyle: 'dashed',
            },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: { root: { '&.Mui-error': { fontWeight: 600 } } },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: t.text, color: t.canvas, fontSize: 12 },
          arrow: { color: t.text },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { border: `1px solid ${t.lineStrong}` },
          colorError: { borderWidth: 2, borderColor: t.text },
          colorWarning: { borderStyle: 'dashed' },
        },
      },
    },
  });
}

/** `<html data-theme>`, kept current. Dark when the attribute is absent. */
function subscribeDocumentMode(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
}
const documentMode = (): ColorMode =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

export function useDocumentColorMode(): ColorMode {
  return useSyncExternalStore(
    subscribeDocumentMode,
    documentMode,
    () => 'dark'
  );
}

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
function useReducedMotionPreference(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  );
}

export function LayerwakeMui({
  children,
  mode,
}: {
  children: ReactNode;
  /** Force a theme. By default it follows `<html data-theme>`. */
  mode?: ColorMode;
}) {
  const documentColor = useDocumentColorMode();
  const reducedMotion = useReducedMotionPreference();
  const container = useContext(MuiOverlayContainer);
  const resolved = mode ?? documentColor;

  const theme = useMemo(() => {
    const base = createLayerwakeTheme(resolved, { reducedMotion });
    if (!container) return base;
    const contained = { container, disableScrollLock: true };
    return createTheme(base, {
      components: {
        MuiDialog: { defaultProps: contained },
        MuiDrawer: {
          defaultProps: { container, ModalProps: { disableScrollLock: true } },
        },
      },
    });
  }, [resolved, reducedMotion, container]);

  return (
    <ThemeProvider theme={theme}>
      {container ? (
        <GlobalStyles
          styles={{
            // Contained overlays fill their stage, not the viewport.
            '.lw-mui-stage > .MuiModal-root, .lw-mui-stage > .MuiModal-root > .MuiBackdrop-root, .lw-mui-stage .MuiDrawer-modal .MuiDrawer-paper, .lw-mui-stage .MuiSnackbar-root':
              { position: 'absolute' },
          }}
        />
      ) : null}
      <Box
        className='lw-mui'
        sx={{
          color: 'text.primary',
          fontSize: 14,
          lineHeight: 1.5,
          '&, & *, & *::before, & *::after': { boxSizing: 'border-box' },
          // Plain links get the same ring as MUI's buttons.
          '& a:focus-visible': {
            outline: `2px solid ${LAYERWAKE_TOKENS[resolved].accentText}`,
            outlineOffset: 2,
            borderRadius: '4px',
          },
        }}
      >
        {children}
      </Box>
    </ThemeProvider>
  );
}
