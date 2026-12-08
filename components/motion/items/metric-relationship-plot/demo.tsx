import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  MetricRelationshipPlot,
  type MetricDef,
} from './metric-relationship-plot';

const METRICS: MetricDef[] = [
  { id: 'wind', label: 'Wind', unit: 'kn' },
  { id: 'speed', label: 'Boat speed', unit: 'kn' },
  { id: 'fuel', label: 'Fuel used', unit: 'l' },
];
// Fixture passages: more wind, more speed, less motoring.
const ROWS = [
  { id: 'p1', label: 'Harbor–Gull Point', wind: 6, speed: 4.2, fuel: 14 },
  { id: 'p2', label: 'Gull Point–Northbay', wind: 14, speed: 6.4, fuel: 2 },
  { id: 'p3', label: 'Northbay–Harbor', wind: 10, speed: 5.5, fuel: 6 },
  { id: 'p4', label: 'Harbor–Tern Rock', wind: 18, speed: 6.9, fuel: 0 },
  { id: 'p5', label: 'Tern Rock–Harbor', wind: 4, speed: 3.8, fuel: 19 },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <MetricRelationshipPlot rows={ROWS} metrics={METRICS} />
      </Box>
    </LayerwakeMui>
  );
}
