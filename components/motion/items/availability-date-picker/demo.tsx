import { useState } from 'react';
import Box from '@mui/material/Box';
import dayjs, { type Dayjs } from 'dayjs';
import { LayerwakeDates } from '../../shared/mui-dates';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AvailabilityDatePicker } from './availability-date-picker';

// Fixture calendar for a fixed month, so the demo looks the same any day.
const MONTH = dayjs('2027-01-01');
const UNAVAILABLE = [
  { date: '2027-01-08', reason: 'Crane booked for haul-outs' },
  { date: '2027-01-15', reason: 'Fully booked' },
  { date: '2027-01-16', reason: 'Fully booked' },
];

export default function Demo() {
  const [value, setValue] = useState<Dayjs | null>(null);
  return (
    <LayerwakeMui>
      <LayerwakeDates>
        <Box sx={{ maxWidth: 360, mx: 'auto' }}>
          <AvailabilityDatePicker
            label='Haul-out date'
            value={value}
            onChange={setValue}
            unavailable={UNAVAILABLE}
            closedWeekdays={[0]}
            minDate={MONTH}
            maxDate={MONTH.endOf('month')}
          />
        </Box>
      </LayerwakeDates>
    </LayerwakeMui>
  );
}
