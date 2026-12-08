'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';

export interface Section {
  id: string;
  title: string;
  children?: Section[];
}

function matchesTree(s: Section, q: string): boolean {
  return (
    s.title.toLowerCase().includes(q) ||
    (s.children ?? []).some((c) => matchesTree(c, q))
  );
}

/**
 * A nested outline with a filter. Matches stay visible with their
 * ancestors expanded, so you can see where each one lives; clearing the
 * filter restores what you had opened yourself.
 */
export function SearchableSectionNavigator({
  sections,
  value,
  onChange,
}: {
  sections: Section[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>([]);
  const q = query.trim().toLowerCase();

  const render = (items: Section[], depth: number): React.ReactNode =>
    items
      .filter((s) => !q || matchesTree(s, q))
      .map((s) => {
        const hasKids = !!s.children?.length;
        const expanded = q
          ? hasKids && s.children!.some((c) => matchesTree(c, q))
          : open.includes(s.id);
        const hit = q && s.title.toLowerCase().includes(q);
        return (
          <Box key={s.id} component='li' sx={{ listStyle: 'none' }}>
            <ListItemButton
              selected={s.id === value}
              aria-current={s.id === value ? 'true' : undefined}
              aria-expanded={hasKids ? expanded : undefined}
              onClick={() => {
                onChange(s.id);
                if (hasKids && !q)
                  setOpen(
                    expanded ? open.filter((x) => x !== s.id) : [...open, s.id]
                  );
              }}
              sx={{ pl: 1.5 + depth * 2, py: 0.5 }}
            >
              <ListItemText
                primary={s.title}
                slotProps={{
                  primary: {
                    sx: {
                      fontWeight: hit ? 800 : depth === 0 ? 600 : 400,
                      fontSize: 14,
                    },
                  },
                }}
              />
              {hasKids ? (
                expanded ? (
                  <ExpandLess fontSize='small' />
                ) : (
                  <ExpandMore fontSize='small' />
                )
              ) : null}
            </ListItemButton>
            {hasKids ? (
              <Collapse in={expanded}>
                <List disablePadding>{render(s.children!, depth + 1)}</List>
              </Collapse>
            ) : null}
          </Box>
        );
      });

  const any = sections.some((s) => !q || matchesTree(s, q));
  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <TextField
        size='small'
        label='Filter sections'
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <List component='nav' aria-label='Sections' dense disablePadding>
        {render(sections, 0)}
      </List>
      {!any ? (
        <Typography variant='body2' color='text.secondary'>
          No section matches “{query}”.
        </Typography>
      ) : null}
    </Box>
  );
}
