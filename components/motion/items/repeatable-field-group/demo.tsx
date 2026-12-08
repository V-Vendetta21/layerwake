import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  RepeatableFieldGroup,
  rowErrors,
  type LinkRow,
} from './repeatable-field-group';

export default function Demo() {
  const [rows, setRows] = useState<LinkRow[]>([
    { id: 'r1', label: 'Tide tables', url: 'https://harbor.example/tides' },
    { id: 'r2', label: 'Chart 2C', url: 'https://charts.example/2c' },
  ]);
  const valid = rows.filter((r) => Object.keys(rowErrors(r)).length === 0);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <RepeatableFieldGroup rows={rows} onChange={setRows} />
        <Typography variant='caption' color='text.secondary' role='status'>
          {valid.length} of {rows.length} links valid. Data:
        </Typography>
        <Box
          component='pre'
          sx={{
            m: 0,
            p: 1.5,
            fontSize: 12,
            borderRadius: 1,
            bgcolor: 'action.hover',
            overflow: 'auto',
          }}
        >
          {JSON.stringify(
            rows.map(({ id, label, url }) => ({ id, label, url })),
            null,
            2
          )}
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
