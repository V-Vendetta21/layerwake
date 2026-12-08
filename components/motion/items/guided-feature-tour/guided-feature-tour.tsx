'use client';

import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Typography from '@mui/material/Typography';

export interface TourStep {
  target: RefObject<HTMLElement | null>;
  title: string;
  body: string;
}

/**
 * A short tour that points at real controls. Back, Next, Skip and Done are
 * buttons; Escape skips. Each step moves focus to the callout and marks its
 * target, and the callout follows the target if the layout moves.
 */
export function GuidedFeatureTour({
  steps,
  open,
  onClose,
}: {
  steps: TourStep[];
  open: boolean;
  onClose: (finished: boolean) => void;
}) {
  const [i, setI] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (open) setI(0);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const el = steps[i].target.current;
    el?.setAttribute('data-tour-target', 'true');
    const frame = requestAnimationFrame(() => card.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      el?.removeAttribute('data-tour-target');
    };
  }, [open, i, steps]);
  if (!open) return null;
  const step = steps[i];
  const last = i === steps.length - 1;

  return (
    <Popper
      open
      anchorEl={step.target.current}
      placement='bottom-start'
      modifiers={[
        { name: 'offset', options: { offset: [0, 10] } },
        { name: 'flip', enabled: true },
      ]}
      sx={{ zIndex: 2 }}
    >
      <Paper
        ref={card}
        tabIndex={-1}
        role='dialog'
        aria-labelledby={titleId}
        aria-describedby={`${titleId}-body`}
        elevation={6}
        onKeyDown={(e) => e.key === 'Escape' && onClose(false)}
        sx={{
          p: 2,
          width: 260,
          outline: 'none',
          border: 1,
          borderColor: 'text.primary',
        }}
      >
        <Typography variant='caption' color='text.secondary'>
          Step {i + 1} of {steps.length}
        </Typography>
        <Typography id={titleId} sx={{ fontWeight: 700 }}>
          {step.title}
        </Typography>
        <Typography
          id={`${titleId}-body`}
          variant='body2'
          color='text.secondary'
          sx={{ mb: 1.5 }}
        >
          {step.body}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Button
            size='small'
            onClick={() => onClose(false)}
            sx={{ mr: 'auto' }}
          >
            Skip tour
          </Button>
          <Button size='small' disabled={i === 0} onClick={() => setI(i - 1)}>
            Back
          </Button>
          <Button
            size='small'
            variant='contained'
            onClick={() => (last ? onClose(true) : setI(i + 1))}
          >
            {last ? 'Done' : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Popper>
  );
}
