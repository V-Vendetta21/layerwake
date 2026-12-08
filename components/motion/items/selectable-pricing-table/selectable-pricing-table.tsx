'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import FormControlLabel from '@mui/material/FormControlLabel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

export interface Plan {
  id: string;
  name: string;
  /** Price per month when billed monthly, and per year when billed yearly. */
  monthly: number;
  yearly: number;
  features: string[];
}

/**
 * Plans side by side with a billing switch. Prices are explicit for both
 * periods (yearly also shows the monthly equivalent and the saving), and
 * choosing a plan says exactly what would be billed.
 */
export function SelectablePricingTable({
  plans,
  currency = 'EUR',
  locale = 'en-IE',
  onChoose,
}: {
  plans: Plan[];
  currency?: string;
  locale?: string;
  onChoose: (plan: Plan, period: 'monthly' | 'yearly') => void;
}) {
  const [yearly, setYearly] = useState(false);
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: n % 1 ? 2 : 0,
    }).format(n);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <FormControlLabel
        control={
          <Switch
            checked={yearly}
            onChange={(e) => setYearly(e.target.checked)}
          />
        }
        label='Bill yearly'
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: `repeat(${plans.length}, 1fr)`,
          },
          gap: 1.5,
        }}
      >
        {plans.map((p) => {
          const saving = p.monthly * 12 - p.yearly;
          return (
            <Card
              key={p.id}
              variant='outlined'
              component='section'
              aria-label={`${p.name} plan`}
            >
              <CardContent>
                <Typography sx={{ fontWeight: 700 }}>{p.name}</Typography>
                <Typography
                  variant='h5'
                  component='p'
                  sx={{ fontWeight: 800, mt: 1 }}
                >
                  {yearly ? money(p.yearly) : money(p.monthly)}
                  <Typography
                    component='span'
                    variant='body2'
                    color='text.secondary'
                  >
                    {yearly ? ' / year' : ' / month'}
                  </Typography>
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {yearly
                    ? `${money(p.yearly / 12)} a month${saving > 0 ? ` · saves ${money(saving)}` : ''}`
                    : `${money(p.monthly * 12)} a year`}
                </Typography>
                <List dense>
                  {p.features.map((f) => (
                    <ListItem key={f} disableGutters sx={{ py: 0 }}>
                      · {f}
                    </ListItem>
                  ))}
                </List>
              </CardContent>
              <CardActions>
                <Button
                  fullWidth
                  variant='contained'
                  onClick={() => onChoose(p, yearly ? 'yearly' : 'monthly')}
                >
                  Choose {p.name}
                </Button>
              </CardActions>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}
