import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { CardChoiceGroup } from './card-choice-group';

const PRESETS = [
  {
    id: 'draft',
    title: 'Draft',
    detail: 'Fast preview at screen resolution.',
    meta: '1×',
  },
  {
    id: 'print',
    title: 'Print',
    detail: 'High resolution with crop marks.',
    meta: '3×',
  },
  {
    id: 'archive',
    title: 'Archive',
    detail: 'Lossless, with source layers kept.',
    meta: 'Lossless',
  },
];

export default function Demo() {
  const [value, setValue] = useState('print');
  const chosen = PRESETS.find((p) => p.id === value)!;
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 2 }}>
        <CardChoiceGroup
          name='render-preset'
          legend='Rendering preset'
          choices={PRESETS}
          value={value}
          onChange={setValue}
        />
        <Typography role='status' variant='body2'>
          Export with <strong>{chosen.title}</strong>: {chosen.detail}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
