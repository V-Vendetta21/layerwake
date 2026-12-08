import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { RecipientEntryField, type Recipient } from './recipient-entry-field';

// Fictional contacts on a reserved example domain.
const CONTACTS: Recipient[] = [
  { id: 'c1', name: 'Ada Okafor', email: 'ada@crew.example' },
  { id: 'c2', name: 'Ines Duarte', email: 'ines@crew.example' },
  { id: 'c3', name: 'Tomas Berg', email: 'tomas@crew.example' },
  { id: 'c4', name: 'Harbor Office', email: 'office@harbor.example' },
];

export default function Demo() {
  const [to, setTo] = useState<Recipient[]>([CONTACTS[0]]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <RecipientEntryField contacts={CONTACTS} value={to} onChange={setTo} />
        <Typography role='status' variant='body2' color='text.secondary'>
          {to.length} recipient{to.length === 1 ? '' : 's'}:{' '}
          {to.map((r) => r.email).join(', ') || 'none'}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
