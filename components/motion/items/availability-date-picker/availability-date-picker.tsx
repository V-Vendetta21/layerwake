'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

export interface Unavailable {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  reason: string;
}

/**
 * Pick from the dates that are actually available. Unavailable dates are
 * disabled in the calendar and listed with their reasons, so “why can't I
 * pick that?” always has an answer; the choice is shown in full words.
 */
export function AvailabilityDatePicker({
  value,
  onChange,
  unavailable,
  closedWeekdays = [],
  label = 'Date',
  minDate,
  maxDate,
}: {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  unavailable: Unavailable[];
  /** 0 = Sunday … 6 = Saturday. */
  closedWeekdays?: number[];
  label?: string;
  minDate?: Dayjs;
  maxDate?: Dayjs;
}) {
  const reasonFor = (d: Dayjs) =>
    unavailable.find((u) => u.date === d.format('YYYY-MM-DD'))?.reason ??
    (closedWeekdays.includes(d.day())
      ? `Closed on ${d.format('dddd')}s`
      : null);
  const weekdayNames = closedWeekdays.map(
    (w) =>
      [
        'Sundays',
        'Mondays',
        'Tuesdays',
        'Wednesdays',
        'Thursdays',
        'Fridays',
        'Saturdays',
      ][w]
  );

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <DatePicker
        label={label}
        value={value}
        onChange={onChange}
        shouldDisableDate={(d) => !!reasonFor(d)}
        minDate={minDate}
        maxDate={maxDate}
        slotProps={{
          textField: {
            helperText:
              value && value.isValid() && reasonFor(value)
                ? `Not available: ${reasonFor(value)}.`
                : 'Unavailable dates are greyed out.',
            error: !!(value && value.isValid() && reasonFor(value)),
          },
        }}
      />
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {value && value.isValid() && !reasonFor(value)
          ? `Chosen: ${value.format('dddd D MMMM YYYY')}`
          : 'No date chosen yet.'}
      </Typography>
      <Box>
        <Typography variant='caption' color='text.secondary'>
          Not available
          {weekdayNames.length
            ? ` (also closed on ${weekdayNames.join(' and ')})`
            : ''}
          :
        </Typography>
        <Box component='ul' sx={{ m: 0, pl: 2.5, fontSize: 13 }}>
          {unavailable.map((u) => (
            <li key={u.date}>
              {new Date(`${u.date}T12:00:00`).toLocaleDateString('en-GB', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })}
              : {u.reason}
            </li>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
