import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ResponsiveSlotComposer } from './responsive-slot-composer';

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <ResponsiveSlotComposer
          initial={{
            phone: { columns: 1, hidden: ['aside'] },
            tablet: { columns: 2, hidden: [] },
            desktop: { columns: 3, hidden: [] },
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
