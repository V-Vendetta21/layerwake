'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface DayHours {
  day: string;
  on: boolean;
  /** 24-hour HH:mm. */
  start: string;
  end: string;
}

const minutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** Error for one day, or null. */
export function dayError(d: DayHours): string | null {
  if (!d.on) return null;
  if (!d.start || !d.end) return 'Enter both times.';
  return minutes(d.end) <= minutes(d.start) ? 'Ends before it starts.' : null;
}

/** Total available hours across valid days. */
export function weeklyHours(days: DayHours[]) {
  return days.reduce(
    (sum, d) =>
      d.on && !dayError(d)
        ? sum + (minutes(d.end) - minutes(d.start)) / 60
        : sum,
    0
  );
}

/**
 * Set availability day by day: switch a day on, give its hours, or copy the
 * first day to the other weekdays. Invalid hours are explained on the day
 * itself, and the weekly total only counts valid days.
 */
export function WeeklyAvailabilityEditor({
  value,
  onChange,
}: {
  value: DayHours[];
  onChange: (days: DayHours[]) => void;
}) {
  const set = (i: number, patch: Partial<DayHours>) =>
    onChange(value.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const first = value[0];
  const valid = value.filter((d) => d.on && !dayError(d));
  const problems = value.filter((d) => dayError(d)).length;
  const hours = weeklyHours(value);

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      {value.map((d, i) => {
        const error = dayError(d);
        return (
          <Box
            key={d.day}
            role='group'
            aria-label={d.day}
            sx={{
              display: 'grid',
              gridTemplateColumns: '130px repeat(2, minmax(0, 1fr))',
              gap: 1,
              alignItems: 'start',
            }}
          >
            <FormControlLabel
              label={d.day}
              control={
                <Checkbox
                  size='small'
                  checked={d.on}
                  onChange={(e) => set(i, { on: e.target.checked })}
                />
              }
              sx={{ mt: 0.25 }}
            />
            <TextField
              size='small'
              type='time'
              label='From'
              value={d.start}
              disabled={!d.on}
              onChange={(e) => set(i, { start: e.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!error}
            />
            <TextField
              size='small'
              type='time'
              label='To'
              value={d.end}
              disabled={!d.on}
              onChange={(e) => set(i, { end: e.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!error}
              helperText={error ?? undefined}
            />
          </Box>
        );
      })}
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          flexWrap: 'wrap',
          alignItems: 'center',
          mt: 1,
        }}
      >
        <Button
          size='small'
          variant='outlined'
          disabled={!first?.on || !!dayError(first)}
          onClick={() =>
            onChange(
              value.map((d, i) =>
                i > 0 && i < 5
                  ? { ...d, on: true, start: first.start, end: first.end }
                  : d
              )
            )
          }
        >
          Copy {first?.day} to weekdays
        </Button>
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          Available {valid.length} day{valid.length === 1 ? '' : 's'},{' '}
          {Number(hours.toFixed(2))} hours a week
          {problems
            ? `. ${problems} day${problems === 1 ? ' needs' : 's need'} fixing.`
            : '.'}
        </Typography>
      </Box>
    </Box>
  );
}
