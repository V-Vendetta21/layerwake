'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import type { TimeValidationError } from '@mui/x-date-pickers/models';

/**
 * Pick an appointment time within opening hours, in fixed steps, avoiding
 * booked slots. Anything outside those rules is explained in words, not just
 * shown in red.
 */
export function AppointmentTimePicker({
  value,
  onChange,
  open: [openH, closeH],
  booked,
  step = 30,
  label = 'Time',
}: {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  /** Opening hours, e.g. [9, 17] for 09:00–17:00 (last slot before closing). */
  open: [number, number];
  /** Booked start times as HH:mm. */
  booked: string[];
  step?: number;
  label?: string;
}) {
  const [error, setError] = useState<TimeValidationError | null>(null);
  const isBooked = (t: Dayjs) => booked.includes(t.format('HH:mm'));
  const base = value ?? null;
  const message =
    error === 'minTime' || error === 'maxTime'
      ? `Choose a time between ${String(openH).padStart(2, '0')}:00 and ${String(closeH).padStart(2, '0')}:00.`
      : error === 'minutesStep'
        ? `Appointments start every ${step} minutes.`
        : error === 'shouldDisableTime-minutes' ||
            error === 'shouldDisableTime-hours'
          ? 'That slot is already booked.'
          : error === 'invalidDate'
            ? 'Enter a time such as 10:30.'
            : null;
  const valid = base && base.isValid() && !error;

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <TimePicker
        label={label}
        value={value}
        onChange={onChange}
        onError={setError}
        ampm={false}
        minutesStep={step}
        minTime={(value ?? null)?.hour(openH).minute(0)}
        maxTime={(value ?? null)
          ?.hour(closeH)
          .minute(0)
          .subtract(step, 'minute')}
        shouldDisableTime={(t, view) => view === 'minutes' && isBooked(t)}
        skipDisabled
        slotProps={{
          textField: {
            helperText:
              message ??
              `Open ${openH}:00–${closeH}:00, every ${step} minutes.`,
            error: !!message,
          },
        }}
      />
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {valid
          ? `Booked for ${base!.format('HH:mm')} (simulated).`
          : 'No valid time chosen.'}
      </Typography>
      <Typography variant='caption' color='text.secondary'>
        Already booked: {booked.join(', ')}
      </Typography>
    </Box>
  );
}
