import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { UnitAwareMeasurementInput } from './unit-aware-measurement-input';

export default function Demo() {
  const [px, setPx] = useState(24);
  const [base, setBase] = useState(16);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 400, mx: 'auto', display: 'grid', gap: 2.5 }}>
        <TextField
          label='Root font size (px)'
          type='number'
          value={base}
          onChange={(e) => setBase(Math.max(1, Number(e.target.value) || 16))}
          slotProps={{ htmlInput: { min: 1 } }}
          size='small'
        />
        <UnitAwareMeasurementInput
          key={base}
          px={px}
          onChange={setPx}
          base={base}
        />
        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <Box sx={{ p: `${px}px`, bgcolor: 'action.hover' }}>
            <Typography variant='body2'>
              Card content with {px}px padding.
            </Typography>
          </Box>
        </Box>
        <Typography role='status' variant='body2' color='text.secondary'>
          Stored: {px} px
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
