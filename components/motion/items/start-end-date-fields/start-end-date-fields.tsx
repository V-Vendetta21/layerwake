'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

export interface DateRangeValue {
  start: Dayjs | null;
  end: Dayjs | null;
}

/** Problems with the pair, or null when it is a usable range. */
export function rangeError({ start, end }: DateRangeValue): string | null {
  if (!start || !end || !start.isValid() || !end.isValid()) return null;
  return end.isBefore(start, 'day')
    ? 'The end date is before the start date.'
    : null;
}

/**
 * A start and an end, each its own date picker (the free Community API has
 * single-date pickers only). The end can't be set before the start, a start
 * moved past the end is flagged, and the length of the range is shown.
 */
export function StartEndDateFields({
  value,
  onChange,
  labels = ['Start', 'End'],
}: {
  value: DateRangeValue;
  onChange: (v: DateRangeValue) => void;
  labels?: [string, string];
}) {
  const error = rangeError(value);
  const nights =
    value.start &&
    value.end &&
    !error &&
    value.start.isValid() &&
    value.end.isValid()
      ? value.end.diff(value.start, 'day')
      : null;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 1.5,
        }}
      >
        <DatePicker
          label={labels[0]}
          value={value.start}
          onChange={(start) => onChange({ ...value, start })}
        />
        <DatePicker
          label={labels[1]}
          value={value.end}
          minDate={value.start ?? undefined}
          onChange={(end) => onChange({ ...value, end })}
          slotProps={{
            textField: { error: !!error, helperText: error ?? ' ' },
          }}
        />
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {error
          ? 'Fix the dates to see the length.'
          : nights === null
            ? 'Choose both dates.'
            : `${nights} night${nights === 1 ? '' : 's'}: ${value.start!.format('D MMM')} to ${value.end!.format('D MMM YYYY')}.`}
      </Typography>
    </Box>
  );
}
