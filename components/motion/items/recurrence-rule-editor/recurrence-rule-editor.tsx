'use client';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Rule {
  start: string; // YYYY-MM-DD
  frequency: 'daily' | 'weekly';
  interval: number;
  /** 0 = Sunday … 6 = Saturday; used for weekly rules. */
  weekdays: number[];
  end:
    | { kind: 'never' }
    | { kind: 'count'; count: number }
    | { kind: 'until'; date: string };
}

const DAY = 86400000;
const parse = (iso: string) => new Date(`${iso}T12:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The first `limit` occurrences of a rule. */
export function occurrences(rule: Rule, limit = 5): string[] {
  const out: string[] = [];
  const start = parse(rule.start);
  if (Number.isNaN(start.getTime()) || rule.interval < 1) return out;
  const until =
    rule.end.kind === 'until' ? parse(rule.end.date).getTime() : Infinity;
  const max = rule.end.kind === 'count' ? rule.end.count : Infinity;
  const weekdays = rule.weekdays.length ? rule.weekdays : [start.getUTCDay()];
  for (let i = 0, made = 0; i < 3660 && out.length < limit && made < max; i++) {
    const d = new Date(start.getTime() + i * DAY);
    if (d.getTime() > until) break;
    const hit =
      rule.frequency === 'daily'
        ? i % rule.interval === 0
        : weekdays.includes(d.getUTCDay()) &&
          Math.floor(i / 7) % rule.interval === 0;
    if (hit) {
      out.push(iso(d));
      made++;
    }
  }
  return out;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Describe a repeating schedule: daily or on chosen weekdays, every N days
 * or weeks, ending never, after a count, or on a date. The next five dates
 * are previewed as you edit, so the rule is never abstract.
 */
export function RecurrenceRuleEditor({
  value,
  onChange,
}: {
  value: Rule;
  onChange: (r: Rule) => void;
}) {
  const next = occurrences(value);
  const unit = value.frequency === 'daily' ? 'day' : 'week';
  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          type='date'
          label='Starts'
          value={value.start}
          onChange={(e) => onChange({ ...value, start: e.target.value })}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          select
          size='small'
          label='Repeats'
          value={value.frequency}
          onChange={(e) =>
            onChange({
              ...value,
              frequency: e.target.value as Rule['frequency'],
            })
          }
          sx={{ minWidth: 120 }}
        >
          <MenuItem value='daily'>Daily</MenuItem>
          <MenuItem value='weekly'>Weekly</MenuItem>
        </TextField>
        <TextField
          size='small'
          type='number'
          label={`Every … ${unit}s`}
          value={value.interval}
          onChange={(e) =>
            onChange({
              ...value,
              interval: Math.max(1, Math.min(52, Number(e.target.value) || 1)),
            })
          }
          slotProps={{ htmlInput: { min: 1, max: 52 } }}
          sx={{ width: 120 }}
        />
      </Box>
      {value.frequency === 'weekly' ? (
        <FormGroup row aria-label='On these days'>
          {DAYS.map((d, i) => (
            <FormControlLabel
              key={d}
              label={d}
              control={
                <Checkbox
                  size='small'
                  checked={value.weekdays.includes(i)}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      weekdays: e.target.checked
                        ? [...value.weekdays, i].sort()
                        : value.weekdays.filter((x) => x !== i),
                    })
                  }
                />
              }
            />
          ))}
        </FormGroup>
      ) : null}
      <Box
        sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <TextField
          select
          size='small'
          label='Ends'
          value={value.end.kind}
          onChange={(e) => {
            const kind = e.target.value as Rule['end']['kind'];
            onChange({
              ...value,
              end:
                kind === 'count'
                  ? { kind, count: 10 }
                  : kind === 'until'
                    ? { kind, date: value.start }
                    : { kind },
            });
          }}
          sx={{ minWidth: 140 }}
        >
          <MenuItem value='never'>Never</MenuItem>
          <MenuItem value='count'>After a number</MenuItem>
          <MenuItem value='until'>On a date</MenuItem>
        </TextField>
        {value.end.kind === 'count' ? (
          <TextField
            size='small'
            type='number'
            label='Occurrences'
            value={value.end.count}
            onChange={(e) =>
              onChange({
                ...value,
                end: {
                  kind: 'count',
                  count: Math.max(1, Number(e.target.value) || 1),
                },
              })
            }
            sx={{ width: 120 }}
          />
        ) : null}
        {value.end.kind === 'until' ? (
          <TextField
            size='small'
            type='date'
            label='Last date'
            value={value.end.date}
            onChange={(e) =>
              onChange({
                ...value,
                end: { kind: 'until', date: e.target.value },
              })
            }
            slotProps={{ inputLabel: { shrink: true } }}
          />
        ) : null}
      </Box>
      <Box role='status'>
        <Typography variant='body2' sx={{ fontWeight: 700 }}>
          {next.length
            ? `Next ${next.length === 5 ? 'five' : next.length} date${next.length === 1 ? '' : 's'}`
            : 'No dates: check the start, days and end.'}
        </Typography>
        <Box component='ol' sx={{ m: 0, pl: 2.5, fontSize: 13 }}>
          {next.map((d) => (
            <li key={d}>
              {parse(d).toLocaleDateString('en-GB', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </li>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
