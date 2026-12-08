import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  WeeklyAvailabilityEditor,
  type DayHours,
} from './weekly-availability-editor';

const day = (
  d: string,
  on: boolean,
  start = '09:00',
  end = '17:00'
): DayHours => ({ day: d, on, start, end });

export default function Demo() {
  const [days, setDays] = useState<DayHours[]>([
    day('Monday', true),
    day('Tuesday', false),
    day('Wednesday', true, '10:00', '16:00'),
    day('Thursday', false),
    day('Friday', false),
    day('Saturday', true, '10:00', '14:00'),
    day('Sunday', false),
  ]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <WeeklyAvailabilityEditor value={days} onChange={setDays} />
      </Box>
    </LayerwakeMui>
  );
}
