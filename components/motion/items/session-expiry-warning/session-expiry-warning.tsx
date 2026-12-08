'use client';

import { useEffect, useId, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';

export interface SessionExpiryWarningProps {
  /** Milliseconds left in the session. */
  remaining: number;
  /** Show the warning when this much time is left. */
  warnAt: number;
  onExtend: () => void;
  onSignOut: () => void;
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * Warns before a session ends, with a countdown and a clear choice: stay
 * signed in or sign out. The countdown is announced once a minute, not every
 * second. Escape and clicking outside mean “stay signed in”.
 *
 * A Layerwake original, composed from MUI Dialog and LinearProgress.
 */
export function SessionExpiryWarning({
  remaining,
  warnAt,
  onExtend,
  onSignOut,
}: SessionExpiryWarningProps) {
  const open = remaining > 0 && remaining <= warnAt;
  const titleId = useId();
  const [announced, setAnnounced] = useState('');
  const minute = Math.ceil(remaining / 60000);
  useEffect(() => {
    if (open)
      setAnnounced(`About ${minute} minute${minute === 1 ? '' : 's'} left.`);
  }, [open, minute]);

  return (
    <Dialog
      open={open}
      onClose={onExtend}
      aria-labelledby={titleId}
      maxWidth='xs'
      fullWidth
    >
      <DialogTitle id={titleId}>Your session is about to end</DialogTitle>
      <DialogContent>
        <DialogContentText>
          You’ll be signed out in{' '}
          <Typography
            component='strong'
            sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}
          >
            {mmss(remaining)}
          </Typography>
          . Your draft is kept either way.
        </DialogContentText>
        <LinearProgress
          variant='determinate'
          value={(remaining / warnAt) * 100}
          sx={{ mt: 2 }}
          aria-label='Time left'
        />
        <Typography
          role='status'
          sx={{
            position: 'absolute',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
            clipPath: 'inset(50%)',
          }}
        >
          {announced}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onSignOut}>Sign out now</Button>
        <Button variant='contained' autoFocus onClick={onExtend}>
          Stay signed in
        </Button>
      </DialogActions>
    </Dialog>
  );
}
