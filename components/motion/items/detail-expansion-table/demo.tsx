import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { DetailExpansionTable } from './detail-expansion-table';

const LEGS = [
  {
    id: 'l1',
    from: 'Harbor',
    to: 'Gull Point',
    nm: 34,
    detail:
      'Leave on the morning ebb. Reef before the headland; anchor in sand off the north beach.',
  },
  {
    id: 'l2',
    from: 'Gull Point',
    to: 'Northbay',
    nm: 41,
    detail:
      'A beam reach in the forecast westerly. Pick up a visitor mooring; the fuel dock opens at 08:00.',
  },
  {
    id: 'l3',
    from: 'Northbay',
    to: 'Harbor',
    nm: 28,
    detail:
      'Time it for the last of the flood through the narrows. Call the harbor office on channel 12.',
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <DetailExpansionTable
          caption='Passage legs'
          headers={['From', 'To', 'Distance']}
          rows={LEGS.map((l) => ({
            id: l.id,
            label: `${l.from} to ${l.to}`,
            cells: [l.from, l.to, `${l.nm} nm`],
            detail: l.detail,
          }))}
        />
      </Box>
    </LayerwakeMui>
  );
}
