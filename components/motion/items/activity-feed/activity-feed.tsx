'use client';

import { useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Typography from '@mui/material/Typography';

export interface ActivityEvent {
  id: string;
  /** ISO date, used to group by day. */
  date: string;
  time: string;
  who: string;
  type: string;
  summary: string;
  detail: string;
}

/**
 * Events grouped by day, filtered by type, each expandable for details.
 * Filters are chips that act as toggle buttons.
 */
export function ActivityFeed({
  events,
  types,
}: {
  events: ActivityEvent[];
  types: string[];
}) {
  const [active, setActive] = useState<string[]>(types);
  const [open, setOpen] = useState<string | null>(null);
  const shown = events.filter((e) => active.includes(e.type));
  const days = [...new Set(shown.map((e) => e.date))].sort().reverse();
  const dayLabel = (iso: string) =>
    new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(`${iso}T12:00:00`));

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Box
        role='group'
        aria-label='Show event types'
        sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}
      >
        {types.map((t) => {
          const on = active.includes(t);
          return (
            <Chip
              key={t}
              label={t}
              variant={on ? 'filled' : 'outlined'}
              aria-pressed={on}
              onClick={() =>
                setActive(on ? active.filter((x) => x !== t) : [...active, t])
              }
            />
          );
        })}
      </Box>
      <Typography role='status' variant='caption' color='text.secondary'>
        {shown.length} of {events.length} events
      </Typography>
      <List
        dense
        subheader={<li />}
        sx={{ maxHeight: 300, overflow: 'auto' }}
        aria-label='Activity'
      >
        {days.map((day) => (
          <li key={day}>
            <Box component='ul' sx={{ p: 0 }}>
              <ListSubheader sx={{ fontWeight: 700, lineHeight: '32px' }}>
                {dayLabel(day)}
              </ListSubheader>
              {shown
                .filter((e) => e.date === day)
                .map((e) => (
                  <Box component='li' key={e.id} sx={{ listStyle: 'none' }}>
                    <ListItemButton
                      onClick={() => setOpen(open === e.id ? null : e.id)}
                      aria-expanded={open === e.id}
                    >
                      <ListItemAvatar sx={{ minWidth: 44 }}>
                        <Avatar sx={{ width: 30, height: 30, fontSize: 12 }}>
                          {e.who[0]}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={e.summary}
                        secondary={`${e.time} · ${e.type}`}
                      />
                    </ListItemButton>
                    <Collapse in={open === e.id}>
                      <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ pl: 9, pr: 2, pb: 1 }}
                      >
                        {e.detail}
                      </Typography>
                    </Collapse>
                    <Divider component='div' />
                  </Box>
                ))}
            </Box>
          </li>
        ))}
      </List>
      {!shown.length ? (
        <Typography variant='body2' color='text.secondary'>
          No events of the chosen types. Turn a type back on above.
        </Typography>
      ) : null}
    </Box>
  );
}
