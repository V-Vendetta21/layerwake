import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { InlineRenameRow } from './inline-rename-row';

export default function Demo() {
  const [files, setFiles] = useState([
    { id: 'f1', name: 'Passage plan', meta: 'Edited today' },
    { id: 'f2', name: 'Crew roster', meta: 'Edited Monday' },
    { id: 'f3', name: 'Fuel log', meta: 'Edited last week' },
  ]);
  const [last, setLast] = useState('No changes yet.');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <Paper variant='outlined'>
          {files.map((file) => (
            <InlineRenameRow
              key={file.id}
              value={file.name}
              meta={file.meta}
              validate={(name) =>
                files.some(
                  (f) =>
                    f.id !== file.id &&
                    f.name.toLowerCase() === name.toLowerCase()
                )
                  ? `“${name}” is already used.`
                  : null
              }
              onRename={(name) => {
                setFiles((all) =>
                  all.map((f) => (f.id === file.id ? { ...f, name } : f))
                );
                setLast(`Renamed “${file.name}” to “${name}”.`);
              }}
            />
          ))}
        </Paper>
        <Typography role='status' variant='body2' color='text.secondary'>
          {last}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
