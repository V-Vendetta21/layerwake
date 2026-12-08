'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

/** Component name → the components it renders directly. */
export type Graph = Record<string, string[]>;

/** Everything a component needs, directly or not. Safe with cycles. */
export function usesOf(graph: Graph, name: string) {
  const seen = new Set<string>();
  const walk = (n: string) => {
    for (const d of graph[n] ?? []) {
      if (seen.has(d) || d === name) continue;
      seen.add(d);
      walk(d);
    }
  };
  walk(name);
  return [...seen];
}

/** Every component that would be affected by changing this one. */
export function dependentsOf(graph: Graph, name: string) {
  return Object.keys(graph).filter(
    (n) => n !== name && usesOf(graph, n).includes(name)
  );
}

/**
 * Choose a component to see what it is built from and what is built from
 * it: direct dependencies, indirect ones, and every component a change
 * would reach. A Layerwake original.
 */
export function ComponentDependencyViewer({ graph }: { graph: Graph }) {
  const names = Object.keys(graph).sort();
  const [chosen, setChosen] = useState(names[0]);
  const direct = graph[chosen] ?? [];
  const all = usesOf(graph, chosen);
  const indirect = all.filter((n) => !direct.includes(n));
  const dependents = dependentsOf(graph, chosen);

  const group = (
    title: string,
    items: string[],
    variant: 'filled' | 'outlined'
  ) => (
    <Box>
      <Typography variant='overline' color='text.secondary'>
        {title} ({items.length})
      </Typography>
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', minHeight: 24 }}>
        {items.length ? (
          items.map((n) => (
            <Chip
              key={n}
              size='small'
              variant={variant}
              label={n}
              onClick={() => setChosen(n)}
            />
          ))
        ) : (
          <Typography variant='body2' color='text.secondary'>
            None
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: '180px minmax(0, 1fr)',
        },
        gap: 2,
      }}
    >
      <List
        dense
        aria-label='Components'
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          maxHeight: 300,
          overflow: 'auto',
        }}
      >
        {names.map((n) => (
          <ListItemButton
            key={n}
            selected={n === chosen}
            aria-current={n === chosen ? 'true' : undefined}
            onClick={() => setChosen(n)}
          >
            <ListItemText
              primary={n}
              secondary={`${(graph[n] ?? []).length} direct`}
            />
          </ListItemButton>
        ))}
      </List>
      <Box
        sx={{ display: 'grid', gap: 1.5, alignContent: 'start', minWidth: 0 }}
      >
        <Typography sx={{ fontWeight: 700 }}>{chosen}</Typography>
        {group('Uses directly', direct, 'filled')}
        {group('Uses indirectly', indirect, 'outlined')}
        {group('Used by', dependents, 'outlined')}
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {chosen} uses {all.length} component{all.length === 1 ? '' : 's'} (
          {direct.length} directly). Changing it reaches {dependents.length}{' '}
          other{dependents.length === 1 ? '' : 's'}.
        </Typography>
      </Box>
    </Box>
  );
}
