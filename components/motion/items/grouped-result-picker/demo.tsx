import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  GroupedResultPicker,
  type GroupedRecord,
} from './grouped-result-picker';

const RECORDS: GroupedRecord[] = [
  {
    id: 'f1',
    group: 'Files',
    label: 'Harbor chart.pdf',
    detail: 'Updated today · 2.4 MB',
  },
  {
    id: 'f2',
    group: 'Files',
    label: 'Crew roster.xlsx',
    detail: 'Updated Monday · 48 KB',
  },
  {
    id: 'f3',
    group: 'Files',
    label: 'Tide tables 2027.csv',
    detail: 'Updated last week · 12 KB',
  },
  { id: 'p1', group: 'People', label: 'Ada Okafor', detail: 'Navigator' },
  { id: 'p2', group: 'People', label: 'Ines Duarte', detail: 'Skipper' },
  { id: 'p3', group: 'People', label: 'Tomas Berg', detail: 'Engineer' },
  {
    id: 'j1',
    group: 'Projects',
    label: 'Autumn passage',
    detail: '6 legs · 3 crew',
  },
  { id: 'j2', group: 'Projects', label: 'Hull refit', detail: 'Due in March' },
];

const SINGULAR: Record<string, string> = {
  Files: 'file',
  People: 'person',
  Projects: 'project',
};

export default function Demo() {
  const [value, setValue] = useState<GroupedRecord | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 2 }}>
        <GroupedResultPicker
          records={RECORDS}
          value={value}
          onChange={setValue}
          groupOrder={['Files', 'People', 'Projects']}
        />
        <Paper variant='outlined' sx={{ p: 2 }} role='status'>
          {value ? (
            <>
              <Typography variant='overline' color='text.secondary'>
                Selected {SINGULAR[value.group] ?? 'record'}
              </Typography>
              <Typography sx={{ fontWeight: 700 }}>{value.label}</Typography>
              <Typography variant='body2' color='text.secondary'>
                {value.detail}
              </Typography>
            </>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              Nothing selected yet. Type “a” to see all three groups.
            </Typography>
          )}
        </Paper>
      </Box>
    </LayerwakeMui>
  );
}
