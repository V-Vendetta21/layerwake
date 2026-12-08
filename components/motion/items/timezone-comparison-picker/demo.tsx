import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  TimezoneComparisonPicker,
  type Zone,
} from './timezone-comparison-picker';

const ZONES: Zone[] = [
  { id: 'Europe/Amsterdam', label: 'Amsterdam' },
  { id: 'Europe/Lisbon', label: 'Lisbon' },
  { id: 'America/Halifax', label: 'Halifax' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
  { id: 'Asia/Singapore', label: 'Singapore' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Australia/Sydney', label: 'Sydney' },
];

export default function Demo() {
  const [zones, setZones] = useState([ZONES[0], ZONES[2]]);
  const [hour, setHour] = useState(15);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto' }}>
        <TimezoneComparisonPicker
          options={ZONES}
          value={zones}
          onChange={setZones}
          date='2027-01-12'
          hour={hour}
          onHourChange={setHour}
        />
      </Box>
    </LayerwakeMui>
  );
}
