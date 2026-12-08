import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { TaskHandoffSummary } from './task-handoff-summary';

export default function Demo() {
  const [result, setResult] = useState('Not handed over yet.');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <TaskHandoffSummary
          task='Winter haul-out for Halyard'
          steps={[
            'Book the crane',
            'Empty the water tanks',
            'Remove the sails',
            'Antifreeze the engine',
          ]}
          people={['Ines', 'Tomas', 'Ada']}
          onHandOver={(h) =>
            setResult(
              `Handed to ${h.to} (simulated). Next step: ${h.next.trim()}`
            )
          }
        />
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {result}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
