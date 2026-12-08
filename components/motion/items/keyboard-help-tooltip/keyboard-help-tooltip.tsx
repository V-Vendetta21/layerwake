'use client';

import { useId, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import HelpOutline from '@mui/icons-material/HelpOutlined';

/**
 * A help button beside a control. Hover or keyboard focus shows a short
 * tooltip; pressing it (or tapping on touch screens, where hover doesn't
 * exist) opens a persistent panel with the full explanation.
 */
export function KeyboardHelpTooltip({
  label,
  short,
  children,
}: {
  label: string;
  short: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <Box sx={{ display: 'inline-block', verticalAlign: 'middle' }}>
      <Tooltip title={short} describeChild>
        <IconButton
          size='small'
          aria-label={`Help: ${label}`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <HelpOutline fontSize='small' />
        </IconButton>
      </Tooltip>
      <Collapse in={open} id={panelId}>
        <Box
          role='note'
          aria-label={`About ${label}`}
          sx={{
            mt: 1,
            p: 1.5,
            maxWidth: 320,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            fontSize: 13,
          }}
        >
          {children}
          <Typography
            variant='caption'
            color='text.secondary'
            sx={{ display: 'block', mt: 1 }}
          >
            Press the help button again to close.
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
}
