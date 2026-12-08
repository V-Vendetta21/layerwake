'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

export interface Stop {
  name: string;
  x: number;
  y: number;
  outOfOrder: boolean;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tab stops inside a root, in Tab order, flagged where they jump back visually. */
export function focusPath(root: HTMLElement): Stop[] {
  const els = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => el.offsetParent !== null
  );
  // Positive tabindex values come first, then DOM order: the browser's rule.
  const ordered = [
    ...els
      .filter((el) => el.tabIndex > 0)
      .sort((a, b) => a.tabIndex - b.tabIndex),
    ...els.filter((el) => el.tabIndex <= 0),
  ];
  const box = root.getBoundingClientRect();
  let prev: DOMRect | null = null;
  return ordered.map((el) => {
    const r = el.getBoundingClientRect();
    // Out of order when it sits clearly above, or on the same line but left of, the previous stop.
    const back: boolean =
      !!prev &&
      (r.bottom < prev.top + 4 ||
        (Math.abs(r.top - prev.top) < 8 && r.right <= prev.left + 4));
    prev = r;
    return {
      name:
        el.getAttribute('aria-label') ||
        el.textContent?.trim() ||
        (el as HTMLInputElement).placeholder ||
        el.tagName.toLowerCase(),
      x: r.left - box.left,
      y: r.top - box.top,
      outOfOrder: back,
    };
  });
}

/**
 * Overlay the Tab order on a piece of UI: numbered stops in the order a
 * keyboard reaches them, and a warning wherever focus jumps backwards on
 * screen (usually CSS reordering or a positive tabindex).
 * A Layerwake original.
 */
export function FocusPathPreview({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [show, setShow] = useState(true);
  useLayoutEffect(() => {
    if (!root.current) return;
    const update = () => root.current && setStops(focusPath(root.current));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root.current);
    const mutations = new MutationObserver(update);
    mutations.observe(root.current, {
      subtree: true,
      attributes: true,
      childList: true,
    });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);
  const wrong = stops.filter((s) => s.outOfOrder);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <FormControlLabel
        control={
          <Switch checked={show} onChange={(e) => setShow(e.target.checked)} />
        }
        label='Show Tab order'
      />
      <Box
        ref={root}
        aria-label={label}
        role='group'
        sx={{
          position: 'relative',
          p: 2,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        {children}
        {show
          ? stops.map((s, i) => (
              <Box
                key={i}
                aria-hidden='true'
                sx={{
                  position: 'absolute',
                  left: s.x - 8,
                  top: s.y - 8,
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 11,
                  fontWeight: 800,
                  pointerEvents: 'none',
                  bgcolor: s.outOfOrder ? 'background.paper' : 'text.primary',
                  color: s.outOfOrder ? 'text.primary' : 'background.paper',
                  border: 2,
                  borderColor: 'text.primary',
                  borderStyle: s.outOfOrder ? 'dashed' : 'solid',
                }}
              >
                {i + 1}
              </Box>
            ))
          : null}
      </Box>
      <Box role='status'>
        <Typography variant='body2' sx={{ fontWeight: 600 }}>
          {stops.length} Tab stops.{' '}
          {wrong.length
            ? `${wrong.map((s) => s.name).join(', ')} ${wrong.length === 1 ? 'jumps' : 'jump'} back on screen (dashed).`
            : 'The order follows the layout.'}
        </Typography>
        <Typography variant='caption' color='text.secondary'>
          Order: {stops.map((s) => s.name).join(' → ')}
        </Typography>
      </Box>
    </Box>
  );
}
