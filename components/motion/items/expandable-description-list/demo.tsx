import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ExpandableDescriptionList,
  type Spec,
} from './expandable-description-list';

const SPECS: Spec[] = [
  { id: 'loa', label: 'Length overall', value: '11.2 m' },
  {
    id: 'draft',
    label: 'Draft',
    value: '1.6 m',
    was: '1.9 m',
    detail:
      'The new shoal keel reduces draft by 30 cm for the shallow anchorages on the route.',
  },
  {
    id: 'engine',
    label: 'Engine',
    value: '40 hp diesel',
    was: '30 hp diesel',
    detail:
      'Repowered in 2026. Fuel use at cruising speed is about 2.4 litres an hour.',
  },
  { id: 'water', label: 'Fresh water', value: '300 l' },
  { id: 'berths', label: 'Berths', value: '6' },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto' }}>
        <ExpandableDescriptionList specs={SPECS} />
      </Box>
    </LayerwakeMui>
  );
}
