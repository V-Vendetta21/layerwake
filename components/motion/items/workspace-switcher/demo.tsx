import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { WorkspaceSwitcher, type Workspace } from './workspace-switcher';

const SPACES: Workspace[] = [
  { id: 'w1', name: 'Gull Point Sailing Club', plan: 'Club · 18 boats' },
  { id: 'w2', name: 'Autumn passage', plan: 'Crew · 3 boats' },
  { id: 'w3', name: 'Harbor office', plan: 'Club · 40 boats' },
  { id: 'w4', name: 'Northbay racing', plan: 'Crew · 2 boats' },
];
const CONTENT: Record<string, string> = {
  w1: 'Next event: winter series, race 3 on Sunday.',
  w2: 'Departure in 4 days. 2 kit items left to buy.',
  w3: '7 berth requests waiting for review.',
  w4: 'Results from Saturday are ready to publish.',
};

export default function Demo() {
  const [id, setId] = useState('w2');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 2 }}>
        <WorkspaceSwitcher workspaces={SPACES} value={id} onChange={setId} />
        <Box
          sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}
          role='status'
        >
          <Typography sx={{ fontWeight: 700 }}>
            {SPACES.find((w) => w.id === id)!.name}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {CONTENT[id]}
          </Typography>
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
