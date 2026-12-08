'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export interface Detail {
  label: string;
  value: string;
  /** Shown even in the narrow layout. */
  key?: boolean;
}

export type CardLayout = 'narrow' | 'medium' | 'wide';

/** Layout for a container width: the card reacts to its slot, not the window. */
export const layoutFor = (width: number): CardLayout =>
  width < 340 ? 'narrow' : width < 520 ? 'medium' : 'wide';

/**
 * A card that adapts to the space it is given, wherever it is placed:
 * narrow shows the key facts and a disclosure for the rest, medium shows
 * everything in one column, wide uses two columns beside the title.
 * Measured with ResizeObserver, so it works in sidebars and grids alike.
 * A Layerwake original.
 */
export function AdaptiveDetailCard({
  title,
  subtitle,
  details,
  onLayoutChange,
}: {
  title: string;
  subtitle: string;
  details: Detail[];
  onLayoutChange?: (layout: CardLayout) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<CardLayout>('medium');
  const [more, setMore] = useState(false);
  const listId = useId();
  useEffect(() => onLayoutChange?.(layout), [layout, onLayoutChange]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setLayout(layoutFor(entry.contentRect.width))
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const visible =
    layout === 'narrow' && !more ? details.filter((d) => d.key) : details;
  const hidden = details.length - visible.length;

  return (
    <Box
      ref={ref}
      data-layout={layout}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        p: 2,
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns:
          layout === 'wide' ? '160px minmax(0, 1fr)' : 'minmax(0, 1fr)',
      }}
    >
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant='body2' color='text.secondary'>
          {subtitle}
        </Typography>
      </Box>
      <Box>
        <Box
          component='dl'
          id={listId}
          sx={{
            m: 0,
            display: 'grid',
            gridTemplateColumns:
              layout === 'wide'
                ? 'repeat(2, minmax(0, 1fr))'
                : 'minmax(0, 1fr)',
            gap: 1,
          }}
        >
          {visible.map((d) => (
            <Box key={d.label}>
              <Typography
                component='dt'
                variant='caption'
                color='text.secondary'
              >
                {d.label}
              </Typography>
              <Typography
                component='dd'
                variant='body2'
                sx={{ m: 0, fontWeight: 600 }}
              >
                {d.value}
              </Typography>
            </Box>
          ))}
        </Box>
        {layout === 'narrow' ? (
          <Button
            size='small'
            aria-expanded={more}
            aria-controls={listId}
            onClick={() => setMore((m) => !m)}
            sx={{ mt: 1, px: 0.5 }}
          >
            {more ? 'Show less' : `Show ${hidden} more`}
          </Button>
        ) : null}
      </Box>
    </Box>
  );
}
