import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  SearchableTransferPanel,
  type TransferItem,
} from './searchable-transfer-panel';

const CREW: TransferItem[] = [
  'Ada Okafor',
  'Ines Duarte',
  'Tomas Berg',
  'Mei Lin',
  'Ravi Patel',
  'Sofia Rossi',
  'Jonas Weber',
  'Ama Mensah',
].map((label, i) => ({ id: `c${i}`, label }));

export default function Demo() {
  const [assigned, setAssigned] = useState<string[]>(['c1']);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 640, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <SearchableTransferPanel
          items={CREW}
          assigned={assigned}
          onChange={setAssigned}
          labels={['Crew', 'Night watch']}
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          Night watch: {assigned.length} (
          {CREW.filter((c) => assigned.includes(c.id))
            .map((c) => c.label)
            .join(', ') || 'nobody'}
          )
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
