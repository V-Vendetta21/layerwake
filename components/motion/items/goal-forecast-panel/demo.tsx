import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { GoalForecastPanel } from './goal-forecast-panel';

export default function Demo() {
  const [goal, setGoal] = useState({ current: 340, target: 1000, perWeek: 60 });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <GoalForecastPanel
          title='Season distance goal'
          unit='nm'
          {...goal}
          onChange={setGoal}
        />
      </Box>
    </LayerwakeMui>
  );
}
