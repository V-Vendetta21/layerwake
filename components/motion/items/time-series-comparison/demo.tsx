import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { TimeSeriesComparison } from './time-series-comparison';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
// Fixture data: nautical miles per month for three boats.
const SERIES = [
  {
    id: 'cormorant',
    label: 'Cormorant',
    values: [0, 0, 40, 120, 210, 260, 310, 290, 180, 90, 20, 0],
  },
  {
    id: 'halyard',
    label: 'Halyard',
    values: [10, 20, 60, 90, 150, 240, 280, 300, 220, 120, 40, 10],
  },
  {
    id: 'kestrel',
    label: 'Kestrel',
    values: [0, 0, 0, 60, 90, 140, 200, 180, 100, 40, 0, 0],
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <TimeSeriesComparison series={SERIES} months={MONTHS} unit='nm' />
      </Box>
    </LayerwakeMui>
  );
}
