'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function channels(hex: string) {
  const h = hex.slice(1);
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

/** WCAG 2 relative luminance of a #rgb or #rrggbb colour. */
export function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function ColourField({
  label,
  value,
  onChange,
  tokens,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  tokens: Record<string, string>;
}) {
  const [text, setText] = useState(value);
  const named =
    Object.entries(tokens).find(
      ([, v]) => v.toLowerCase() === value.toLowerCase()
    )?.[0] ?? '';
  return (
    <Box sx={{ display: 'grid', gap: 1, minWidth: 0 }}>
      <TextField
        select
        size='small'
        label={`${label} token`}
        value={named}
        onChange={(e) => {
          onChange(tokens[e.target.value]);
          setText(tokens[e.target.value]);
        }}
      >
        <MenuItem value='' disabled>
          Custom
        </MenuItem>
        {Object.keys(tokens).map((k) => (
          <MenuItem key={k} value={k}>
            {k}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        size='small'
        label={`${label} hex`}
        value={text}
        error={!HEX.test(text)}
        helperText={HEX.test(text) ? ' ' : 'Use #rgb or #rrggbb.'}
        onChange={(e) => {
          setText(e.target.value);
          if (HEX.test(e.target.value)) onChange(e.target.value);
        }}
      />
    </Box>
  );
}

/**
 * Check any text and background pair from the site theme, or custom hex
 * values, against WCAG 2 contrast levels. The sample uses the real colours;
 * the verdict says which sizes of text the pair is fit for.
 * A Layerwake original.
 */
export function ThemeContrastInspector({
  tokens,
  initial,
}: {
  tokens: Record<string, string>;
  initial: [string, string];
}) {
  const [fg, setFg] = useState(initial[0]);
  const [bg, setBg] = useState(initial[1]);
  const ratio = contrastRatio(fg, bg);
  const shown = Math.floor(ratio * 100) / 100;
  const levels = [
    { label: 'AA normal text', need: 4.5 },
    { label: 'AA large text', need: 3 },
    { label: 'AAA normal text', need: 7 },
    { label: 'Non-text (3:1)', need: 3 },
  ];
  const verdict =
    ratio >= 7
      ? 'fit for any text'
      : ratio >= 4.5
        ? 'fit for body text (AA)'
        : ratio >= 3
          ? 'only for large text, icons and borders'
          : 'not enough contrast for text';

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
          },
          gap: 2,
        }}
      >
        <ColourField label='Text' value={fg} onChange={setFg} tokens={tokens} />
        <ColourField
          label='Background'
          value={bg}
          onChange={setBg}
          tokens={tokens}
        />
      </Box>
      <Box
        aria-hidden='true'
        sx={{
          p: 2,
          borderRadius: 1,
          border: 1,
          borderColor: 'divider',
          bgcolor: bg,
          color: fg,
        }}
      >
        <Typography sx={{ fontSize: 24, fontWeight: 700 }}>
          Large heading
        </Typography>
        <Typography variant='body2'>
          Body text at 14 px, the size most of the site uses.
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {levels.map((l) => (
          <Chip
            key={l.label}
            size='small'
            variant={ratio >= l.need ? 'filled' : 'outlined'}
            label={`${l.label}: ${ratio >= l.need ? 'pass' : 'fail'}`}
          />
        ))}
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {shown.toFixed(2)}:1, {verdict}.
      </Typography>
    </Box>
  );
}
