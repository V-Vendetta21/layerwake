import { useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { SavedSearchPresets, type Preset } from './saved-search-presets';

interface Filters {
  query: string;
  status: 'all' | 'open' | 'done';
}
const TASKS = [
  { title: 'Replace jib sheet', status: 'open' },
  { title: 'Service winches', status: 'done' },
  { title: 'Order chart 2C', status: 'open' },
  { title: 'Check life jackets', status: 'done' },
];

export default function Demo() {
  const [filters, setFilters] = useState<Filters>({ query: '', status: 'all' });
  const [presets, setPresets] = useState<Preset<Filters>[]>([
    { id: 'p1', name: 'Open work', filters: { query: '', status: 'open' } },
  ]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const change = (next: Filters) => {
    setFilters(next);
    setActiveId(null); // edited, so no longer the saved search
  };
  const shown = TASKS.filter(
    (t) =>
      (filters.status === 'all' || t.status === filters.status) &&
      t.title.toLowerCase().includes(filters.query.toLowerCase())
  );
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', display: 'grid', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size='small'
            label='Search tasks'
            value={filters.query}
            onChange={(e) => change({ ...filters, query: e.target.value })}
            sx={{ flex: 1 }}
          />
          <TextField
            select
            size='small'
            label='Status'
            value={filters.status}
            onChange={(e) =>
              change({
                ...filters,
                status: e.target.value as Filters['status'],
              })
            }
            sx={{ width: 120 }}
          >
            <MenuItem value='all'>All</MenuItem>
            <MenuItem value='open'>Open</MenuItem>
            <MenuItem value='done'>Done</MenuItem>
          </TextField>
        </Box>
        <SavedSearchPresets
          presets={presets}
          onPresetsChange={setPresets}
          current={filters}
          activeId={activeId}
          onApply={(p) => {
            setFilters(p.filters);
            setActiveId(p.id);
          }}
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          {shown.length} task{shown.length === 1 ? '' : 's'}:{' '}
          {shown.map((t) => t.title).join(', ') || 'none'}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
