import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ResponsiveCopyStressTest,
  type CopySet,
} from './responsive-copy-stress-test';

const SETS: CopySet[] = [
  {
    id: 'short',
    label: 'Short (English)',
    title: 'Berth booked',
    body: 'See you on Friday at pontoon C.',
    action: 'View booking',
  },
  {
    id: 'german',
    label: 'Long words (German)',
    title: 'Liegeplatzreservierungsbestätigung',
    body: 'Ihre Hafenmeistereiverwaltungsgebühr ist fällig.',
    action: 'Buchungsdetails anzeigen und bestätigen',
  },
  {
    id: 'url',
    label: 'Unbroken link',
    title: 'Shared from the club',
    body: 'https://harbour.example/bookings/2027/pontoon-c/berth-14/confirmation?ref=GX7Q2',
    action: 'Open link',
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <ResponsiveCopyStressTest sets={SETS} />
      </Box>
    </LayerwakeMui>
  );
}
