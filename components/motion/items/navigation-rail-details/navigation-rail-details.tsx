'use client';

import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';

export interface RailArea {
  id: string;
  label: string;
  icon: ReactNode;
  pages: string[];
}

/**
 * A rail of primary areas beside the selected area’s pages. Compact mode
 * shows icons only, each with a tooltip and an accessible name; expanded
 * mode adds labels. The selected area and page survive the switch.
 */
export function NavigationRailDetails({ areas }: { areas: RailArea[] }) {
  const [area, setArea] = useState(areas[0].id);
  const [page, setPage] = useState<Record<string, string>>({});
  const [compact, setCompact] = useState(true);
  const current = areas.find((a) => a.id === area)!;
  const currentPage = page[area] ?? current.pages[0];

  return (
    <Box
      sx={{
        display: 'flex',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        overflow: 'hidden',
        minHeight: 260,
      }}
    >
      <Box
        component='nav'
        aria-label='Areas'
        sx={{
          width: compact ? 64 : 168,
          transition: (t) => t.transitions.create('width'),
          borderRight: 1,
          borderColor: 'divider',
          flex: 'none',
        }}
      >
        <List dense>
          {areas.map((a) => (
            <Tooltip
              key={a.id}
              title={compact ? a.label : ''}
              placement='right'
            >
              <ListItemButton
                selected={a.id === area}
                aria-current={a.id === area ? 'true' : undefined}
                aria-label={compact ? a.label : undefined}
                onClick={() => setArea(a.id)}
                sx={{
                  justifyContent: compact ? 'center' : 'flex-start',
                  minHeight: 44,
                }}
              >
                <ListItemIcon
                  sx={{ minWidth: compact ? 0 : 36, color: 'inherit' }}
                >
                  {a.icon}
                </ListItemIcon>
                {compact ? null : <ListItemText primary={a.label} />}
              </ListItemButton>
            </Tooltip>
          ))}
        </List>
        <Divider />
        <IconButton
          aria-label={compact ? 'Expand navigation' : 'Collapse navigation'}
          onClick={() => setCompact(!compact)}
          sx={{ m: 1 }}
        >
          {compact ? <ChevronRight /> : <ChevronLeft />}
        </IconButton>
      </Box>
      <Box
        component='nav'
        aria-label={`${current.label} pages`}
        sx={{
          width: 160,
          borderRight: 1,
          borderColor: 'divider',
          flex: 'none',
        }}
      >
        <Typography
          variant='overline'
          color='text.secondary'
          sx={{ px: 2, display: 'block', pt: 1 }}
        >
          {current.label}
        </Typography>
        <List dense disablePadding>
          {current.pages.map((p) => (
            <ListItemButton
              key={p}
              selected={p === currentPage}
              aria-current={p === currentPage ? 'page' : undefined}
              onClick={() => setPage({ ...page, [area]: p })}
            >
              <ListItemText primary={p} />
            </ListItemButton>
          ))}
        </List>
      </Box>
      <Box role='status' sx={{ p: 2, minWidth: 0 }}>
        <Typography variant='caption' color='text.secondary'>
          {current.label}
        </Typography>
        <Typography sx={{ fontWeight: 700 }}>{currentPage}</Typography>
      </Box>
    </Box>
  );
}
