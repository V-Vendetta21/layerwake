'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

export interface PresetCustomValueSelectorProps {
  presets: number[];
  value: number;
  onChange: (value: number) => void;
  unit: string;
  label: string;
  min?: number;
  max?: number;
}

/**
 * Pick a preset, or switch to Custom and type any value. Switching to
 * Custom starts from the current value; switching back to a preset keeps the
 * custom number for next time.
 */
export function PresetCustomValueSelector({
  presets,
  value,
  onChange,
  unit,
  label,
  min = 0,
  max = 999,
}: PresetCustomValueSelectorProps) {
  const [mode, setMode] = useState<'preset' | 'custom'>(
    presets.includes(value) ? 'preset' : 'custom'
  );
  const [draft, setDraft] = useState(String(value));
  const n = Number(draft);
  const error =
    draft.trim() === '' || !Number.isFinite(n)
      ? 'Enter a number.'
      : n < min || n > max
        ? `Use ${min}–${max} ${unit}.`
        : null;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <ToggleButtonGroup
        exclusive
        size='small'
        aria-label={label}
        value={mode === 'custom' ? 'custom' : value}
        onChange={(_, next: number | 'custom' | null) => {
          if (next === null) return;
          if (next === 'custom') {
            setMode('custom');
            setDraft(String(value));
          } else {
            setMode('preset');
            onChange(next);
          }
        }}
        sx={{ flexWrap: 'wrap' }}
      >
        {presets.map((p) => (
          <ToggleButton key={p} value={p} aria-label={`${p} ${unit}`}>
            {p}
          </ToggleButton>
        ))}
        <ToggleButton value='custom'>Custom</ToggleButton>
      </ToggleButtonGroup>
      {mode === 'custom' ? (
        <TextField
          autoFocus
          size='small'
          label={`Custom ${label.toLowerCase()}`}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            const v = Number(e.target.value);
            if (
              e.target.value.trim() !== '' &&
              Number.isFinite(v) &&
              v >= min &&
              v <= max
            )
              onChange(v);
          }}
          error={!!error}
          helperText={error ?? `Between ${min} and ${max} ${unit}.`}
          slotProps={{
            htmlInput: { inputMode: 'decimal' },
            input: {
              endAdornment: (
                <InputAdornment position='end'>{unit}</InputAdornment>
              ),
            },
          }}
          sx={{ maxWidth: 220 }}
        />
      ) : null}
    </Box>
  );
}
