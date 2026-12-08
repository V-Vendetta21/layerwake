'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';

export type SaveState = 'saved' | 'pending' | 'saving' | 'error';

export interface LocalAutosaveEditorProps {
  initial: string;
  /** Persists a version. Reject to show the error state. */
  save: (text: string) => Promise<void>;
  label?: string;
  delayMs?: number;
}

const LABEL: Record<SaveState, string> = {
  saved: 'Saved',
  pending: 'Unsaved changes',
  saving: 'Saving…',
  error: 'Not saved',
};

/**
 * Saves a short while after typing stops. Only the newest draft is ever
 * marked saved: a save that finishes after more typing leaves the state at
 * "Unsaved changes" and another save follows. A failed save keeps the draft
 * and offers Retry.
 */
export function LocalAutosaveEditor({
  initial,
  save,
  label = 'Notes',
  delayMs = 800,
}: LocalAutosaveEditorProps) {
  const [text, setText] = useState(initial);
  const [state, setState] = useState<SaveState>('saved');
  const savedText = useRef(initial);
  const latest = useRef(initial);
  const timer = useRef<number | undefined>(undefined);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
      window.clearTimeout(timer.current);
    },
    []
  );

  const run = async () => {
    const version = latest.current;
    setState('saving');
    try {
      await save(version);
      if (!alive.current) return;
      savedText.current = version;
      setState(latest.current === version ? 'saved' : 'pending');
      if (latest.current !== version) schedule();
    } catch {
      if (alive.current) setState('error');
    }
  };
  const schedule = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(run, delayMs);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip
          size='small'
          label={LABEL[state]}
          variant={state === 'saved' ? 'outlined' : 'filled'}
          role='status'
          aria-live='polite'
        />
        {state === 'error' ? (
          <Button size='small' onClick={run}>
            Retry save
          </Button>
        ) : null}
      </Box>
      <TextField
        label={label}
        multiline
        minRows={4}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          latest.current = e.target.value;
          if (e.target.value === savedText.current) {
            window.clearTimeout(timer.current);
            setState('saved');
          } else {
            setState('pending');
            schedule();
          }
        }}
        helperText='Saves automatically when you pause.'
      />
    </Box>
  );
}
