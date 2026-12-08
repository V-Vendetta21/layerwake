'use client';

import { useState } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

export interface CurrencyAmountFieldProps {
  /** The stored amount, or null when empty. */
  value: number | null;
  onChange: (value: number | null) => void;
  currency: string;
  locale: string;
  label?: string;
}

function parts(locale: string, currency: string) {
  const f = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const p = f.formatToParts(12345.6);
  return {
    symbol: p.find((x) => x.type === 'currency')?.value ?? currency,
    decimal: p.find((x) => x.type === 'decimal')?.value ?? '.',
    digits: f.resolvedOptions().maximumFractionDigits ?? 2,
  };
}

/** Reads what someone typed using the locale's decimal mark. */
export function parseAmount(
  text: string,
  locale: string,
  currency: string
): number | null | 'invalid' {
  const { decimal, digits } = parts(locale, currency);
  const cleaned = text.replace(/[\s  ]/g, '');
  if (!cleaned) return null;
  const otherMark = decimal === ',' ? '.' : ',';
  const normalised = cleaned.split(otherMark).join('').replace(decimal, '.');
  if (!/^\d+(\.\d*)?$/.test(normalised)) return 'invalid';
  const n = Number(normalised);
  const [, fraction = ''] = normalised.split('.');
  return fraction.length > digits ? 'invalid' : n;
}

/**
 * A money field. While editing it shows plain digits in the locale's
 * decimal style; when you leave it, the amount is formatted. The stored value
 * is always a number, so editing and storage never disagree.
 */
export function CurrencyAmountField({
  value,
  onChange,
  currency,
  locale,
  label = 'Amount',
}: CurrencyAmountFieldProps) {
  const { symbol, decimal, digits } = parts(locale, currency);
  // Plain digits for editing: 1250.50 becomes 1250.5, 1250.00 becomes 1250.
  // Only a fraction is trimmed, so whole amounts (and yen) stay intact.
  const plain = (n: number | null) => {
    if (n === null) return '';
    const fixed = n.toFixed(digits);
    return (digits ? fixed.replace(/\.?0+$/, '') : fixed).replace('.', decimal);
  };
  const pretty = (n: number | null) =>
    n === null
      ? ''
      : new Intl.NumberFormat(locale, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(n);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(pretty(value));
  const parsed = parseAmount(text, locale, currency);
  const error =
    parsed === 'invalid'
      ? digits === 0
        ? `${currency} has no minor units. Enter a whole number.`
        : `Enter an amount with up to ${digits} decimals, using “${decimal}”.`
      : null;

  return (
    <TextField
      label={label}
      value={editing ? text : pretty(value)}
      onFocus={() => {
        setEditing(true);
        setText(plain(value));
      }}
      onBlur={() => {
        setEditing(false);
        if (parsed !== 'invalid') onChange(parsed);
      }}
      onChange={(e) => {
        setText(e.target.value);
        const next = parseAmount(e.target.value, locale, currency);
        if (next !== 'invalid') onChange(next);
      }}
      error={!!error}
      helperText={
        error ?? `${currency} · ${digits} decimal${digits === 1 ? '' : 's'}`
      }
      slotProps={{
        htmlInput: { inputMode: digits ? 'decimal' : 'numeric' },
        input: {
          startAdornment: (
            <InputAdornment position='start'>{symbol}</InputAdornment>
          ),
        },
      }}
    />
  );
}
