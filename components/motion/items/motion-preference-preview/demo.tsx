import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { MotionPreferencePreview } from './motion-preference-preview';

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <MotionPreferencePreview />
      </Box>
    </LayerwakeMui>
  );
}
