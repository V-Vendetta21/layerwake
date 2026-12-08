import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import EventOutlined from '@mui/icons-material/EventOutlined';
import NoteAddOutlined from '@mui/icons-material/NoteAddOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ContextualSpeedDial } from './contextual-speed-dial';

const ACTIONS = [
  { id: 'entry', label: 'Log entry', icon: <NoteAddOutlined /> },
  { id: 'waypoint', label: 'Waypoint', icon: <PlaceOutlined /> },
  { id: 'event', label: 'Crew event', icon: <EventOutlined /> },
];
const DRAFT: Record<string, string> = {
  entry: 'New log entry · 14:20 · Wind W 12 kn',
  waypoint: 'New waypoint · 51°02′N 3°44′W',
  event: 'New crew event · Saturday 09:00 briefing',
};

export default function Demo() {
  const [made, setMade] = useState<string | null>(null);
  return (
    <LayerwakeMui>
      <Box
        sx={{
          position: 'relative',
          height: 320,
          maxWidth: 420,
          mx: 'auto',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          p: 2,
        }}
      >
        <Typography sx={{ fontWeight: 700 }}>Autumn passage</Typography>
        <Typography
          role='status'
          variant='body2'
          color='text.secondary'
          sx={{ mt: 1, maxWidth: 220 }}
        >
          {made
            ? `Created (preview only): ${DRAFT[made]}`
            : 'Use the + button to create something.'}
        </Typography>
        <ContextualSpeedDial actions={ACTIONS} onAction={setMade} />
      </Box>
    </LayerwakeMui>
  );
}
