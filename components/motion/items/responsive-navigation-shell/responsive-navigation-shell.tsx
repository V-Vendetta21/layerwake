'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';

export interface NavRoute {
  id: string;
  label: string;
}

/** True when the element is narrower than `breakpoint` pixels. */
function useNarrow(breakpoint: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setNarrow(entry.contentRect.width < breakpoint)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [breakpoint]);
  return [ref, narrow] as const;
}

/**
 * An app frame with side navigation that becomes a menu button and drawer
 * when its own width is small (it measures itself, so it also works inside a
 * panel). Choosing a route closes the drawer and returns focus to the menu
 * button.
 */
export function ResponsiveNavigationShell({
  title,
  routes,
  route,
  onRouteChange,
  children,
  breakpoint = 560,
}: {
  title: string;
  routes: NavRoute[];
  route: string;
  onRouteChange: (id: string) => void;
  children: ReactNode;
  breakpoint?: number;
}) {
  const [ref, narrow] = useNarrow(breakpoint);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const nav = (
    <List component='nav' aria-label={`${title} sections`}>
      {routes.map((r) => (
        <ListItemButton
          key={r.id}
          selected={r.id === route}
          aria-current={r.id === route ? 'page' : undefined}
          onClick={() => {
            onRouteChange(r.id);
            if (open) {
              setOpen(false);
              requestAnimationFrame(() => menuButton.current?.focus());
            }
          }}
        >
          <ListItemText primary={r.label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <Box
      ref={ref}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        overflow: 'hidden',
      }}
    >
      <AppBar
        position='static'
        elevation={0}
        color='inherit'
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar variant='dense'>
          {narrow ? (
            <IconButton
              ref={menuButton}
              edge='start'
              aria-label='Open navigation'
              aria-expanded={open}
              onClick={() => setOpen(true)}
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
          ) : null}
          <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        </Toolbar>
      </AppBar>
      <Box sx={{ display: 'flex', minHeight: 220 }}>
        {narrow ? (
          <Drawer
            open={open}
            onClose={() => setOpen(false)}
            slotProps={{ paper: { sx: { width: 220 } } }}
          >
            {nav}
          </Drawer>
        ) : (
          <Box
            sx={{
              width: 180,
              borderRight: 1,
              borderColor: 'divider',
              flex: 'none',
            }}
          >
            {nav}
          </Box>
        )}
        <Box component='main' sx={{ p: 2, flex: 1, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
