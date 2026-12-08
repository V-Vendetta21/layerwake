import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  isVisible,
  ScheduledNoticeBanner,
  type NoticeState,
} from './scheduled-notice-banner';

const HOUR = 60 * 60 * 1000;

export default function Demo() {
  // A simulated clock, so the snooze can be tested without waiting an hour.
  const [now, setNow] = useState(Date.UTC(2026, 11, 8, 9, 0));
  const [state, setState] = useState<NoticeState>({ kind: 'showing' });
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
  const describe =
    state.kind === 'showing'
      ? 'Showing.'
      : state.kind === 'dismissed'
        ? 'Dismissed for good.'
        : isVisible(state, now)
          ? 'Snooze ended: showing again.'
          : `Snoozed until ${time.format(state.until)}.`;
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 480, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <ScheduledNoticeBanner
          title='Harbor maintenance on Sunday'
          message='The fuel dock is closed 08:00–12:00. Fill up on Saturday.'
          state={state}
          onChange={setState}
          now={now}
        />
        <Typography role='status' variant='body2'>
          Clock {time.format(now)} UTC · {describe}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            size='small'
            variant='outlined'
            onClick={() => setNow(now + HOUR)}
          >
            Advance clock 1 hour
          </Button>
          <Button
            size='small'
            onClick={() => setState({ kind: 'showing' })}
            disabled={state.kind === 'showing'}
          >
            Restore the notice (for testing)
          </Button>
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
