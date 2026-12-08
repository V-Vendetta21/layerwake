'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface BoundedMultilineComposerProps {
  limit: number;
  onSubmit: (text: string) => void;
  label?: string;
  placeholder?: string;
}

/**
 * A message box with a hard character limit. It counts down as you type,
 * announces the remaining room at a few thresholds (not on every key), and
 * keeps the draft if submission is not possible.
 */
export function BoundedMultilineComposer({
  limit,
  onSubmit,
  label = 'Message',
  placeholder,
}: BoundedMultilineComposerProps) {
  const [draft, setDraft] = useState('');
  const left = limit - draft.length;
  const trimmed = draft.trim();
  // Announce only at a few points so screen readers are not flooded.
  const announce =
    left === 0
      ? 'Character limit reached.'
      : left <= 20
        ? `${left} characters left.`
        : '';

  return (
    <Box
      component='form'
      onSubmit={(e) => {
        e.preventDefault();
        if (!trimmed) return;
        onSubmit(trimmed);
        setDraft('');
      }}
      sx={{ display: 'grid', gap: 1 }}
    >
      <TextField
        label={label}
        placeholder={placeholder}
        multiline
        minRows={3}
        value={draft}
        onChange={(e) => setDraft(e.target.value.slice(0, limit))}
        slotProps={{ htmlInput: { maxLength: limit } }}
        helperText={
          <Box
            component='span'
            sx={{ display: 'flex', justifyContent: 'space-between' }}
          >
            <span>
              {left === 0 ? 'Limit reached.' : 'Shift+Enter adds a line.'}
            </span>
            <span
              aria-hidden='true'
              style={{ fontWeight: left <= 20 ? 700 : 400 }}
            >
              {left} / {limit}
            </span>
          </Box>
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.closest('form')?.requestSubmit();
          }
        }}
      />
      <Typography
        role='status'
        // Screen-reader only. Note: in sx, width: 1 would mean 100%.
        sx={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap',
        }}
      >
        {announce}
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button onClick={() => setDraft('')} disabled={!draft}>
          Clear
        </Button>
        <Button type='submit' variant='contained' disabled={!trimmed}>
          Post note
        </Button>
      </Box>
    </Box>
  );
}
