import { useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { CurrencyAmountField } from './currency-amount-field';

const OPTIONS = [
  { id: 'en-US|USD', label: 'US dollar (en-US)' },
  { id: 'de-DE|EUR', label: 'Euro (de-DE)' },
  { id: 'ja-JP|JPY', label: 'Japanese yen (ja-JP)' },
];

export default function Demo() {
  const [choice, setChoice] = useState(OPTIONS[0].id);
  const [amount, setAmount] = useState<number | null>(1250.5);
  const [locale, currency] = choice.split('|');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 380, mx: 'auto', display: 'grid', gap: 2 }}>
        <TextField
          select
          size='small'
          label='Currency'
          value={choice}
          onChange={(e) => {
            setChoice(e.target.value);
            setAmount(null);
          }}
        >
          {OPTIONS.map((o) => (
            <MenuItem key={o.id} value={o.id}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
        <CurrencyAmountField
          key={choice}
          label='Mooring fee'
          value={amount}
          onChange={setAmount}
          currency={currency}
          locale={locale}
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          Stored value: {amount === null ? 'empty' : `${amount} ${currency}`}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
