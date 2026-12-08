import { useState } from 'react';
import Box from '@mui/material/Box';
import dayjs, { type Dayjs } from 'dayjs';
import { LayerwakeDates } from '../../shared/mui-dates';
import { LayerwakeMui } from '../../shared/mui-theme';
import { AppointmentTimePicker } from './appointment-time-picker';

export default function Demo() {
  const [value, setValue] = useState<Dayjs | null>(dayjs('2027-01-12T10:00'));
  return (
    <LayerwakeMui>
      <LayerwakeDates>
        <Box sx={{ maxWidth: 340, mx: 'auto' }}>
          <AppointmentTimePicker
            label='Rigging check'
            value={value}
            onChange={setValue}
            open={[9, 17]}
            booked={['11:00', '11:30', '14:00']}
          />
        </Box>
      </LayerwakeDates>
    </LayerwakeMui>
  );
}
