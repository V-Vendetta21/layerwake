'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

export type LengthUnit = 'px' | 'rem';

export interface UnitAwareMeasurementInputProps {
  /** The measurement in pixels. The single stored value. */
  px: number;
  onChange: (px: number) => void;
  /** Root font size in pixels, used to convert rem. */
  base: number;
  label?: string;
  min?: number;
  max?: number;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Edit a length in pixels or rem. The stored value is always pixels, so
 * switching unit converts what you see without changing the measurement.
 */
export function UnitAwareMeasurementInput({
  px,
  onChange,
  base,
  label = 'Padding',
  min = 0,
  max = 512,
}: UnitAwareMeasurementInputProps) {
  const [unit, setUnit] = useState<LengthUnit>('px');
  const shown = (u: LengthUnit) => String(round(u === 'px' ? px : px / base));
  const [text, setText] = useState(shown('px'));
  const parsed = Number(text);
  const valid = text.trim() !== '' && Number.isFinite(parsed);
  const inPx = valid ? (unit === 'px' ? parsed : parsed * base) : NaN;
  const inRange = valid && inPx >= min && inPx <= max;

  const error = !valid
    ? 'Enter a number, such as 24 or 1.5.'
    : !inRange
      ? `Use ${min}–${max} px (${round(min / base)}–${round(max / base)} rem).`
      : null;

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
      <TextField
        label={label}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const n = Number(e.target.value);
          const next = unit === 'px' ? n : n * base;
          if (
            e.target.value.trim() !== '' &&
            Number.isFinite(n) &&
            next >= min &&
            next <= max
          )
            onChange(round(next));
        }}
        error={!!error}
        helperText={error ?? `= ${round(px)} px = ${round(px / base)} rem`}
        slotProps={{
          htmlInput: { inputMode: 'decimal' },
          input: {
            endAdornment: (
              <InputAdornment position='end'>{unit}</InputAdornment>
            ),
          },
        }}
        sx={{ flex: 1 }}
      />
      <TextField
        select
        label='Unit'
        value={unit}
        onChange={(e) => {
          const next = e.target.value as LengthUnit;
          setUnit(next);
          setText(shown(next));
        }}
        sx={{ width: 104 }}
      >
        <MenuItem value='px'>px</MenuItem>
        <MenuItem value='rem'>rem</MenuItem>
      </TextField>
    </Box>
  );
}
