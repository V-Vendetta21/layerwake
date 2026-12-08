import Box from '@mui/material/Box';
import {
  LAYERWAKE_TOKENS,
  LayerwakeMui,
  useDocumentColorMode,
} from '../../shared/mui-theme';
import { ThemeContrastInspector } from './theme-contrast-inspector';

export default function Demo() {
  const mode = useDocumentColorMode();
  const t = LAYERWAKE_TOKENS[mode];
  const tokens = {
    text: t.text,
    text2: t.text2,
    text3: t.text3,
    accent: t.accent,
    canvas: t.canvas,
    surface: t.surface,
    raised: t.raised,
    raised2: t.raised2,
    line: t.line,
  };
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        {/* Keyed by mode so the pair restarts from the new theme's tokens. */}
        <ThemeContrastInspector
          key={mode}
          tokens={tokens}
          initial={[t.text2, t.surface]}
        />
      </Box>
    </LayerwakeMui>
  );
}
