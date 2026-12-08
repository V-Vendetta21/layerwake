import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  SelectableDonutBreakdown,
  type Slice,
} from './selectable-donut-breakdown';

const COSTS: Slice[] = [
  {
    id: 'berth',
    label: 'Berthing',
    value: 1450,
    detail: 'Annual berth plus three visitor nights.',
  },
  {
    id: 'fuel',
    label: 'Fuel',
    value: 620,
    detail: 'About 2.4 litres an hour of motoring.',
  },
  {
    id: 'gear',
    label: 'Gear',
    value: 880,
    detail: 'New jib sheet, impeller and flares.',
  },
  {
    id: 'insurance',
    label: 'Insurance',
    value: 540,
    detail: 'Third party and hull cover.',
  },
];

export default function Demo() {
  const [value, setValue] = useState<string | null>('fuel');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <SelectableDonutBreakdown
          title='Season costs (EUR)'
          unit='EUR'
          slices={COSTS}
          value={value}
          onChange={setValue}
        />
      </Box>
    </LayerwakeMui>
  );
}
