import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { FieldConflictResolver } from './field-conflict-resolver';

const FIELDS = [
  { id: 'title', label: 'Title' },
  { id: 'departure', label: 'Departure' },
  { id: 'anchorage', label: 'First anchorage' },
  { id: 'notes', label: 'Notes' },
];
const MINE = {
  title: 'Autumn passage',
  departure: 'Sat 06:00',
  anchorage: 'Gull Point',
  notes: 'Reef early near the headland.',
};
const THEIRS = {
  title: 'Autumn passage',
  departure: 'Sat 07:30',
  anchorage: 'Northbay',
  notes: 'Reef early near the headland.',
};

export default function Demo() {
  const [saved, setSaved] = useState<typeof MINE | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        {saved ? (
          <Alert
            severity='success'
            onClose={() => setSaved(null)}
            role='status'
          >
            Saved: departs {saved.departure}, first anchorage {saved.anchorage}.
          </Alert>
        ) : (
          <FieldConflictResolver
            fields={FIELDS}
            mine={MINE}
            theirs={THEIRS}
            theirAuthor='Ines'
            onResolve={setSaved}
          />
        )}
      </Box>
    </LayerwakeMui>
  );
}
