import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ActivityFeed, type ActivityEvent } from './activity-feed';

const EVENTS: ActivityEvent[] = [
  {
    id: 'e1',
    date: '2026-11-30',
    time: '09:12',
    who: 'Ada',
    type: 'Edits',
    summary: 'Ada updated the passage plan',
    detail: 'Moved the second waypoint 2 nm west to avoid the shoal.',
  },
  {
    id: 'e2',
    date: '2026-11-30',
    time: '08:40',
    who: 'Ines',
    type: 'Comments',
    summary: 'Ines commented on Fuel log',
    detail: '“We used less than expected on the motor-sail leg.”',
  },
  {
    id: 'e3',
    date: '2026-11-29',
    time: '17:05',
    who: 'Tomas',
    type: 'Maintenance',
    summary: 'Tomas logged an impeller change',
    detail: 'Replaced the raw-water impeller; old one had two cracked vanes.',
  },
  {
    id: 'e4',
    date: '2026-11-29',
    time: '11:30',
    who: 'Ada',
    type: 'Edits',
    summary: 'Ada added Gull Point to the plan',
    detail: 'New overnight anchorage with good holding in sand.',
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto' }}>
        <ActivityFeed
          events={EVENTS}
          types={['Edits', 'Comments', 'Maintenance']}
        />
      </Box>
    </LayerwakeMui>
  );
}
