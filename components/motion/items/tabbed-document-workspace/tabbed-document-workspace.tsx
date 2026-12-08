'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';

export interface Doc {
  id: string;
  title: string;
  body: string;
}

/**
 * Open documents as tabs. Closing the active tab selects its right-hand
 * neighbour (or the left one at the end) and moves focus there, so the
 * keyboard never lands on nothing. Delete closes the focused tab.
 */
export function TabbedDocumentWorkspace({
  library,
  initial,
}: {
  library: Doc[];
  initial: string[];
}) {
  const [open, setOpen] = useState(initial);
  const [active, setActive] = useState(initial[0] ?? null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const tabRefs = useRef(new Map<string, HTMLElement>());
  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    if (focusNext.current) {
      tabRefs.current.get(focusNext.current)?.focus();
      focusNext.current = null;
    }
  });

  const close = (id: string) => {
    const i = open.indexOf(id);
    const rest = open.filter((x) => x !== id);
    if (id === active) {
      const next = rest[i] ?? rest[i - 1] ?? null;
      setActive(next);
      focusNext.current = next;
    }
    setOpen(rest);
  };
  const closed = library.filter((d) => !open.includes(d.id));
  const doc = library.find((d) => d.id === active);

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {open.length ? (
          <Tabs
            value={active}
            onChange={(_, v) => setActive(v)}
            variant='scrollable'
            aria-label='Open documents'
            sx={{ flex: 1, minHeight: 44 }}
          >
            {open.map((id) => {
              const d = library.find((x) => x.id === id)!;
              return (
                <Tab
                  key={id}
                  value={id}
                  ref={(el: HTMLDivElement | null) => {
                    if (el) tabRefs.current.set(id, el);
                    else tabRefs.current.delete(id);
                  }}
                  onKeyDown={(e) => e.key === 'Delete' && close(id)}
                  sx={{ minHeight: 44, pr: 0.5 }}
                  label={
                    <Box
                      component='span'
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      {d.title}
                      <IconButton
                        component='span'
                        size='small'
                        tabIndex={-1}
                        aria-label={`Close ${d.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          close(id);
                        }}
                      >
                        <Close sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Box>
                  }
                />
              );
            })}
          </Tabs>
        ) : (
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ flex: 1, px: 2 }}
          >
            No documents open
          </Typography>
        )}
        <IconButton
          aria-label='Open a document'
          aria-haspopup='menu'
          onClick={(e) => setAnchor(e.currentTarget)}
          disabled={!closed.length}
        >
          <Add />
        </IconButton>
        <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
          {closed.map((d) => (
            <MenuItem
              key={d.id}
              onClick={() => {
                setOpen([...open, d.id]);
                setActive(d.id);
                focusNext.current = d.id;
                setAnchor(null);
              }}
            >
              {d.title}
            </MenuItem>
          ))}
        </Menu>
      </Box>
      <Box
        role='tabpanel'
        aria-label={doc?.title ?? 'Empty'}
        sx={{ p: 2, minHeight: 120 }}
      >
        {doc ? (
          <>
            <Typography sx={{ fontWeight: 700 }}>{doc.title}</Typography>
            <Typography variant='body2' color='text.secondary'>
              {doc.body}
            </Typography>
          </>
        ) : (
          <Button
            onClick={(e) => setAnchor(e.currentTarget)}
            disabled={!closed.length}
          >
            Open a document
          </Button>
        )}
      </Box>
    </Box>
  );
}
