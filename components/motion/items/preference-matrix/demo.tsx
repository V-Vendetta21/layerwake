import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { PreferenceMatrix } from './preference-matrix';

const ROWS = [
  { id: 'weather', label: 'Weather warnings' },
  { id: 'crew', label: 'Crew messages' },
  { id: 'maintenance', label: 'Maintenance due' },
];
const CHOICES = [
  { id: 'off', label: 'Off' },
  { id: 'digest', label: 'Daily digest' },
  { id: 'instant', label: 'Instant' },
];

export default function Demo() {
  const [value, setValue] = useState<Record<string, string>>({
    weather: 'instant',
    crew: 'digest',
    maintenance: 'off',
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <PreferenceMatrix
          caption='Notification preferences'
          rows={ROWS}
          choices={CHOICES}
          value={value}
          onChange={setValue}
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          {ROWS.map(
            (r) =>
              `${r.label}: ${CHOICES.find((c) => c.id === value[r.id])?.label}`
          ).join(' · ')}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
