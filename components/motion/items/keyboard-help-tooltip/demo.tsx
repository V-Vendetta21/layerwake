import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { LayerwakeMui } from '../../shared/mui-theme';
import { KeyboardHelpTooltip } from './keyboard-help-tooltip';

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 380,
          mx: 'auto',
          display: 'flex',
          gap: 1,
          alignItems: 'flex-start',
        }}
      >
        <TextField
          label='Safe depth (m)'
          defaultValue='2.4'
          size='small'
          sx={{ flex: 1 }}
        />
        <KeyboardHelpTooltip
          label='safe depth'
          short='Minimum water under the keel.'
        >
          Draft plus a margin for swell and chart error. For this boat: 1.6 m
          draft + 0.8 m margin = 2.4 m.
        </KeyboardHelpTooltip>
      </Box>
    </LayerwakeMui>
  );
}
