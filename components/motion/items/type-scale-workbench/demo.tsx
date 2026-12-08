import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { TypeScaleWorkbench } from './type-scale-workbench';

export default function Demo() {
  const [scale, setScale] = useState({ base: 16, ratio: 1.25 });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <TypeScaleWorkbench {...scale} onChange={setScale} />
      </Box>
    </LayerwakeMui>
  );
}
