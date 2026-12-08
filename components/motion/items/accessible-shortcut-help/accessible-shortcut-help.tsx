'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Shortcut {
  keys: string[];
  action: string;
  group: string;
}

/**
 * A searchable list of keyboard shortcuts in a dialog. It opens from a
 * button or with “?” (unless you are typing in a field), and closing it puts
 * focus back where it was.
 */
export function AccessibleShortcutHelp({
  shortcuts,
}: {
  shortcuts: Shortcut[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const scope = root.current?.closest('[data-shortcut-scope]') ?? document;
    const onKey = (e: Event) => {
      const k = e as KeyboardEvent;
      const target = k.target as HTMLElement;
      if (
        k.key === '?' &&
        !target.closest('input, textarea, [contenteditable=true]')
      ) {
        k.preventDefault();
        setOpen(true);
      }
    };
    scope.addEventListener('keydown', onKey);
    return () => scope.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const shown = shortcuts.filter(
    (s) =>
      !q ||
      `${s.action} ${s.keys.join(' ')} ${s.group}`.toLowerCase().includes(q)
  );
  const groups = [...new Set(shown.map((s) => s.group))];

  return (
    <Box ref={root}>
      <Button ref={button} variant='outlined' onClick={() => setOpen(true)}>
        Keyboard shortcuts{' '}
        <Chip size='small' label='?' sx={{ ml: 1, height: 20 }} />
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setQuery('');
        }}
        fullWidth
        maxWidth='xs'
        aria-labelledby={titleId}
      >
        <DialogTitle id={titleId}>Keyboard shortcuts</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 1.5 }}>
          <TextField
            autoFocus
            size='small'
            label='Search shortcuts'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ mt: 0.5 }}
          />
          <Typography role='status' variant='caption' color='text.secondary'>
            {shown.length} of {shortcuts.length} shortcuts
          </Typography>
          {groups.map((g) => (
            <Box key={g}>
              <Typography variant='overline' color='text.secondary'>
                {g}
              </Typography>
              <Table size='small' aria-label={g}>
                <TableBody>
                  {shown
                    .filter((s) => s.group === g)
                    .map((s) => (
                      <TableRow key={s.action}>
                        <TableCell sx={{ pl: 0 }}>{s.action}</TableCell>
                        <TableCell
                          align='right'
                          sx={{ pr: 0, whiteSpace: 'nowrap' }}
                        >
                          {s.keys.map((k, i) => (
                            <span key={k}>
                              {i > 0 ? ' then ' : ''}
                              <Box
                                component='kbd'
                                sx={{
                                  px: 0.75,
                                  py: 0.25,
                                  border: 1,
                                  borderColor: 'divider',
                                  borderRadius: 0.75,
                                  fontFamily: 'inherit',
                                  fontSize: 12,
                                }}
                              >
                                {k}
                              </Box>
                            </span>
                          ))}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </Box>
          ))}
          {!shown.length ? (
            <Typography variant='body2'>
              No shortcut matches “{query}”.
            </Typography>
          ) : null}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
