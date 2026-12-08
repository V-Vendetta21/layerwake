import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { PresetCustomValueSelector } from './preset-custom-value-selector';

export default function Demo() {
  const [gap, setGap] = useState(16);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 2 }}>
        <PresetCustomValueSelector
          label='Gap'
          unit='px'
          presets={[4, 8, 16, 24, 32]}
          value={gap}
          onChange={setGap}
          max={96}
        />
        <Typography role='status' sx={{ fontWeight: 600 }}>
          Resolved gap: {gap} px
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: `${gap}px`,
            transition: (t) => t.transitions.create('gap'),
          }}
          aria-hidden='true'
        >
          {[1, 2, 3].map((i) => (
            <Box
              key={i}
              sx={{
                flex: 1,
                height: 48,
                borderRadius: 1,
                bgcolor: 'action.selected',
              }}
            />
          ))}
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
