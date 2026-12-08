'use client';

import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export const RATIOS = [
  { value: 1.125, label: 'Major second (1.125)' },
  { value: 1.2, label: 'Minor third (1.2)' },
  { value: 1.25, label: 'Major third (1.25)' },
  { value: 1.333, label: 'Perfect fourth (1.333)' },
];

const STEPS = [
  { name: 'Heading 1', power: 4 },
  { name: 'Heading 2', power: 3 },
  { name: 'Heading 3', power: 2 },
  { name: 'Heading 4', power: 1 },
  { name: 'Body', power: 0 },
  { name: 'Small', power: -1 },
];

/** Sizes in px (one decimal) for each step of a modular scale. */
export function typeScale(base: number, ratio: number) {
  return STEPS.map((s) => {
    const size = Math.round(base * ratio ** s.power * 10) / 10;
    // Tighter leading for big text, roomier for small text.
    const leading = size >= 32 ? 1.15 : size >= 20 ? 1.3 : 1.5;
    return { ...s, size, rem: Math.round((size / 16) * 1000) / 1000, leading };
  });
}

/**
 * Build a type scale from a base size and a ratio, see every step at its
 * real size, and get warnings when small text gets too small or headings
 * too large for a phone. A Layerwake original.
 */
export function TypeScaleWorkbench({
  base,
  ratio,
  onChange,
}: {
  base: number;
  ratio: number;
  onChange: (v: { base: number; ratio: number }) => void;
}) {
  const scale = typeScale(base, ratio);
  const small = scale[scale.length - 1];
  const h1 = scale[0];
  const warnings = [
    small.size < 12 && `Small text is ${small.size} px, under 12 px.`,
    h1.size > 56 &&
      `Heading 1 is ${h1.size} px; on a 390 px phone that fits about ${Math.floor(390 / (h1.size * 0.55))} characters a line.`,
  ].filter(Boolean);

  return (
    <Box
      sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          type='number'
          label='Base size (px)'
          value={base}
          onChange={(e) =>
            onChange({
              base: Math.max(10, Math.min(24, Number(e.target.value) || 16)),
              ratio,
            })
          }
          slotProps={{ htmlInput: { min: 10, max: 24 } }}
          sx={{ width: 140 }}
        />
        <TextField
          select
          size='small'
          label='Ratio'
          value={ratio}
          onChange={(e) => onChange({ base, ratio: Number(e.target.value) })}
          sx={{ minWidth: 220 }}
        >
          {RATIOS.map((r) => (
            <MenuItem key={r.value} value={r.value}>
              {r.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size='small' aria-label='Type scale'>
          <TableHead>
            <TableRow>
              <TableCell>Step</TableCell>
              <TableCell align='right'>px</TableCell>
              <TableCell align='right'>rem</TableCell>
              <TableCell>Sample</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {scale.map((s) => (
              <TableRow key={s.name}>
                <TableCell component='th' scope='row'>
                  {s.name}
                </TableCell>
                <TableCell align='right'>{s.size}</TableCell>
                <TableCell align='right'>{s.rem}</TableCell>
                <TableCell
                  sx={{
                    fontSize: s.size,
                    lineHeight: s.leading,
                    fontWeight: s.power > 0 ? 700 : 400,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Harbor
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {warnings.length
          ? warnings.join(' ')
          : `From ${small.size} px to ${h1.size} px; every step is readable.`}
      </Typography>
    </Box>
  );
}
