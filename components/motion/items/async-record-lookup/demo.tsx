import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AsyncRecordLookup, type LookupRecord } from './async-record-lookup';

const FLEET: LookupRecord[] = [
  { id: 'v1', label: 'Cormorant', detail: 'MXCR4 · sloop' },
  { id: 'v2', label: 'Gull Point', detail: 'MGPT2 · ketch' },
  { id: 'v3', label: 'Halyard', detail: 'MHAL9 · cutter' },
  { id: 'v4', label: 'Kestrel', detail: 'MKES1 · sloop' },
  { id: 'v5', label: 'Corsair', detail: 'MCOR7 · yawl' },
];

/** A simulated server: slower for short queries, so late answers are real. */
function fakeSearch(failing: boolean) {
  return (query: string, signal: AbortSignal) =>
    new Promise<LookupRecord[]>((resolve, reject) => {
      const delay = query.length < 3 ? 900 : 400;
      const timer = window.setTimeout(() => {
        if (failing) reject(new Error('offline'));
        else
          resolve(
            FLEET.filter((v) =>
              `${v.label} ${v.detail}`
                .toLowerCase()
                .includes(query.toLowerCase())
            )
          );
      }, delay);
      signal.addEventListener('abort', () => {
        window.clearTimeout(timer);
        reject(new Error('aborted'));
      });
    });
}

export default function Demo() {
  const [value, setValue] = useState<LookupRecord | null>(null);
  const [failing, setFailing] = useState(false);
  const search = useMemo(() => fakeSearch(failing), [failing]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 2 }}>
        <AsyncRecordLookup search={search} value={value} onChange={setValue} />
        <FormControlLabel
          control={
            <Switch
              checked={failing}
              onChange={(e) => setFailing(e.target.checked)}
            />
          }
          label='Simulate a network failure'
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          {value
            ? `Selected: ${value.label} (${value.detail})`
            : 'No vessel selected.'}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
