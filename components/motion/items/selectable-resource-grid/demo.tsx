import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  SelectableResourceGrid,
  type Resource,
} from './selectable-resource-grid';

const FILES: Resource[] = [
  { id: 'r1', name: 'Harbor chart.pdf', kind: 'PDF', size: '2.4 MB' },
  { id: 'r2', name: 'Crew roster.xlsx', kind: 'Sheet', size: '48 KB' },
  { id: 'r3', name: 'Tide tables.csv', kind: 'CSV', size: '12 KB' },
  { id: 'r4', name: 'Hull photo.jpg', kind: 'Image', size: '3.1 MB' },
  { id: 'r5', name: 'Rigging plan.pdf', kind: 'PDF', size: '880 KB' },
  { id: 'r6', name: 'Fuel log.csv', kind: 'CSV', size: '9 KB' },
];

export default function Demo() {
  const [selected, setSelected] = useState<string[]>(['r3']);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <SelectableResourceGrid
          resources={FILES}
          selected={selected}
          onSelectedChange={setSelected}
        />
      </Box>
    </LayerwakeMui>
  );
}
