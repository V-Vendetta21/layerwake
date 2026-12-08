'use client';

import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Zone {
  /** IANA time zone, e.g. Europe/Lisbon. */
  id: string;
  label: string;
}

export interface ZoneTime {
  zone: Zone;
  time: string;
  hour: number;
  dayShift: -1 | 0 | 1;
  working: boolean;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Local wall time of one UTC instant in each zone, with working-hours flags. */
export function compareZones(
  instant: Date,
  zones: Zone[],
  [from, to]: [number, number] = [8, 18]
): ZoneTime[] {
  const utcDay = instant.getUTCDate();
  return zones.map((zone) => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone.id,
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(instant);
    const get = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value ?? 0);
    const hour = get('hour');
    const day = get('day');
    // Day shift relative to UTC; month ends wrap, so compare loosely.
    const dayShift = day === utcDay ? 0 : day > utcDay || day === 1 ? 1 : -1;
    return {
      zone,
      hour,
      time: `${pad(hour)}:${pad(get('minute'))}`,
      dayShift: dayShift as ZoneTime['dayShift'],
      working: hour >= from && hour < to,
    };
  });
}

/**
 * Choose the places a meeting spans and a time in the first one; every
 * other place shows its local time, whether it is inside working hours,
 * and whether it falls on the previous or next day. Times come from the
 * browser's own time zone data (Intl), so daylight saving is handled.
 */
export function TimezoneComparisonPicker({
  options,
  value,
  onChange,
  date,
  hour,
  onHourChange,
}: {
  options: Zone[];
  value: Zone[];
  onChange: (zones: Zone[]) => void;
  /** The meeting day, as YYYY-MM-DD. */
  date: string;
  /** Meeting hour in the first chosen zone. */
  hour: number;
  onHourChange: (hour: number) => void;
}) {
  const home = value[0];
  // Find the UTC instant whose wall time in the home zone is `hour`.
  const instant = (() => {
    const guess = new Date(`${date}T${pad(hour)}:00:00Z`);
    if (!home) return guess;
    const [{ hour: seen, dayShift }] = compareZones(guess, [home]);
    const offset = seen + dayShift * 24 - hour;
    return new Date(guess.getTime() - offset * 3600000);
  })();
  const rows = compareZones(instant, value);
  const working = rows.filter((r) => r.working).length;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Autocomplete
        multiple
        options={options}
        value={value}
        onChange={(_, zones) => onChange(zones)}
        getOptionLabel={(z) => z.label}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        filterSelectedOptions
        renderValue={(selected, getItemProps) =>
          selected.map((z, index) => {
            const { key, ...props } = getItemProps({ index });
            return <Chip key={key} label={z.label} size='small' {...props} />;
          })
        }
        renderInput={(params) => (
          <TextField
            {...params}
            label='Places'
            helperText='The first place sets the meeting time.'
          />
        )}
      />
      <TextField
        select
        size='small'
        label={home ? `Meeting time in ${home.label}` : 'Meeting time'}
        value={hour}
        onChange={(e) => onHourChange(Number(e.target.value))}
        disabled={!home}
        sx={{ maxWidth: 240 }}
      >
        {Array.from({ length: 24 }, (_, h) => (
          <MenuItem key={h} value={h}>
            {pad(h)}:00
          </MenuItem>
        ))}
      </TextField>
      <List dense aria-label='Local times' disablePadding>
        {rows.map((r) => (
          <ListItem
            key={r.zone.id}
            divider
            secondaryAction={
              <Typography
                variant='body2'
                sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
              >
                {r.time}
                {r.dayShift === 1
                  ? ' (next day)'
                  : r.dayShift === -1
                    ? ' (previous day)'
                    : ''}
              </Typography>
            }
          >
            <ListItemText
              primary={r.zone.label}
              secondary={
                r.working ? 'Within 08:00–18:00' : 'Outside working hours'
              }
            />
          </ListItem>
        ))}
      </List>
      <Typography role='status' variant='body2' color='text.secondary'>
        {rows.length
          ? `Inside working hours for ${working} of ${rows.length} place${rows.length === 1 ? '' : 's'}.`
          : 'Choose at least one place.'}
      </Typography>
    </Box>
  );
}
