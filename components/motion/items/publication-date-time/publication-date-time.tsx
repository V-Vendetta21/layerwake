'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import type { DateTimeValidationError } from '@mui/x-date-pickers/models';

/**
 * Schedule a publication for a future moment, entered in an explicit time
 * zone. The result is spelled out in that zone and in UTC, so there's no
 * doubt about when it goes out.
 */
export function PublicationDateTime({
  value,
  onChange,
  timezone,
  now,
  label = 'Publish at',
}: {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  /** IANA zone the time is entered in, e.g. Europe/Amsterdam. */
  timezone: string;
  /** The current moment, so the demo can use a fixed clock. */
  now: Dayjs;
  label?: string;
}) {
  const [error, setError] = useState<DateTimeValidationError | null>(null);
  const zoneName = (d: Dayjs) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      timeZoneName: 'short',
    })
      .formatToParts(d.toDate())
      .find((p) => p.type === 'timeZoneName')?.value ?? timezone;
  const message =
    error === 'minDate' || error === 'minTime' || error === 'disablePast'
      ? 'Choose a time in the future.'
      : error === 'invalidDate'
        ? 'Enter a full date and time.'
        : null;
  const ok = value && value.isValid() && !error;

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <DateTimePicker
        label={`${label} (${timezone})`}
        value={value}
        onChange={onChange}
        onError={setError}
        timezone={timezone}
        minDateTime={now}
        ampm={false}
        slotProps={{
          textField: {
            helperText: message ?? `Times are in ${timezone}.`,
            error: !!message,
          },
        }}
      />
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {ok
          ? `Publishes ${value!.tz(timezone).format('ddd D MMM YYYY, HH:mm')} ${zoneName(value!)} (${value!.utc().format('HH:mm')} UTC).`
          : 'Not scheduled.'}
      </Typography>
    </Box>
  );
}
