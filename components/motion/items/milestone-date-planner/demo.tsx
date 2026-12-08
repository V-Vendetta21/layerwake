import { useState } from 'react';
import Box from '@mui/material/Box';
import dayjs from 'dayjs';
import { LayerwakeDates } from '../../shared/mui-dates';
import { LayerwakeMui } from '../../shared/mui-theme';
import { MilestoneDatePlanner, type Milestone } from './milestone-date-planner';

export default function Demo() {
  const [items, setItems] = useState<Milestone[]>([
    { id: 'm1', name: 'Hull survey', date: dayjs('2027-03-01') },
    { id: 'm2', name: 'Antifouling', date: dayjs('2027-03-15') },
    { id: 'm3', name: 'Launch', date: dayjs('2027-04-03') },
  ]);
  return (
    <LayerwakeMui>
      <LayerwakeDates>
        <Box sx={{ maxWidth: 600, mx: 'auto' }}>
          <MilestoneDatePlanner value={items} onChange={setItems} />
        </Box>
      </LayerwakeDates>
    </LayerwakeMui>
  );
}
