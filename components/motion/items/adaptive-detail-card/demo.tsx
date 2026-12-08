import { useState } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AdaptiveDetailCard, type CardLayout } from './adaptive-detail-card';

const DETAILS = [
  { label: 'Berth', value: 'C14', key: true },
  { label: 'Arrives', value: 'Fri 14 May, 16:00', key: true },
  { label: 'Length', value: '11.2 m' },
  { label: 'Draft', value: '1.6 m' },
  { label: 'Shore power', value: '16 A' },
  { label: 'Skipper', value: 'Ines Okafor' },
];

export default function Demo() {
  const [width, setWidth] = useState(300);
  const [layout, setLayout] = useState<CardLayout>('medium');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={width}
          onChange={(_, w) => w && setWidth(w)}
          aria-label='Container width'
        >
          <ToggleButton value={300}>300 px</ToggleButton>
          <ToggleButton value={440}>440 px</ToggleButton>
          <ToggleButton value={600}>600 px</ToggleButton>
        </ToggleButtonGroup>
        <Box sx={{ width, maxWidth: '100%' }}>
          <AdaptiveDetailCard
            title='Halyard'
            subtitle='Visitor booking, 3 nights'
            details={DETAILS}
            onLayoutChange={setLayout}
          />
        </Box>
        <Typography role='status' variant='body2' color='text.secondary'>
          Container {width} px: the card chose its {layout} layout.
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
