'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import EditOutlined from '@mui/icons-material/EditOutlined';

export interface InlineRenameRowProps {
  value: string;
  onRename: (value: string) => void;
  /** Reject names already in use, for example. Return a message or null. */
  validate?: (value: string) => string | null;
  meta?: string;
}

/**
 * A row that turns into a field to rename. Enter saves, Escape cancels and
 * keeps the old name, and focus returns to the rename button either way.
 */
export function InlineRenameRow({
  value,
  onRename,
  validate,
  meta,
}: InlineRenameRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const button = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const trimmed = draft.trim();
  const error = !trimmed
    ? 'A name is required.'
    : trimmed === value
      ? null
      : (validate?.(trimmed) ?? null);

  useEffect(() => {
    if (!editing && returnFocus.current) {
      returnFocus.current = false;
      button.current?.focus();
    }
  }, [editing]);

  const finish = (save: boolean) => {
    if (save) {
      if (error) return;
      if (trimmed !== value) onRename(trimmed);
    }
    returnFocus.current = true;
    setEditing(false);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        minHeight: 56,
        px: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      {editing ? (
        <>
          <TextField
            autoFocus
            size='small'
            label='Name'
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') finish(true);
              if (e.key === 'Escape') {
                e.stopPropagation();
                finish(false);
              }
            }}
            error={!!error}
            helperText={error ?? 'Enter to save, Escape to cancel'}
            sx={{ flex: 1, my: 1 }}
          />
          <Tooltip title='Save name'>
            <span>
              <IconButton
                aria-label='Save name'
                onClick={() => finish(true)}
                disabled={!!error}
              >
                <Check fontSize='small' />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title='Cancel'>
            <IconButton
              aria-label='Cancel renaming'
              onClick={() => finish(false)}
            >
              <Close fontSize='small' />
            </IconButton>
          </Tooltip>
        </>
      ) : (
        <>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
              {value}
            </Typography>
            {meta ? (
              <Typography variant='caption' color='text.secondary'>
                {meta}
              </Typography>
            ) : null}
          </Box>
          <Tooltip title='Rename'>
            <IconButton
              ref={button}
              aria-label={`Rename ${value}`}
              onClick={() => {
                setDraft(value);
                setEditing(true);
              }}
            >
              <EditOutlined fontSize='small' />
            </IconButton>
          </Tooltip>
        </>
      )}
    </Box>
  );
}
