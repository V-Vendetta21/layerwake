import { useState } from 'react';
import Box from '@mui/material/Box';
import dayjs from 'dayjs';
import { LayerwakeDates } from '../../shared/mui-dates';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  StartEndDateFields,
  type DateRangeValue,
} from './start-end-date-fields';

export default function Demo() {
  const [value, setValue] = useState<DateRangeValue>({
    start: dayjs('2027-06-12'),
    end: dayjs('2027-06-19'),
  });
  return (
    <LayerwakeMui>
      <LayerwakeDates>
        <Box sx={{ maxWidth: 460, mx: 'auto' }}>
          <StartEndDateFields
            value={value}
            onChange={setValue}
            labels={['Charter starts', 'Charter ends']}
          />
        </Box>
      </LayerwakeDates>
    </LayerwakeMui>
  );
}
