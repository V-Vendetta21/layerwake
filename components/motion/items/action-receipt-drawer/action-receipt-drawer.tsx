'use client';

import { useId, useRef } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import Close from '@mui/icons-material/Close';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';

export interface Receipt {
  id: string;
  /** What happened, in the past tense. */
  summary: string;
  detail: string;
  at: string;
  /** Present while the action can still be undone. */
  undo?: () => void;
  undone?: boolean;
}

/**
 * A record of what the app just did on your behalf. Each action leaves a
 * receipt with its details, a reference and, while possible, Undo. The
 * drawer opens from a button that counts unread receipts.
 * A Layerwake original, composed from MUI Drawer and List.
 */
export function ActionReceiptDrawer({
  receipts,
  open,
  onOpenChange,
  unread,
}: {
  receipts: Receipt[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unread: number;
}) {
  const titleId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button
        ref={trigger}
        variant='outlined'
        size='small'
        onClick={() => onOpenChange(true)}
        startIcon={
          <Badge badgeContent={unread} color='primary'>
            <ReceiptLongOutlined fontSize='small' />
          </Badge>
        }
        aria-label={`Receipts${unread ? `, ${unread} new` : ''}`}
      >
        Receipts
      </Button>
      <Drawer
        anchor='right'
        open={open}
        onClose={() => onOpenChange(false)}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': titleId,
            sx: { width: 300, maxWidth: '90%' },
          } as object,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1.5,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Typography id={titleId} sx={{ fontWeight: 700 }}>
            Receipts
          </Typography>
          <IconButton
            size='small'
            aria-label='Close receipts'
            onClick={() => onOpenChange(false)}
          >
            <Close fontSize='small' />
          </IconButton>
        </Box>
        {receipts.length ? (
          <List dense aria-label='Recent actions' sx={{ overflow: 'auto' }}>
            {receipts.map((r) => (
              <ListItem
                key={r.id}
                divider
                sx={{ display: 'grid', gap: 0.5, alignItems: 'start' }}
              >
                <Typography
                  variant='body2'
                  sx={{
                    fontWeight: 700,
                    textDecoration: r.undone ? 'line-through' : 'none',
                  }}
                >
                  {r.summary}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {r.detail} · {r.at} · Ref {r.id}
                </Typography>
                {r.undone ? (
                  <Typography variant='caption' sx={{ fontWeight: 700 }}>
                    Undone
                  </Typography>
                ) : r.undo ? (
                  <Button
                    size='small'
                    onClick={r.undo}
                    sx={{ justifySelf: 'start', minWidth: 0, px: 1 }}
                    aria-label={`Undo: ${r.summary}`}
                  >
                    Undo
                  </Button>
                ) : (
                  <Typography variant='caption' color='text.secondary'>
                    Can’t be undone
                  </Typography>
                )}
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant='body2' color='text.secondary' sx={{ p: 2 }}>
            Nothing yet. Actions you take will be listed here.
          </Typography>
        )}
      </Drawer>
    </>
  );
}
