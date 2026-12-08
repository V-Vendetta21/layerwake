import { useState } from 'react';
import Box from '@mui/material/Box';
import dayjs, { type Dayjs } from 'dayjs';
import { LayerwakeDates } from '../../shared/mui-dates';
import { LayerwakeMui } from '../../shared/mui-theme';
import { PublicationDateTime } from './publication-date-time';

// A fixed "now", so the demo behaves the same on any day.
const NOW = dayjs.utc('2027-01-11T08:00:00Z');

export default function Demo() {
  const [value, setValue] = useState<Dayjs | null>(
    dayjs.utc('2027-01-12T08:00:00Z').tz('Europe/Amsterdam')
  );
  return (
    <LayerwakeMui>
      <LayerwakeDates>
        <Box sx={{ maxWidth: 380, mx: 'auto' }}>
          <PublicationDateTime
            label='Publish the race notice'
            value={value}
            onChange={setValue}
            timezone='Europe/Amsterdam'
            now={NOW}
          />
        </Box>
      </LayerwakeDates>
    </LayerwakeMui>
  );
}
