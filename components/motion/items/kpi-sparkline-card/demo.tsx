import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { KpiSparklineCard, type KpiPeriod } from './kpi-sparkline-card';

// Fixture data: nautical miles sailed per day.
const wave = (n: number, seed: number) =>
  Array.from({ length: n }, (_, i) =>
    Math.round(18 + 12 * Math.sin((i + seed) / 2.3) + ((i * 7 + seed) % 5))
  );
const PERIODS: KpiPeriod[] = [
  { id: '7d', label: 'week', values: wave(7, 1), previous: 140 },
  { id: '30d', label: 'month', values: wave(30, 3), previous: 610 },
  { id: '90d', label: 'quarter', values: wave(90, 5), previous: 1900 },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 380, mx: 'auto' }}>
        <KpiSparklineCard title='Distance sailed' unit='nm' periods={PERIODS} />
      </Box>
    </LayerwakeMui>
  );
}
