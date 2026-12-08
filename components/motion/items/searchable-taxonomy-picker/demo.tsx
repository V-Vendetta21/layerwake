import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  SearchableTaxonomyPicker,
  type Term,
} from './searchable-taxonomy-picker';

const TAGS: Term[] = [
  {
    id: 'safety',
    label: 'Safety',
    children: [
      { id: 'flares', label: 'Flares' },
      { id: 'lifejackets', label: 'Life jackets' },
      { id: 'liferaft', label: 'Life raft' },
    ],
  },
  {
    id: 'rigging',
    label: 'Rigging',
    children: [
      {
        id: 'running',
        label: 'Running rigging',
        children: [
          { id: 'sheets', label: 'Sheets' },
          { id: 'halyards', label: 'Halyards' },
        ],
      },
      {
        id: 'standing',
        label: 'Standing rigging',
        children: [
          { id: 'shrouds', label: 'Shrouds' },
          { id: 'forestay', label: 'Forestay' },
        ],
      },
    ],
  },
  {
    id: 'engine',
    label: 'Engine',
    children: [
      { id: 'impeller', label: 'Impeller' },
      { id: 'filters', label: 'Fuel filters' },
    ],
  },
];

export default function Demo() {
  const [value, setValue] = useState(['flares']);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto' }}>
        <SearchableTaxonomyPicker
          terms={TAGS}
          value={value}
          onChange={setValue}
          label='Maintenance tags'
        />
      </Box>
    </LayerwakeMui>
  );
}
