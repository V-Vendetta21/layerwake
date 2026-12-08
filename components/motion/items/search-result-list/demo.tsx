import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { SearchResultList, type Doc } from './search-result-list';

const DOCS: Doc[] = [
  {
    id: 'd1',
    type: 'Log',
    title: 'Day 1: Harbor to Gull Point',
    body: 'Left on the morning ebb with a steady westerly. Reefed early near the headland and anchored in sand at Gull Point by evening.',
  },
  {
    id: 'd2',
    type: 'Log',
    title: 'Day 2: Fog in the strait',
    body: 'Fog rolled in after breakfast. We slowed to five knots, kept a radar watch and sounded the horn every two minutes.',
  },
  {
    id: 'd3',
    type: 'Checklist',
    title: 'Leaving harbor',
    body: 'Engine checks, lines stowed, fenders in, radio on channel 16, passage plan shared with the harbor office.',
  },
  {
    id: 'd4',
    type: 'Note',
    title: 'Anchoring at Gull Point',
    body: 'Good holding in sand. Avoid the weed patch to the north; it fouled the anchor on our last visit.',
  },
  {
    id: 'd5',
    type: 'Log',
    title: 'Day 3: Into Northbay',
    body: 'A fast reach with the wind on the beam. Picked up a mooring in Northbay and ate ashore.',
  },
  {
    id: 'd6',
    type: 'Checklist',
    title: 'Night watch',
    body: 'Harnesses on deck, lights checked, wake the skipper for any vessel within three miles.',
  },
  {
    id: 'd7',
    type: 'Note',
    title: 'Fuel use',
    body: 'Motoring used about 2.4 litres an hour at cruising speed; the reach used none.',
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <SearchResultList docs={DOCS} types={['Log', 'Checklist', 'Note']} />
      </Box>
    </LayerwakeMui>
  );
}
