'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';

export interface QuantityStockStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Units available. The quantity never exceeds it. */
  stock: number;
  unitPrice: number;
  currency?: string;
  locale?: string;
  label?: string;
}

/**
 * Choose a quantity between 1 and the stock on hand, by button or by typing.
 * Typed values outside the range are corrected when the field loses focus,
 * with a note saying why. The subtotal follows the committed quantity.
 */
export function QuantityStockStepper({
  value,
  onChange,
  stock,
  unitPrice,
  currency = 'USD',
  locale = 'en-US',
  label = 'Quantity',
}: QuantityStockStepperProps) {
  const [text, setText] = useState(String(value));
  const [note, setNote] = useState<string | null>(null);
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const set = (next: number, why: string | null = null) => {
    const clamped = Math.min(stock, Math.max(1, Math.round(next)));
    onChange(clamped);
    setText(String(clamped));
    setNote(why);
  };
  const commit = () => {
    const n = Number(text);
    if (text.trim() === '' || !Number.isFinite(n))
      set(value, `Kept ${value}: enter a whole number.`);
    else if (n > stock)
      set(stock, `Only ${stock} in stock, so the quantity is ${stock}.`);
    else if (n < 1) set(1, 'The minimum is 1.');
    else set(n);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <ButtonGroup aria-label={`${label}, 1 to ${stock}`}>
        <Button
          aria-label='Decrease quantity'
          onClick={() => set(value - 1)}
          disabled={value <= 1}
        >
          <Remove fontSize='small' />
        </Button>
        <TextField
          label={label}
          value={text}
          size='small'
          onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ''))}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              set(value + 1);
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              set(value - 1);
            }
          }}
          slotProps={{
            htmlInput: {
              inputMode: 'numeric',
              style: { textAlign: 'center', width: 64 },
            },
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
        />
        <Button
          aria-label='Increase quantity'
          onClick={() =>
            set(value + 1, value + 1 > stock ? `Only ${stock} in stock.` : null)
          }
          disabled={value >= stock}
        >
          <Add fontSize='small' />
        </Button>
      </ButtonGroup>
      <Typography variant='body2' color='text.secondary'>
        {stock - value === 0
          ? 'You have every unit in stock.'
          : `${stock} in stock · ${money.format(unitPrice)} each`}
      </Typography>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        Subtotal: {money.format(unitPrice * value)}
        {note ? ` · ${note}` : ''}
      </Typography>
    </Box>
  );
}
