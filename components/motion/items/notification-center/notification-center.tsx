'use client';

import { useEffect, useRef, useState } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import NotificationsNone from '@mui/icons-material/NotificationsNone';

export interface Notice {
  id: string;
  title: string;
  when: string;
  read: boolean;
}

export interface NotificationCenterProps {
  notices: Notice[];
  onChange: (notices: Notice[]) => void;
}

/**
 * A bell with an unread count that opens a panel. Switch between unread and
 * all, mark items read one by one or together; counts and empty states
 * follow every change.
 */
export function NotificationCenter({
  notices,
  onChange,
}: NotificationCenterProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [view, setView] = useState<'unread' | 'all'>('unread');
  const unread = notices.filter((n) => !n.read).length;
  const shown = view === 'unread' ? notices.filter((n) => !n.read) : notices;
  // Marking removes the button you pressed, so focus moves on deliberately:
  // to the next unread notice, or to the tabs when none are left.
  const panel = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current || !panel.current) return;
    moveFocus.current = false;
    const next = panel.current.querySelector<HTMLElement>('[data-mark-read]');
    (
      next ??
      panel.current.querySelector<HTMLElement>('[role=tab][aria-selected=true]')
    )?.focus();
  });
  const markRead = (id: string) => {
    moveFocus.current = true;
    onChange(notices.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <>
      <IconButton
        aria-label={
          unread ? `Notifications, ${unread} unread` : 'Notifications'
        }
        aria-haspopup='dialog'
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <Badge badgeContent={unread} color='primary'>
          <NotificationsNone />
        </Badge>
      </IconButton>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            ref: panel,
            role: 'dialog',
            'aria-label': 'Notifications',
            sx: { width: 'min(340px, 92vw)' },
          } as object,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, pt: 1.5 }}>
          <Typography sx={{ fontWeight: 700, flex: 1 }}>
            Notifications
          </Typography>
          <Button
            size='small'
            disabled={!unread}
            onClick={() => {
              moveFocus.current = true;
              onChange(notices.map((n) => ({ ...n, read: true })));
            }}
          >
            Mark all read
          </Button>
        </Box>
        <Tabs
          value={view}
          onChange={(_, v) => setView(v)}
          sx={{ px: 1 }}
          aria-label='Which notifications'
        >
          <Tab value='unread' label={`Unread (${unread})`} />
          <Tab value='all' label={`All (${notices.length})`} />
        </Tabs>
        {shown.length ? (
          <List dense sx={{ maxHeight: 260, overflow: 'auto' }}>
            {shown.map((n) => (
              <ListItem
                key={n.id}
                secondaryAction={
                  n.read ? null : (
                    <Button
                      size='small'
                      data-mark-read
                      onClick={() => markRead(n.id)}
                      aria-label={`Mark “${n.title}” read`}
                    >
                      Mark read
                    </Button>
                  )
                }
                sx={{ pr: n.read ? 2 : 13 }}
              >
                <ListItemText
                  primary={n.title}
                  secondary={`${n.when}${n.read ? '' : ' · unread'}`}
                  slotProps={{
                    primary: { sx: { fontWeight: n.read ? 400 : 700 } },
                  }}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ p: 3, textAlign: 'center' }}
          >
            {view === 'unread'
              ? 'You’re all caught up.'
              : 'No notifications yet.'}
          </Typography>
        )}
      </Popover>
    </>
  );
}
