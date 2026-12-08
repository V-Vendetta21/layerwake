import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { LayerwakeMui } from '../../shared/mui-theme';
import { FocusPathPreview } from './focus-path-preview';

export default function Demo() {
  // A common bug: CSS row-reverse puts Save visually first but last in Tab order.
  const [reversed, setReversed] = useState(true);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', display: 'grid', gap: 1 }}>
        <FormControlLabel
          control={
            <Switch
              checked={reversed}
              onChange={(e) => setReversed(e.target.checked)}
            />
          }
          label='Buttons use row-reverse'
        />
        <FocusPathPreview label='Booking form'>
          <Box sx={{ display: 'grid', gap: 1.5 }}>
            <TextField
              size='small'
              label='Boat name'
              slotProps={{ htmlInput: { 'aria-label': 'Boat name' } }}
            />
            <TextField
              size='small'
              label='Nights'
              slotProps={{ htmlInput: { 'aria-label': 'Nights' } }}
            />
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                justifyContent: 'flex-end',
                flexDirection: reversed ? 'row-reverse' : 'row',
              }}
            >
              <Button size='small'>Cancel</Button>
              <Button size='small' variant='contained'>
                Save
              </Button>
            </Box>
          </Box>
        </FocusPathPreview>
      </Box>
    </LayerwakeMui>
  );
}
