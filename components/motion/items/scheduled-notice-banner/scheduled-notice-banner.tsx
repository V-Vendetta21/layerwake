'use client';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';

export type NoticeState =
  | { kind: 'showing' }
  | { kind: 'dismissed' }
  | { kind: 'snoozed'; until: number };

/** Whether the notice should be visible at `now`. */
export function isVisible(state: NoticeState, now: number) {
  return (
    state.kind === 'showing' || (state.kind === 'snoozed' && now >= state.until)
  );
}

/**
 * A notice that can be dismissed for good or snoozed until later. The
 * decision is plain data (`NoticeState`), so you can store it anywhere and
 * the banner reappears when a snooze ends.
 */
export function ScheduledNoticeBanner({
  title,
  message,
  state,
  onChange,
  now,
  snoozeMs = 60 * 60 * 1000,
  snoozeLabel = 'Remind me in an hour',
}: {
  title: string;
  message: string;
  state: NoticeState;
  onChange: (state: NoticeState) => void;
  now: number;
  snoozeMs?: number;
  snoozeLabel?: string;
}) {
  return (
    <Collapse in={isVisible(state, now)} unmountOnExit>
      <Alert
        severity='warning'
        role='region'
        aria-label={title}
        action={
          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
            }}
          >
            <Button
              color='inherit'
              size='small'
              onClick={() =>
                onChange({ kind: 'snoozed', until: now + snoozeMs })
              }
            >
              {snoozeLabel}
            </Button>
            <Button
              color='inherit'
              size='small'
              onClick={() => onChange({ kind: 'dismissed' })}
            >
              Dismiss
            </Button>
          </Box>
        }
      >
        <AlertTitle>{title}</AlertTitle>
        {message}
      </Alert>
    </Collapse>
  );
}
