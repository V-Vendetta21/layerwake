'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

export interface MotionPlan {
  keyframes: Keyframe[];
  duration: number;
  summary: string;
}

/** The same entrance with full motion and with reduced motion. */
export function entrance(reduced: boolean, none: boolean): MotionPlan {
  if (!reduced)
    return {
      keyframes: [
        { opacity: 0, transform: 'translateY(24px) scale(0.96)' },
        { opacity: 1, transform: 'none' },
      ],
      duration: 420,
      summary: 'slides up 24 px and scales in over 420 ms',
    };
  if (none)
    return {
      keyframes: [{ opacity: 1 }, { opacity: 1 }],
      duration: 0,
      summary: 'appears instantly',
    };
  return {
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
    duration: 160,
    summary: 'fades in over 160 ms, with no movement',
  };
}

function usePrefersReduced() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * See an entrance as people with and without “reduce motion” will. Reduced
 * motion keeps the meaning (something new arrived) but drops the travel:
 * a short fade, or nothing at all. Your own system setting is shown too.
 * A Layerwake original.
 */
export function MotionPreferencePreview() {
  const system = usePrefersReduced();
  const [none, setNone] = useState(false);
  const [log, setLog] = useState('');
  const panes = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const plans = [entrance(false, none), entrance(true, none)];

  const play = () => {
    panes.forEach((ref, i) => {
      // Respect the viewer's own setting even in the “full motion” pane.
      const plan = system ? plans[1] : plans[i];
      ref.current?.animate(plan.keyframes, {
        duration: plan.duration,
        easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
      });
    });
    setLog(
      system
        ? 'Your system asks for reduced motion, so both panes used the reduced version.'
        : 'Played both.'
    );
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 1.5,
        }}
      >
        {['Full motion', 'Reduced motion'].map((title, i) => (
          <Box
            key={title}
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              p: 1.5,
              minHeight: 150,
              overflow: 'hidden',
            }}
          >
            <Typography variant='overline' color='text.secondary'>
              {title}
            </Typography>
            <Paper ref={panes[i]} variant='outlined' sx={{ p: 1.5, mt: 1 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                Berth confirmed
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                Pontoon C, berth 14
              </Typography>
            </Paper>
          </Box>
        ))}
      </Box>
      <Box
        sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <Button variant='outlined' size='small' onClick={play}>
          Play both
        </Button>
        <FormControlLabel
          control={
            <Switch
              checked={none}
              onChange={(e) => setNone(e.target.checked)}
            />
          }
          label='Reduced means no animation'
        />
      </Box>
      <Box role='status'>
        <Typography variant='body2'>
          Full motion {plans[0].summary}. Reduced motion {plans[1].summary}.
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          Your system: {system ? 'reduce motion' : 'no preference'}. {log}
        </Typography>
      </Box>
    </Box>
  );
}
