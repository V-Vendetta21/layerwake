'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Booking {
  id: string;
  boat: string;
  nights: number;
  paid: boolean;
}

/** What a new nightly rate would change: only unpaid bookings move. */
export function rateImpact(bookings: Booking[], from: number, to: number) {
  const affected = bookings.filter((b) => !b.paid);
  const nights = affected.reduce((n, b) => n + b.nights, 0);
  return {
    affected,
    skipped: bookings.length - affected.length,
    delta: nights * (to - from),
  };
}

const money = (n: number) =>
  `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} EUR`;

/**
 * Before a bulk change is applied, show what it will touch: how many
 * records, which ones (with examples), what is left alone and why, and the
 * total effect. Applying needs an explicit confirmation.
 * A Layerwake original.
 */
export function ChangeImpactPreview({
  bookings,
  rate,
  onApply,
}: {
  bookings: Booking[];
  rate: number;
  onApply: (rate: number) => void;
}) {
  const [next, setNext] = useState(String(rate));
  const [sure, setSure] = useState(false);
  const value = Number(next);
  const valid = next.trim() !== '' && Number.isFinite(value) && value > 0;
  const impact = valid ? rateImpact(bookings, rate, value) : null;
  const changed = valid && value !== rate;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <TextField
        size='small'
        type='number'
        label='New nightly rate (EUR)'
        value={next}
        onChange={(e) => {
          setNext(e.target.value);
          setSure(false);
        }}
        error={!valid}
        helperText={
          valid ? `Currently ${rate} EUR a night.` : 'Enter a rate above zero.'
        }
        sx={{ maxWidth: 240 }}
      />
      {impact && changed ? (
        <Box
          role='region'
          aria-label='Impact'
          sx={{
            p: 1.5,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            display: 'grid',
            gap: 0.5,
          }}
        >
          <Typography sx={{ fontWeight: 700 }}>
            Changes {impact.affected.length} booking
            {impact.affected.length === 1 ? '' : 's'}, {money(impact.delta)} in
            total
          </Typography>
          <List dense disablePadding aria-label='Bookings that change'>
            {impact.affected.slice(0, 3).map((b) => (
              <ListItem key={b.id} disableGutters>
                <ListItemText
                  primary={`${b.boat}, ${b.nights} night${b.nights === 1 ? '' : 's'}`}
                  secondary={`${b.nights * rate} → ${b.nights * value} EUR`}
                />
              </ListItem>
            ))}
          </List>
          {impact.affected.length > 3 ? (
            <Typography variant='caption'>
              and {impact.affected.length - 3} more.
            </Typography>
          ) : null}
          <Typography variant='caption' color='text.secondary'>
            {impact.skipped} paid booking
            {impact.skipped === 1 ? ' keeps its' : 's keep their'} price.
          </Typography>
        </Box>
      ) : null}
      <FormControlLabel
        control={
          <Checkbox
            checked={sure}
            disabled={!changed}
            onChange={(e) => setSure(e.target.checked)}
          />
        }
        label='I’ve checked what changes'
      />
      <Button
        variant='contained'
        size='small'
        sx={{ justifySelf: 'start' }}
        disabled={!changed || !sure}
        onClick={() => {
          onApply(value);
          setSure(false);
        }}
      >
        Apply new rate
      </Button>
    </Box>
  );
}
