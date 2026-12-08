'use client';

import { useId, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';

export interface Transition {
  from: string | null;
  to: string;
  at: string;
  by: string;
}

/**
 * A status chip that opens its history. From there you can move to one of
 * the next allowed states; the change is recorded as a new history entry.
 */
export function StatusHistoryPopover({
  history,
  next,
  onTransition,
  label,
}: {
  history: Transition[];
  /** Allowed next states from the current one. */
  next: Record<string, string[]>;
  onTransition: (to: string) => void;
  label: string;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = history[history.length - 1].to;
  const titleId = useId();
  // The pressed button disappears once the status changes, so keep focus
  // inside the popover (on its heading) instead of losing it to the page.
  const headingRef = useRef<HTMLElement>(null);
  return (
    <>
      <Chip
        label={current}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup='dialog'
        aria-label={`${label}: ${current}. Show history`}
        variant='outlined'
        sx={{ fontWeight: 700 }}
      />
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': titleId,
            sx: { width: 300, p: 2 },
          } as object,
        }}
      >
        <Typography
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          sx={{ fontWeight: 700, outline: 'none' }}
        >
          {label} history
        </Typography>
        <List
          dense
          aria-label='Status changes'
          sx={{ maxHeight: 180, overflow: 'auto' }}
        >
          {[...history].reverse().map((t, i) => (
            <ListItem key={`${t.at}-${i}`} disableGutters>
              <ListItemText
                primary={t.from ? `${t.from} → ${t.to}` : `Created as ${t.to}`}
                secondary={`${t.at} · ${t.by}`}
              />
            </ListItem>
          ))}
        </List>
        <Typography variant='overline' color='text.secondary'>
          Move to
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {(next[current] ?? []).map((s) => (
            <Button
              key={s}
              size='small'
              variant='outlined'
              onClick={() => {
                onTransition(s);
                requestAnimationFrame(() => headingRef.current?.focus());
              }}
            >
              {s}
            </Button>
          ))}
          {!(next[current] ?? []).length ? (
            <Typography variant='body2'>{current} is final.</Typography>
          ) : null}
        </Box>
      </Popover>
    </>
  );
}
