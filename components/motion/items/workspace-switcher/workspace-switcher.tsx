'use client';

import { useRef, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import UnfoldMore from '@mui/icons-material/UnfoldMore';

export interface Workspace {
  id: string;
  name: string;
  plan: string;
}

/**
 * The current workspace as a button. It opens a menu with a search field;
 * typing filters the list and arrow keys move into it.
 */
export function WorkspaceSwitcher({
  workspaces,
  value,
  onChange,
}: {
  workspaces: Workspace[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const current = workspaces.find((w) => w.id === value)!;
  const shown = workspaces.filter((w) =>
    w.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const close = () => {
    setAnchor(null);
    setQuery('');
  };

  return (
    <>
      <Button
        variant='outlined'
        color='inherit'
        aria-haspopup='menu'
        aria-expanded={!!anchor}
        aria-label={`Workspace: ${current.name}. Switch workspace`}
        onClick={(e) => setAnchor(e.currentTarget)}
        endIcon={<UnfoldMore />}
        sx={{ justifyContent: 'flex-start', gap: 1, borderColor: 'divider' }}
      >
        <Avatar variant='rounded' sx={{ width: 24, height: 24, fontSize: 12 }}>
          {current.name[0]}
        </Avatar>
        {current.name}
      </Button>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={close}
        autoFocus={false}
        slotProps={{
          transition: { onEntered: () => search.current?.focus() },
          paper: { sx: { width: 260 } },
        }}
      >
        <Box
          sx={{ px: 1.5, pb: 1 }}
          onKeyDown={(e) =>
            e.key !== 'Escape' && e.key !== 'ArrowDown' && e.stopPropagation()
          }
        >
          <TextField
            inputRef={search}
            size='small'
            fullWidth
            label='Find a workspace'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Box>
        {shown.map((w) => (
          <MenuItem
            key={w.id}
            selected={w.id === value}
            onClick={() => {
              onChange(w.id);
              close();
            }}
          >
            <ListItemIcon>
              <Avatar
                variant='rounded'
                sx={{ width: 24, height: 24, fontSize: 12 }}
              >
                {w.name[0]}
              </Avatar>
            </ListItemIcon>
            <ListItemText primary={w.name} secondary={w.plan} />
          </MenuItem>
        ))}
        {!shown.length ? (
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ px: 2, py: 1 }}
          >
            No workspace matches “{query}”.
          </Typography>
        ) : null}
      </Menu>
    </>
  );
}
