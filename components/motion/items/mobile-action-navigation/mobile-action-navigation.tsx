'use client';

import { useState, type ReactNode } from 'react';
import Badge from '@mui/material/Badge';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';

export interface AppArea {
  id: string;
  label: string;
  icon: ReactNode;
  count?: number;
  /** Renders the area. Each area keeps its own state while you switch. */
  render: () => ReactNode;
}

/**
 * Bottom navigation for a phone-sized app. Every area stays mounted (just
 * hidden), so a half-typed message or scroll position in one area is still
 * there when you come back. Counts are part of each button's name.
 */
export function MobileActionNavigation({ areas }: { areas: AppArea[] }) {
  const [area, setArea] = useState(areas[0].id);
  return (
    <Paper
      variant='outlined'
      sx={{ overflow: 'hidden', maxWidth: 360, mx: 'auto' }}
    >
      <Box sx={{ height: 220, overflow: 'auto' }}>
        {areas.map((a) => (
          <Box
            key={a.id}
            role='region'
            aria-label={a.label}
            hidden={a.id !== area}
            sx={{ p: 2 }}
          >
            {a.render()}
          </Box>
        ))}
      </Box>
      <BottomNavigation
        showLabels
        value={area}
        onChange={(_, v) => setArea(v)}
        sx={{ borderTop: 1, borderColor: 'divider' }}
      >
        {areas.map((a) => (
          <BottomNavigationAction
            key={a.id}
            value={a.id}
            label={a.label}
            aria-label={a.count ? `${a.label}, ${a.count} new` : a.label}
            aria-current={a.id === area ? 'page' : undefined}
            icon={
              <Badge badgeContent={a.count} color='primary'>
                {a.icon}
              </Badge>
            }
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
