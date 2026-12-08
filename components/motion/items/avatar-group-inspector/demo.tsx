import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AvatarGroupInspector, type Person } from './avatar-group-inspector';

const CREW: Person[] = [
  { id: 'p1', name: 'Ada Okafor', role: 'Navigator' },
  { id: 'p2', name: 'Ines Duarte', role: 'Skipper' },
  { id: 'p3', name: 'Tomas Berg', role: 'Engineer' },
  { id: 'p4', name: 'Mei Lin', role: 'Cook' },
  { id: 'p5', name: 'Ravi Patel', role: 'Deckhand' },
  { id: 'p6', name: 'Sofia Rossi', role: 'Medic' },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 360,
          mx: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          p: 2,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700 }}>Autumn passage</Typography>
          <Typography variant='body2' color='text.secondary'>
            6 crew
          </Typography>
        </Box>
        <AvatarGroupInspector people={CREW} max={4} label='Crew' />
      </Box>
    </LayerwakeMui>
  );
}
