import { useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { LocalAutosaveEditor } from './local-autosave-editor';

export default function Demo() {
  const [failing, setFailing] = useState(false);
  const [stored, setStored] = useState(
    'Anchor at Gull Point if the wind backs.'
  );
  const failingRef = useRef(failing);
  failingRef.current = failing;
  // A simulated store: 500 ms per save, failing when the switch is on.
  const save = useMemo(
    () => (text: string) =>
      new Promise<void>((resolve, reject) =>
        window.setTimeout(() => {
          if (failingRef.current) reject(new Error('offline'));
          else {
            setStored(text);
            resolve();
          }
        }, 500)
      ),
    []
  );
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 440, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <LocalAutosaveEditor
          initial={stored}
          save={save}
          label='Passage notes'
        />
        <FormControlLabel
          control={
            <Switch
              checked={failing}
              onChange={(e) => setFailing(e.target.checked)}
            />
          }
          label='Simulate failed saves'
        />
        <Typography variant='caption' color='text.secondary'>
          Stored copy: “{stored}”
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
