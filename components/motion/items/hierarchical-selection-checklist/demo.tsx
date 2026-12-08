import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  HierarchicalSelectionChecklist,
  SelectionSummary,
  type ChecklistGroup,
} from './hierarchical-selection-checklist';

const GROUPS: ChecklistGroup[] = [
  {
    id: 'deck',
    label: 'Deck checks',
    items: [
      { id: 'lines', label: 'Lines coiled' },
      { id: 'hatches', label: 'Hatches closed' },
      { id: 'fenders', label: 'Fenders stowed' },
    ],
  },
  {
    id: 'engine',
    label: 'Engine checks',
    items: [
      { id: 'oil', label: 'Oil level' },
      { id: 'coolant', label: 'Coolant' },
      { id: 'impeller', label: 'Raw-water flow' },
    ],
  },
];

export default function Demo() {
  const [value, setValue] = useState<string[]>(['lines']);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 1 }}>
        <HierarchicalSelectionChecklist
          groups={GROUPS}
          value={value}
          onChange={setValue}
        />
        <SelectionSummary groups={GROUPS} value={value} />
      </Box>
    </LayerwakeMui>
  );
}
