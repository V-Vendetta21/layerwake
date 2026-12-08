'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import MoreHoriz from '@mui/icons-material/MoreHoriz';

export const PRESETS = {
  comfortable: { label: 'Comfortable', row: 56, target: 40, font: 15 },
  standard: { label: 'Standard', row: 44, target: 32, font: 14 },
  compact: { label: 'Compact', row: 32, target: 24, font: 13 },
} as const;
export type Preset = keyof typeof PRESETS;

/** WCAG 2.2 verdict for the smallest target, in px. */
export function targetVerdict(size: number) {
  if (size >= 44) return 'meets the 44 px enhanced target size (2.5.5)';
  if (size >= 24) return 'meets the 24 px minimum (2.5.8)';
  return 'is below the 24 px minimum (2.5.8)';
}

/**
 * Density presets for lists and tables, checked rather than assumed: the
 * smallest real target in the preview is measured after every change and
 * compared with WCAG 2.2. “Large targets” keeps rows compact but makes
 * every control at least 44 px. A Layerwake original.
 */
export function AccessibleDensityPresets({ rows }: { rows: string[] }) {
  const [preset, setPreset] = useState<Preset>('standard');
  const [large, setLarge] = useState(false);
  const [smallest, setSmallest] = useState(0);
  const preview = useRef<HTMLDivElement>(null);
  const p = PRESETS[preset];
  const target = large ? Math.max(44, p.target) : p.target;
  const row = Math.max(p.row, target + 4);

  useLayoutEffect(() => {
    const els =
      preview.current?.querySelectorAll<HTMLElement>('[data-target]') ?? [];
    const sizes = [...els].map((el) => {
      const r = el.getBoundingClientRect();
      return Math.min(r.width, r.height);
    });
    setSmallest(sizes.length ? Math.round(Math.min(...sizes)) : 0);
  }, [preset, large]);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <ToggleButtonGroup
          size='small'
          exclusive
          value={preset}
          onChange={(_, v) => v && setPreset(v)}
          aria-label='Density'
        >
          {(Object.keys(PRESETS) as Preset[]).map((k) => (
            <ToggleButton key={k} value={k}>
              {PRESETS[k].label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <FormControlLabel
          control={
            <Switch
              checked={large}
              onChange={(e) => setLarge(e.target.checked)}
            />
          }
          label='Large targets'
        />
      </Box>
      <Box
        ref={preview}
        role='list'
        aria-label='Preview'
        sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
      >
        {rows.map((r, i) => (
          <Box
            key={r}
            role='listitem'
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              minHeight: row,
              px: 1,
              borderTop: i ? 1 : 0,
              borderColor: 'divider',
              fontSize: p.font,
            }}
          >
            <Checkbox
              data-target
              size='small'
              slotProps={{ input: { 'aria-label': `Select ${r}` } }}
              sx={{ width: target, height: target, p: 0, flex: 'none' }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>{r}</Box>
            <IconButton
              data-target
              size='small'
              aria-label={`More for ${r}`}
              sx={{ width: target, height: target, flex: 'none' }}
            >
              <MoreHoriz fontSize='small' />
            </IconButton>
          </Box>
        ))}
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {p.label}: rows {row} px; smallest target {smallest} × {smallest} px,
        which {targetVerdict(smallest)}.
      </Typography>
    </Box>
  );
}
