import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AccessibleDensityPresets } from './accessible-density-presets';

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto' }}>
        <AccessibleDensityPresets
          rows={[
            'Halyard, berth C14',
            'Kestrel, berth D02',
            'Cormorant, berth A07',
          ]}
        />
      </Box>
    </LayerwakeMui>
  );
}
