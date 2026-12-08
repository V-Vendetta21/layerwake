'use client';

import { useEffect, useRef, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';

export interface Person {
  id: string;
  name: string;
  role: string;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/**
 * A compact row of avatars. The “+N” overflow opens the full member list;
 * any member opens their details. Everything works from the keyboard and
 * Escape closes the popover back to its button.
 */
export function AvatarGroupInspector({
  people,
  max = 4,
  label = 'Members',
}: {
  people: Person[];
  max?: number;
  label?: string;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [person, setPerson] = useState<Person | null>(null);
  // The popover swaps between the list and one person, which removes the
  // button you pressed; move focus into the new content so Escape and Tab
  // keep working.
  const paper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!anchor) return;
    const frame = requestAnimationFrame(() =>
      paper.current
        ?.querySelector<HTMLElement>('button, [tabindex="0"]')
        ?.focus()
    );
    return () => cancelAnimationFrame(frame);
  }, [person, anchor]);
  const shown = people.slice(0, max - 1);
  const rest = people.length - shown.length;

  return (
    <Box>
      <AvatarGroup
        max={max + 1}
        aria-label={`${label}: ${people.length}`}
        sx={{ justifyContent: 'flex-end' }}
      >
        {shown.map((p) => (
          <ButtonBase
            key={p.id}
            aria-label={`${p.name}, ${p.role}`}
            onClick={(e) => {
              setPerson(p);
              setAnchor(e.currentTarget);
            }}
            sx={{ borderRadius: '50%' }}
          >
            <Avatar>{initials(p.name)}</Avatar>
          </ButtonBase>
        ))}
        {rest > 0 ? (
          <ButtonBase
            aria-label={`Show all ${people.length} ${label.toLowerCase()}`}
            aria-haspopup='dialog'
            onClick={(e) => {
              setPerson(null);
              setAnchor(e.currentTarget);
            }}
            sx={{ borderRadius: '50%' }}
          >
            <Avatar>+{rest}</Avatar>
          </ButtonBase>
        ) : null}
      </AvatarGroup>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            ref: paper,
            role: 'dialog',
            'aria-label': person ? person.name : `All ${label.toLowerCase()}`,
            sx: { width: 260 },
          } as object,
        }}
      >
        {person ? (
          <Box sx={{ p: 2, display: 'grid', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Avatar>{initials(person.name)}</Avatar>
              <Box>
                <Typography sx={{ fontWeight: 700 }}>{person.name}</Typography>
                <Typography variant='body2' color='text.secondary'>
                  {person.role}
                </Typography>
              </Box>
            </Box>
            <Button
              size='small'
              onClick={() => setPerson(null)}
              sx={{ justifySelf: 'start' }}
            >
              Show everyone
            </Button>
          </Box>
        ) : (
          <List dense aria-label={`All ${label.toLowerCase()}`}>
            {people.map((p) => (
              <ListItemButton key={p.id} onClick={() => setPerson(p)}>
                <ListItemAvatar>
                  <Avatar sx={{ width: 30, height: 30, fontSize: 12 }}>
                    {initials(p.name)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText primary={p.name} secondary={p.role} />
              </ListItemButton>
            ))}
          </List>
        )}
      </Popover>
    </Box>
  );
}
