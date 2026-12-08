import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  AnimationCurveComparator,
  type Curve,
} from './animation-curve-comparator';

const CURVES: Curve[] = [
  { id: 'layerwake', label: 'Layerwake ease', points: [0.2, 0.7, 0.2, 1] },
  { id: 'ease-in-out', label: 'Ease in-out', points: [0.42, 0, 0.58, 1] },
  { id: 'back-out', label: 'Back out', points: [0.34, 1.56, 0.64, 1] },
  { id: 'ease-in', label: 'Ease in', points: [0.42, 0, 1, 1] },
  { id: 'anticipate', label: 'Anticipate', points: [0.36, -0.4, 0.6, 1] },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <AnimationCurveComparator curves={CURVES} />
      </Box>
    </LayerwakeMui>
  );
}
