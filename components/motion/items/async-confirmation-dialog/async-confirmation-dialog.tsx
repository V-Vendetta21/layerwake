'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export interface AsyncConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  /** Runs the operation. Reject with an Error to show a retryable failure. */
  action: () => Promise<void>;
  onClose: (done: boolean) => void;
}

/**
 * Confirm an operation that takes time. While it runs the button shows
 * progress and can't be pressed twice, and the dialog can't be dismissed
 * half-way. A failure is explained and can be retried.
 */
export function AsyncConfirmationDialog({
  open,
  title,
  description,
  confirmLabel,
  action,
  onClose,
}: AsyncConfirmationDialogProps) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const running = useRef(false);
  const alive = useRef(true);
  const titleId = useId();
  useEffect(() => () => void (alive.current = false), []);
  useEffect(() => {
    if (open) setState('idle');
  }, [open]);

  const confirm = async () => {
    if (running.current) return; // guards a double click before re-render
    running.current = true;
    setState('busy');
    try {
      await action();
      if (alive.current) onClose(true);
    } catch (error) {
      if (!alive.current) return;
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
      setState('error');
    } finally {
      running.current = false;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => state !== 'busy' && onClose(false)}
      aria-labelledby={titleId}
      maxWidth='xs'
      fullWidth
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{description}</DialogContentText>
        {state === 'error' ? (
          <Alert severity='error' sx={{ mt: 2 }}>
            {message} Nothing was changed; you can try again.
          </Alert>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose(false)} disabled={state === 'busy'}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={confirm}
          aria-disabled={state === 'busy'}
          startIcon={
            state === 'busy' ? (
              <CircularProgress size={16} color='inherit' />
            ) : null
          }
        >
          {state === 'busy'
            ? 'Working…'
            : state === 'error'
              ? 'Try again'
              : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
