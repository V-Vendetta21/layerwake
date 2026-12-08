import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { UnsavedChangesDialog } from './unsaved-changes-dialog';

export default function Demo() {
  const [panel, setPanel] = useState<'notes' | 'crew'>('notes');
  const [saved, setSaved] = useState('Reef early near the headland.');
  const [draft, setDraft] = useState(saved);
  const [pending, setPending] = useState<'notes' | 'crew' | null>(null);
  const dirty = draft !== saved;
  const go = (next: 'notes' | 'crew') =>
    dirty && panel === 'notes' && next !== 'notes'
      ? setPending(next)
      : setPanel(next);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <Tabs value={panel} onChange={(_, v) => go(v)} aria-label='Panels'>
          <Tab value='notes' label={`Notes${dirty ? ' •' : ''}`} />
          <Tab value='crew' label='Crew' />
        </Tabs>
        {panel === 'notes' ? (
          <TextField
            label='Passage notes'
            multiline
            minRows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            helperText={dirty ? 'Unsaved changes' : 'Saved'}
          />
        ) : (
          <Box>
            <Typography>Ada, Ines and Tomas.</Typography>
            <Button size='small' onClick={() => setPanel('notes')}>
              Back to notes
            </Button>
          </Box>
        )}
        <Typography role='status' variant='caption' color='text.secondary'>
          Saved notes: “{saved}”
        </Typography>
        <UnsavedChangesDialog
          open={pending !== null}
          summary={`Your edit to the passage notes (${draft.length} characters) isn’t saved.`}
          onKeepEditing={() => setPending(null)}
          onDiscard={() => {
            setDraft(saved);
            setPanel(pending!);
            setPending(null);
          }}
          onSave={() => {
            setSaved(draft);
            setPanel(pending!);
            setPending(null);
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
