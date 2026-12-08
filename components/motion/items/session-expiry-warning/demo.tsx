import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { SessionExpiryWarning } from './session-expiry-warning';

// A simulated 10-minute session that runs 30× faster, warning at 2 minutes.
const SESSION = 10 * 60 * 1000;
const SPEED = 30;

export default function Demo() {
  const [remaining, setRemaining] = useState(SESSION - 7 * 60 * 1000);
  // It waits for a press, so the warning never pops up while you scroll past.
  const [state, setState] = useState<'idle' | 'in' | 'out'>('idle');
  const [draft, setDraft] = useState('Anchor at Gull Point');
  useEffect(() => {
    if (state !== 'in') return;
    const timer = window.setInterval(
      () => setRemaining((r) => Math.max(0, r - (1000 * SPEED) / 4)),
      250
    );
    return () => window.clearInterval(timer);
  }, [state]);
  useEffect(() => {
    if (remaining === 0) setState('out');
  }, [remaining]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 400, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <TextField
          label='Draft log entry'
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Typography role='status' variant='body2'>
          {state === 'in'
            ? `Signed in (simulated), ${Math.ceil(remaining / 60000)} min left`
            : state === 'idle'
              ? 'Not started. The simulated session runs 30 times faster.'
              : 'Signed out. Your draft was kept.'}
        </Typography>
        {state === 'idle' ? (
          <Button
            variant='outlined'
            onClick={() => setState('in')}
            sx={{ justifySelf: 'start' }}
          >
            Start the simulated session
          </Button>
        ) : null}
        {state === 'out' ? (
          <Button
            variant='outlined'
            onClick={() => {
              setRemaining(SESSION);
              setState('in');
            }}
            sx={{ justifySelf: 'start' }}
          >
            Sign in again
          </Button>
        ) : null}
        <SessionExpiryWarning
          remaining={state === 'in' ? remaining : 0}
          warnAt={2 * 60 * 1000}
          onExtend={() => setRemaining(SESSION)}
          onSignOut={() => {
            setRemaining(0);
            setState('out');
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
