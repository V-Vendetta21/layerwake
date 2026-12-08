'use client';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Rules {
  windOver: number;
  bookings: boolean;
  quietFrom: number;
  quietTo: number;
  channel: 'push' | 'email';
}

export interface SampleEvent {
  id: string;
  kind: 'wind' | 'booking' | 'invoice';
  hour: number;
  text: string;
  /** Wind events: knots. */
  value?: number;
  urgent?: boolean;
}

/** Whether an event notifies under the rules, and why or why not. */
export function evaluate(
  e: SampleEvent,
  r: Rules
): { notify: boolean; why: string } {
  const quiet =
    r.quietFrom > r.quietTo
      ? e.hour >= r.quietFrom || e.hour < r.quietTo
      : e.hour >= r.quietFrom && e.hour < r.quietTo;
  const matches =
    e.kind === 'wind'
      ? (e.value ?? 0) > r.windOver
      : e.kind === 'booking'
        ? r.bookings
        : false;
  const why =
    e.kind === 'wind'
      ? `${e.value} kn ${matches ? '>' : '≤'} ${r.windOver} kn`
      : e.kind === 'booking'
        ? r.bookings
          ? 'Bookings are on'
          : 'Bookings are off'
        : 'No rule for invoices';
  if (!matches) return { notify: false, why };
  if (quiet && !e.urgent)
    return { notify: false, why: `${why}, but held for quiet hours` };
  return {
    notify: true,
    why: quiet ? `${why}; urgent, so it breaks quiet hours` : why,
  };
}

const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;

/**
 * Try notification rules against a day of sample events before turning
 * them on: each event shows whether it would notify, by which channel, and
 * the reason, including quiet hours. A Layerwake original.
 */
export function NotificationRuleSandbox({
  rules,
  onChange,
  events,
}: {
  rules: Rules;
  onChange: (r: Rules) => void;
  events: SampleEvent[];
}) {
  const results = events.map((e) => ({ e, ...evaluate(e, rules) }));
  const count = results.filter((r) => r.notify).length;
  const hours = Array.from({ length: 24 }, (_, h) => h);
  return (
    <Box
      sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: 1,
        }}
      >
        <TextField
          size='small'
          type='number'
          label='Wind over (kn)'
          value={rules.windOver}
          onChange={(e) =>
            onChange({ ...rules, windOver: Number(e.target.value) || 0 })
          }
        />
        <TextField
          select
          size='small'
          label='Quiet from'
          value={rules.quietFrom}
          onChange={(e) =>
            onChange({ ...rules, quietFrom: Number(e.target.value) })
          }
        >
          {hours.map((h) => (
            <MenuItem key={h} value={h}>
              {pad(h)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size='small'
          label='Quiet until'
          value={rules.quietTo}
          onChange={(e) =>
            onChange({ ...rules, quietTo: Number(e.target.value) })
          }
        >
          {hours.map((h) => (
            <MenuItem key={h} value={h}>
              {pad(h)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size='small'
          label='Channel'
          value={rules.channel}
          onChange={(e) =>
            onChange({ ...rules, channel: e.target.value as Rules['channel'] })
          }
        >
          <MenuItem value='push'>Push</MenuItem>
          <MenuItem value='email'>Email</MenuItem>
        </TextField>
      </Box>
      <FormControlLabel
        control={
          <Checkbox
            checked={rules.bookings}
            onChange={(e) => onChange({ ...rules, bookings: e.target.checked })}
          />
        }
        label='Notify me of new bookings'
      />
      <Box sx={{ overflowX: 'auto' }}>
        <Table size='small' aria-label='Sample day'>
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>Event</TableCell>
              <TableCell>Result</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {results.map(({ e, notify, why }) => (
              <TableRow key={e.id}>
                <TableCell>{pad(e.hour)}</TableCell>
                <TableCell>{e.text}</TableCell>
                <TableCell>
                  <Typography
                    variant='body2'
                    sx={{ fontWeight: notify ? 700 : 400 }}
                  >
                    {notify
                      ? `${rules.channel === 'push' ? 'Push' : 'Email'}`
                      : 'Silent'}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {why}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {count} of {events.length} sample events would notify you.
      </Typography>
    </Box>
  );
}
