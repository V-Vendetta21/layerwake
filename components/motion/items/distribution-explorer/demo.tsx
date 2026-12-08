import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { DistributionExplorer } from './distribution-explorer';

// Fixture samples: wind speeds logged on two passages, in knots.
const SAMPLES = {
  'Autumn passage': [
    8, 9, 11, 12, 12, 13, 14, 14, 15, 15, 16, 17, 18, 19, 21, 22,
  ],
  'Spring shakedown': [4, 5, 5, 6, 7, 7, 8, 8, 9, 10, 10, 11, 13],
};

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <DistributionExplorer samples={SAMPLES} unit='kn' />
      </Box>
    </LayerwakeMui>
  );
}
