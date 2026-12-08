import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { InteractionStateMatrix } from './interaction-state-matrix';

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <InteractionStateMatrix />
      </Box>
    </LayerwakeMui>
  );
}
