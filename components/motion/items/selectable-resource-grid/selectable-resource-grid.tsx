'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Checkbox from '@mui/material/Checkbox';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import GridView from '@mui/icons-material/GridView';
import ViewList from '@mui/icons-material/ViewList';

export interface Resource {
  id: string;
  name: string;
  kind: string;
  size: string;
}

export interface SelectableResourceGridProps {
  resources: Resource[];
  selected: string[];
  onSelectedChange: (ids: string[]) => void;
}

/**
 * Search, select, and switch between grid and list. Selection is kept by id,
 * so it survives searching and switching views; "Select shown" acts only on
 * what the search shows.
 */
export function SelectableResourceGrid({
  resources,
  selected,
  onSelectedChange,
}: SelectableResourceGridProps) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const shown = resources.filter((r) =>
    `${r.name} ${r.kind}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const toggle = (id: string) =>
    onSelectedChange(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id]
    );
  const allShown =
    shown.length > 0 && shown.every((r) => selected.includes(r.id));

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Toolbar disableGutters variant='dense' sx={{ gap: 1, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          label='Search resources'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ flex: 1, minWidth: 160 }}
        />
        <Button
          size='small'
          disabled={!shown.length}
          onClick={() =>
            onSelectedChange(
              allShown
                ? selected.filter((id) => !shown.some((r) => r.id === id))
                : [...new Set([...selected, ...shown.map((r) => r.id)])]
            )
          }
        >
          {allShown ? 'Deselect shown' : 'Select shown'}
        </Button>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={view}
          onChange={(_, v) => v && setView(v)}
          aria-label='View'
        >
          <ToggleButton value='grid' aria-label='Grid view'>
            <GridView fontSize='small' />
          </ToggleButton>
          <ToggleButton value='list' aria-label='List view'>
            <ViewList fontSize='small' />
          </ToggleButton>
        </ToggleButtonGroup>
      </Toolbar>
      <Typography role='status' variant='body2' color='text.secondary'>
        {selected.length} selected · {shown.length} of {resources.length} shown
      </Typography>
      {view === 'grid' ? (
        <Box
          role='group'
          aria-label='Resources'
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: 1,
          }}
        >
          {shown.map((r) => {
            const on = selected.includes(r.id);
            return (
              <Card
                key={r.id}
                variant='outlined'
                sx={{
                  borderColor: on ? 'text.primary' : 'divider',
                  position: 'relative',
                }}
              >
                <CardActionArea
                  role='checkbox'
                  aria-checked={on}
                  onClick={() => toggle(r.id)}
                  sx={{ p: 1.5, pt: 4 }}
                >
                  <Checkbox
                    size='small'
                    checked={on}
                    tabIndex={-1}
                    sx={{
                      position: 'absolute',
                      top: 2,
                      left: 2,
                      pointerEvents: 'none',
                    }}
                    slotProps={{ input: { 'aria-hidden': true } }}
                  />
                  <Typography
                    variant='body2'
                    sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}
                  >
                    {r.name}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {r.kind} · {r.size}
                  </Typography>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>
      ) : (
        <List dense aria-label='Resources'>
          {shown.map((r) => (
            <ListItem key={r.id} disablePadding>
              <ListItemButton
                role='checkbox'
                aria-checked={selected.includes(r.id)}
                onClick={() => toggle(r.id)}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Checkbox
                    size='small'
                    edge='start'
                    checked={selected.includes(r.id)}
                    tabIndex={-1}
                    slotProps={{ input: { 'aria-hidden': true } }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={r.name}
                  secondary={`${r.kind} · ${r.size}`}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
      {!shown.length ? (
        <Typography variant='body2' color='text.secondary'>
          Nothing matches “{query}”.
        </Typography>
      ) : null}
    </Box>
  );
}
