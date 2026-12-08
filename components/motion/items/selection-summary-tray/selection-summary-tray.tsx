'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Slide from '@mui/material/Slide';
import Typography from '@mui/material/Typography';

export interface TrayItem {
  id: string;
  label: string;
}

export interface SelectionSummaryTrayProps {
  selected: TrayItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
  actionLabel: string;
  onAction: () => void;
  busy?: boolean;
}

/**
 * A tray that rises when something is selected. It names each selection as
 * a removable chip and offers one bulk action for all of them.
 */
export function SelectionSummaryTray({
  selected,
  onRemove,
  onClear,
  actionLabel,
  onAction,
  busy = false,
}: SelectionSummaryTrayProps) {
  return (
    <Slide direction='up' in={selected.length > 0} mountOnEnter unmountOnExit>
      <Paper
        elevation={0}
        variant='outlined'
        role='region'
        aria-label='Selection'
        sx={{ p: 1.5, display: 'grid', gap: 1, borderColor: 'text.primary' }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography sx={{ fontWeight: 700, mr: 'auto' }}>
            {selected.length} selected
          </Typography>
          <Button size='small' onClick={onClear}>
            Clear
          </Button>
          <Button
            size='small'
            variant='contained'
            onClick={onAction}
            disabled={busy}
          >
            {busy ? 'Working…' : `${actionLabel} ${selected.length}`}
          </Button>
        </Box>
        <Box
          sx={{
            display: 'flex',
            gap: 0.75,
            flexWrap: 'wrap',
            maxHeight: 76,
            overflow: 'auto',
          }}
        >
          {selected.map((item) => (
            <Chip
              key={item.id}
              size='small'
              label={item.label}
              onDelete={() => onRemove(item.id)}
            />
          ))}
        </Box>
      </Paper>
    </Slide>
  );
}
