import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { BoundedMultilineComposer } from './bounded-multiline-composer';

export default function Demo() {
  // Posted notes stay in this preview only.
  const [notes, setNotes] = useState<string[]>([]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 440, mx: 'auto', display: 'grid', gap: 2 }}>
        <BoundedMultilineComposer
          limit={140}
          label='Log entry'
          placeholder='Wind backed to the west at noon…'
          onSubmit={(text) => setNotes((all) => [text, ...all])}
        />
        <Box
          aria-label='Posted notes'
          role='list'
          sx={{ display: 'grid', gap: 1 }}
        >
          {notes.map((note, i) => (
            <Paper
              key={notes.length - i}
              role='listitem'
              variant='outlined'
              sx={{ p: 1.5, whiteSpace: 'pre-wrap' }}
            >
              <Typography variant='body2'>{note}</Typography>
            </Paper>
          ))}
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
