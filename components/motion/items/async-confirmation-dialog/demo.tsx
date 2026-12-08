import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AsyncConfirmationDialog } from './async-confirmation-dialog';

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [fail, setFail] = useState(true);
  const [calls, setCalls] = useState(0);
  const [result, setResult] = useState('The 2025 logbook is still here.');
  const failRef = useRef(fail);
  failRef.current = fail;
  // Simulated: an 800 ms request that fails while the switch is on.
  const archive = () =>
    new Promise<void>((resolve, reject) => {
      setCalls((n) => n + 1);
      window.setTimeout(
        () =>
          failRef.current
            ? reject(new Error('The archive service didn’t respond.'))
            : resolve(),
        800
      );
    });
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 380,
          mx: 'auto',
          display: 'grid',
          gap: 1.5,
          justifyItems: 'start',
        }}
      >
        <Button variant='outlined' onClick={() => setOpen(true)}>
          Archive 2025 logbook
        </Button>
        <FormControlLabel
          control={
            <Switch
              checked={fail}
              onChange={(e) => setFail(e.target.checked)}
            />
          }
          label='Simulate a failure'
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          {result} Requests sent: {calls}.
        </Typography>
        <AsyncConfirmationDialog
          open={open}
          title='Archive the 2025 logbook?'
          description='Entries become read-only. You can restore them later.'
          confirmLabel='Archive'
          action={archive}
          onClose={(done) => {
            setOpen(false);
            if (done) setResult('The 2025 logbook is archived.');
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
