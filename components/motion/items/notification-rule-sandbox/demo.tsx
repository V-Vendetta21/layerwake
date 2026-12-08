import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  NotificationRuleSandbox,
  type Rules,
  type SampleEvent,
} from './notification-rule-sandbox';

const EVENTS: SampleEvent[] = [
  {
    id: 'e1',
    kind: 'wind',
    hour: 6,
    value: 31,
    urgent: true,
    text: 'Gale warning, 31 kn',
  },
  { id: 'e2', kind: 'booking', hour: 9, text: 'New booking: Kestrel' },
  { id: 'e3', kind: 'wind', hour: 13, value: 18, text: 'Wind 18 kn' },
  { id: 'e4', kind: 'invoice', hour: 15, text: 'Invoice paid by Halyard' },
  { id: 'e5', kind: 'wind', hour: 17, value: 24, text: 'Wind 24 kn' },
  { id: 'e6', kind: 'booking', hour: 23, text: 'New booking: Cormorant' },
];

export default function Demo() {
  const [rules, setRules] = useState<Rules>({
    windOver: 20,
    bookings: true,
    quietFrom: 22,
    quietTo: 7,
    channel: 'push',
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <NotificationRuleSandbox
          rules={rules}
          onChange={setRules}
          events={EVENTS}
        />
      </Box>
    </LayerwakeMui>
  );
}
