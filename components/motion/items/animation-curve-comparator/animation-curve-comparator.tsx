'use client';

import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Curve {
  id: string;
  label: string;
  /** cubic-bezier control points x1, y1, x2, y2. */
  points: [number, number, number, number];
}

const css = ([a, b, c, d]: Curve['points']) =>
  `cubic-bezier(${a}, ${b}, ${c}, ${d})`;

/** Sample a cubic Bézier easing at n points of t; returns [x, y] pairs. */
export function sampleCurve([x1, y1, x2, y2]: Curve['points'], n = 48) {
  const at = (t: number, p1: number, p2: number) =>
    3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [at(t, x1, x2), at(t, y1, y2)] as const;
  });
}

/** How a curve behaves, in words: overshoot, and how much happens early. */
export function describeCurve(points: Curve['points']) {
  const samples = sampleCurve(points, 200);
  const max = Math.max(...samples.map(([, y]) => y));
  const min = Math.min(...samples.map(([, y]) => y));
  const early = samples.reduce(
    (best, [x, y]) =>
      Math.abs(x - 0.25) < Math.abs(best[0] - 0.25) ? [x, y] : best,
    samples[0]
  )[1];
  const parts = [`${Math.round(early * 100)}% done a quarter of the way in`];
  if (max > 1.001) parts.push(`overshoots by ${Math.round((max - 1) * 100)}%`);
  if (min < -0.001) parts.push(`pulls back ${Math.round(-min * 100)}% first`);
  return parts.join(', ');
}

/**
 * Compare two easing curves: their shapes on one chart, what each does in
 * words, and both played side by side at the same duration. With reduced
 * motion on, Play jumps to the end state and says so. A Layerwake original.
 */
export function AnimationCurveComparator({ curves }: { curves: Curve[] }) {
  const [a, setA] = useState(curves[0].id);
  const [b, setB] = useState(curves[1].id);
  const [duration, setDuration] = useState(600);
  const [played, setPlayed] = useState('');
  const dots = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];
  const pair = [
    curves.find((c) => c.id === a)!,
    curves.find((c) => c.id === b)!,
  ];
  const W = 160;
  const H = 120;
  const path = (c: Curve) =>
    sampleCurve(c.points)
      .map(
        ([x, y], i) =>
          `${i ? 'L' : 'M'}${(x * W).toFixed(1)},${(H - 20 - y * (H - 40)).toFixed(1)}`
      )
      .join(' ');

  const play = () => {
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    dots.forEach((ref, i) => {
      const el = ref.current;
      if (!el) return;
      if (reduce) {
        el.style.transform = 'translateX(calc(100cqw - 16px))';
        return;
      }
      el.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(calc(100cqw - 16px))' },
        ],
        {
          duration,
          easing: css(pair[i].points),
          fill: 'forwards',
        }
      );
    });
    setPlayed(
      reduce
        ? 'Reduced motion is on, so both jumped to the end.'
        : `Played both at ${duration} ms.`
    );
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 1,
        }}
      >
        {[
          ['Curve A', a, setA],
          ['Curve B', b, setB],
        ].map(([label, value, set]) => (
          <TextField
            key={label as string}
            select
            size='small'
            label={label as string}
            value={value as string}
            onChange={(e) => (set as (v: string) => void)(e.target.value)}
          >
            {curves.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.label}
              </MenuItem>
            ))}
          </TextField>
        ))}
        <TextField
          select
          size='small'
          label='Duration'
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
        >
          {[200, 400, 600, 1000].map((d) => (
            <MenuItem key={d} value={d}>
              {d} ms
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Box
        sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}
      >
        <Box
          component='svg'
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden='true'
          sx={{
            width: W,
            height: H,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            overflow: 'visible',
          }}
        >
          <line
            x1='0'
            x2={W}
            y1={20}
            y2={20}
            stroke='currentColor'
            strokeOpacity='0.2'
            strokeDasharray='3 3'
          />
          <line
            x1='0'
            x2={W}
            y1={H - 20}
            y2={H - 20}
            stroke='currentColor'
            strokeOpacity='0.2'
          />
          <path
            d={path(pair[0])}
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
          />
          <path
            d={path(pair[1])}
            fill='none'
            stroke='currentColor'
            strokeOpacity='0.55'
            strokeWidth='2'
            strokeDasharray='5 3'
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 180, display: 'grid', gap: 1 }}>
          {pair.map((c, i) => (
            <Box
              key={i}
              sx={{
                containerType: 'inline-size',
                position: 'relative',
                height: 20,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Box
                component='span'
                ref={dots[i]}
                sx={{
                  position: 'absolute',
                  top: 2,
                  left: 0,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  bgcolor: 'text.primary',
                  opacity: i ? 0.55 : 1,
                }}
              />
            </Box>
          ))}
          <Button
            variant='outlined'
            size='small'
            onClick={play}
            sx={{ justifySelf: 'start' }}
          >
            Play both
          </Button>
        </Box>
      </Box>
      <Box role='status'>
        {pair.map((c, i) => (
          <Typography key={i} variant='body2'>
            <strong>
              {i ? 'B (dashed)' : 'A (solid)'}, {c.label}:
            </strong>{' '}
            {describeCurve(c.points)}. <code>{css(c.points)}</code>
          </Typography>
        ))}
        {played ? (
          <Typography variant='body2' sx={{ fontWeight: 600 }}>
            {played}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
}
