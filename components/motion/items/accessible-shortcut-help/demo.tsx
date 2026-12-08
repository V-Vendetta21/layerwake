import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  AccessibleShortcutHelp,
  type Shortcut,
} from './accessible-shortcut-help';

const SHORTCUTS: Shortcut[] = [
  { group: 'Navigation', action: 'Go to the chart', keys: ['G', 'C'] },
  { group: 'Navigation', action: 'Go to the logbook', keys: ['G', 'L'] },
  { group: 'Editing', action: 'New log entry', keys: ['N'] },
  { group: 'Editing', action: 'Save', keys: ['Ctrl+S'] },
  { group: 'Help', action: 'Show shortcuts', keys: ['?'] },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      {/* The “?” key is listened for only inside this box. */}
      <Box
        data-shortcut-scope
        tabIndex={-1}
        sx={{
          maxWidth: 380,
          mx: 'auto',
          display: 'grid',
          gap: 1.5,
          justifyItems: 'start',
        }}
      >
        <AccessibleShortcutHelp shortcuts={SHORTCUTS} />
        <Typography variant='body2' color='text.secondary'>
          Or press “?” while focus is in this example.
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
