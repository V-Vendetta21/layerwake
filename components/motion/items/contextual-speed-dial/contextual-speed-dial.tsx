'use client';

import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';

export interface CreateAction {
  id: string;
  label: string;
  icon: ReactNode;
}

/**
 * A floating “create” button that fans out related actions. Labels are
 * always shown (not only on hover), so touch users can read them; Escape
 * closes it and returns focus to the main button.
 */
export function ContextualSpeedDial({
  actions,
  onAction,
  label = 'Create',
}: {
  actions: CreateAction[];
  onAction: (id: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ position: 'absolute', right: 16, bottom: 16 }}>
      <SpeedDial
        ariaLabel={label}
        icon={<SpeedDialIcon />}
        open={open}
        onOpen={(_, reason) => {
          // Open on press or keyboard, not just because the pointer passed by.
          if (reason !== 'mouseEnter' && reason !== 'focus') setOpen(true);
        }}
        onClose={(_, reason) => {
          if (reason !== 'mouseLeave') setOpen(false);
        }}
        FabProps={{ size: 'medium' }}
      >
        {actions.map((a) => (
          <SpeedDialAction
            key={a.id}
            icon={a.icon}
            slotProps={{
              // A visible label, also used as the action's accessible name.
              tooltip: { open: true, title: a.label },
            }}
            onClick={(e) => {
              e.stopPropagation();
              onAction(a.id);
              setOpen(false);
            }}
          />
        ))}
      </SpeedDial>
    </Box>
  );
}
