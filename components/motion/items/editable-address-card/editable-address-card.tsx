'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Address {
  name: string;
  line1: string;
  line2: string;
  city: string;
  postal: string;
  country: string;
}

export interface CountryRule {
  code: string;
  label: string;
  /** Pattern for the postal code, and an example of it. */
  postal: RegExp;
  example: string;
}

export function addressErrors(a: Address, countries: CountryRule[]) {
  const e: Partial<Record<keyof Address, string>> = {};
  if (!a.name.trim()) e.name = 'Enter a name.';
  if (!a.line1.trim()) e.line1 = 'Enter a street address.';
  if (!a.city.trim()) e.city = 'Enter a town or city.';
  const rule = countries.find((c) => c.code === a.country);
  if (rule && !rule.postal.test(a.postal.trim()))
    e.postal = `Use the ${rule.label} format, such as ${rule.example}.`;
  return e;
}

/** An address as a readable card, edited in a dialog with validation. */
export function EditableAddressCard({
  value,
  onChange,
  countries,
  title = 'Delivery address',
}: {
  value: Address;
  onChange: (value: Address) => void;
  countries: CountryRule[];
  title?: string;
}) {
  const [draft, setDraft] = useState<Address | null>(null);
  const [tried, setTried] = useState(false);
  const errors = draft ? addressErrors(draft, countries) : {};
  const country = countries.find((c) => c.code === value.country);
  const set = (key: keyof Address) => ({
    value: draft?.[key] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      draft && setDraft({ ...draft, [key]: e.target.value }),
    error: tried && !!errors[key],
    helperText: (tried && errors[key]) || ' ',
  });
  const save = () => {
    setTried(true);
    if (!draft || Object.keys(errors).length) return;
    onChange(
      Object.fromEntries(
        Object.entries(draft).map(([k, v]) => [k, v.trim()])
      ) as unknown as Address
    );
    setDraft(null);
  };

  return (
    <>
      <Card variant='outlined'>
        <CardContent>
          <Typography variant='overline' color='text.secondary'>
            {title}
          </Typography>
          <Box
            component='address'
            sx={{ fontStyle: 'normal', lineHeight: 1.6 }}
          >
            <strong>{value.name}</strong>
            <br />
            {value.line1}
            {value.line2 ? (
              <>
                <br />
                {value.line2}
              </>
            ) : null}
            <br />
            {value.postal} {value.city}
            <br />
            {country?.label ?? value.country}
          </Box>
        </CardContent>
        <CardActions>
          <Button
            onClick={() => {
              setDraft(value);
              setTried(false);
            }}
          >
            Edit address
          </Button>
        </CardActions>
      </Card>
      <Dialog
        open={!!draft}
        onClose={() => setDraft(null)}
        fullWidth
        maxWidth='xs'
      >
        <DialogTitle>Edit {title.toLowerCase()}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 0.5, pt: '8px !important' }}>
          {tried && Object.keys(errors).length ? (
            <Typography role='alert' variant='body2' sx={{ fontWeight: 700 }}>
              Fix {Object.keys(errors).length} field
              {Object.keys(errors).length === 1 ? '' : 's'} to save.
            </Typography>
          ) : null}
          <TextField label='Name' {...set('name')} />
          <TextField label='Street address' {...set('line1')} />
          <TextField label='Apartment, suite (optional)' {...set('line2')} />
          <TextField select label='Country' {...set('country')}>
            {countries.map((c) => (
              <MenuItem key={c.code} value={c.code}>
                {c.label}
              </MenuItem>
            ))}
          </TextField>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 1 }}>
            <TextField label='Postal code' {...set('postal')} />
            <TextField label='Town or city' {...set('city')} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDraft(null)}>Cancel</Button>
          <Button variant='contained' onClick={save}>
            Save address
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
