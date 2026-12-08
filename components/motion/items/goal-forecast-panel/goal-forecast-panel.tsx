'use client';

import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Gauge } from '@mui/x-charts/Gauge';

export interface Forecast {
  progress: number | null;
  weeksLeft: number | null;
  message: string;
}

/** Progress toward a target and, at the given weekly rate, when it is reached. */
export function forecast(
  current: number,
  target: number,
  perWeek: number
): Forecast {
  if (!(target > 0))
    return {
      progress: null,
      weeksLeft: null,
      message: 'Set a target above zero to track progress.',
    };
  const progress = Math.min(100, (current / target) * 100);
  if (current >= target)
    return { progress, weeksLeft: 0, message: 'Target reached.' };
  if (!(perWeek > 0))
    return {
      progress,
      weeksLeft: null,
      message: 'At no weekly progress, there is no forecast date.',
    };
  const weeksLeft = Math.ceil((target - current) / perWeek);
  return {
    progress,
    weeksLeft,
    message: `At ${perWeek} a week, the target is about ${weeksLeft} week${weeksLeft === 1 ? '' : 's'} away.`,
  };
}

/**
 * A goal with a gauge, a progress bar and a plain-language forecast.
 * Edit the current value, the target or the weekly rate; a zero target or
 * zero rate is explained instead of producing a meaningless number.
 */
export function GoalForecastPanel({
  title,
  unit,
  current,
  target,
  perWeek,
  onChange,
}: {
  title: string;
  unit: string;
  current: number;
  target: number;
  perWeek: number;
  onChange: (next: {
    current: number;
    target: number;
    perWeek: number;
  }) => void;
}) {
  const f = forecast(current, target, perWeek);
  const field = (
    label: string,
    key: 'current' | 'target' | 'perWeek',
    value: number
  ) => (
    <TextField
      size='small'
      type='number'
      label={label}
      value={Number.isFinite(value) ? value : ''}
      onChange={(e) =>
        onChange({
          current,
          target,
          perWeek,
          [key]: e.target.value === '' ? 0 : Number(e.target.value),
        })
      }
      slotProps={{ htmlInput: { min: 0 } }}
      sx={{ width: 130 }}
    />
  );
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: '160px minmax(0, 1fr)',
        },
        gap: 2,
        alignItems: 'center',
      }}
    >
      <Box aria-hidden='true' sx={{ height: 140 }}>
        <Gauge
          value={f.progress ?? 0}
          valueMax={100}
          startAngle={-110}
          endAngle={110}
          innerRadius='72%'
          text={f.progress === null ? '–' : `${Math.round(f.progress)}%`}
          sx={{
            '& .MuiGauge-valueArc': { fill: 'currentColor' },
            color: 'text.primary',
          }}
        />
      </Box>
      <Box sx={{ display: 'grid', gap: 1.25 }}>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {field(`Current (${unit})`, 'current', current)}
          {field(`Target (${unit})`, 'target', target)}
          {field(`Per week (${unit})`, 'perWeek', perWeek)}
        </Box>
        <LinearProgress
          variant='determinate'
          value={f.progress ?? 0}
          aria-label={`${title} progress`}
          aria-valuetext={
            f.progress === null
              ? 'No target'
              : `${Math.round(f.progress)} percent`
          }
        />
        <Typography role='status' variant='body2'>
          {current} of {target} {unit}
          {f.progress === null ? '' : ` (${Math.round(f.progress)}%)`}.{' '}
          {f.message}
        </Typography>
      </Box>
    </Box>
  );
}
