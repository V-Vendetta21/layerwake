'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

export const SLOTS = ['header', 'nav', 'main', 'aside', 'footer'] as const;
export type Slot = (typeof SLOTS)[number];
export interface SlotLayout {
  columns: 1 | 2 | 3;
  hidden: Slot[];
}
export type Breakpoint = 'phone' | 'tablet' | 'desktop';
export const BREAKPOINTS: { id: Breakpoint; label: string; min: number }[] = [
  { id: 'phone', label: 'Phone', min: 0 },
  { id: 'tablet', label: 'Tablet', min: 600 },
  { id: 'desktop', label: 'Desktop', min: 1024 },
];

/** grid-template-areas rows for a layout; hidden slots give their room to main. */
export function areas({ columns, hidden }: SlotLayout): string[] {
  const has = (s: Slot) => !hidden.includes(s);
  const full = (s: Slot) => Array(columns).fill(s).join(' ');
  const rows: string[] = [];
  if (has('header')) rows.push(full('header'));
  if (columns === 1) {
    for (const s of ['nav', 'main', 'aside'] as Slot[])
      if (has(s)) rows.push(s);
  } else if (columns === 2) {
    rows.push(
      has('nav') ? 'nav main' : has('aside') ? 'main aside' : 'main main'
    );
    if (has('nav') && has('aside')) rows.push('aside aside');
  } else {
    rows.push(
      `${has('nav') ? 'nav' : 'main'} main ${has('aside') ? 'aside' : 'main'}`
    );
  }
  if (has('footer')) rows.push(full('footer'));
  return rows;
}

const TEMPLATE_COLUMNS = {
  1: '1fr',
  2: '200px 1fr',
  3: '200px 1fr 240px',
} as const;

/** The CSS for all breakpoints, mobile first. */
export function slotCss(layouts: Record<Breakpoint, SlotLayout>) {
  return BREAKPOINTS.map(({ id, min }) => {
    const l = layouts[id];
    const body = [
      `grid-template-columns: ${TEMPLATE_COLUMNS[l.columns]};`,
      `grid-template-areas: ${areas(l)
        .map((r) => `"${r}"`)
        .join(' ')};`,
      ...l.hidden.map((s) => `/* .${s} { display: none; } */`),
    ].join('\n  ');
    return min ? `@media (min-width: ${min}px) {\n  ${body}\n}` : body;
  }).join('\n');
}

/**
 * Compose a page from named slots per breakpoint: choose how many columns
 * and which slots show. The preview uses the same grid areas as the CSS
 * that is generated, so what you see is what you copy. A Layerwake original.
 */
export function ResponsiveSlotComposer({
  initial,
}: {
  initial: Record<Breakpoint, SlotLayout>;
}) {
  const [layouts, setLayouts] = useState(initial);
  const [bp, setBp] = useState<Breakpoint>('phone');
  const layout = layouts[bp];
  const set = (patch: Partial<SlotLayout>) =>
    setLayouts({ ...layouts, [bp]: { ...layout, ...patch } });
  const rows = areas(layout);
  const label = BREAKPOINTS.find((b) => b.id === bp)!.label;

  return (
    <Box
      sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={bp}
          onChange={(_, v) => v && setBp(v)}
          aria-label='Breakpoint'
        >
          {BREAKPOINTS.map((b) => (
            <ToggleButton key={b.id} value={b.id}>
              {b.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={layout.columns}
          onChange={(_, v) => v && set({ columns: v })}
          aria-label='Columns'
        >
          {[1, 2, 3].map((n) => (
            <ToggleButton key={n} value={n}>
              {n} col
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      <FormGroup row aria-label='Visible slots'>
        {SLOTS.map((s) => (
          <FormControlLabel
            key={s}
            label={s}
            control={
              <Checkbox
                size='small'
                checked={!layout.hidden.includes(s)}
                disabled={s === 'main'}
                onChange={(e) =>
                  set({
                    hidden: e.target.checked
                      ? layout.hidden.filter((x) => x !== s)
                      : [...layout.hidden, s],
                  })
                }
              />
            }
          />
        ))}
      </FormGroup>
      <Box
        aria-hidden='true'
        sx={{
          display: 'grid',
          gap: 0.5,
          gridTemplateColumns:
            layout.columns === 1
              ? '1fr'
              : layout.columns === 2
                ? '1fr 2fr'
                : '1fr 2fr 1fr',
          gridTemplateAreas: rows.map((r) => `"${r}"`).join(' '),
          minHeight: 160,
        }}
      >
        {SLOTS.filter((s) => !layout.hidden.includes(s)).map((s) => (
          <Box
            key={s}
            sx={{
              gridArea: s,
              border: 1,
              borderColor: 'divider',
              borderRadius: 0.5,
              p: 0.75,
              fontSize: 12,
              fontWeight: 700,
              minHeight: s === 'main' ? 60 : 28,
              bgcolor: s === 'main' ? 'action.hover' : undefined,
            }}
          >
            {s}
          </Box>
        ))}
      </Box>
      <Box
        component='pre'
        aria-label='Generated CSS'
        sx={{
          m: 0,
          p: 1.5,
          fontSize: 12,
          bgcolor: 'action.hover',
          borderRadius: 1,
          overflow: 'auto',
          maxHeight: 160,
        }}
      >
        {slotCss(layouts)}
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {label}: {layout.columns} column{layout.columns === 1 ? '' : 's'}, areas{' '}
        {rows.map((r) => `“${r}”`).join(' ')}.
      </Typography>
    </Box>
  );
}
